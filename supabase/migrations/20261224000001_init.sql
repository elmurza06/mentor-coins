-- Mentor Coins — demo schema.
-- Demo has no login: anyone with the link picks a profile from a list.
-- Balances can only change through public.give_coin(); clients cannot write tables.

create extension if not exists pgcrypto;

-- Students (all names and data are fictional)
create table public.students (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,               -- used in QR link: /give/<slug>
  name        text not null,
  course      smallint not null check (course between 1 and 3),
  group_name  text not null,
  subjects    text[] not null default '{}',       -- subjects they can help with
  bio         text not null default '',
  give_left   integer not null default 5 check (give_left >= 0),  -- "thank-you" coins to give
  earned      integer not null default 0 check (earned >= 0),     -- coins received
  created_at  timestamptz not null default now()
);

-- Log of every transfer
create table public.coin_transfers (
  id          bigint generated always as identity primary key,
  from_id     uuid not null references public.students(id),
  to_id       uuid not null references public.students(id),
  amount      integer not null check (amount > 0),
  request_id  uuid unique,                        -- protects against double tap
  created_at  timestamptz not null default now(),
  check (from_id <> to_id)
);

create index coin_transfers_to_idx   on public.coin_transfers (to_id, created_at desc);
create index coin_transfers_from_idx on public.coin_transfers (from_id, created_at desc);

-- RLS: read-only for everyone, no direct writes
alter table public.students       enable row level security;
alter table public.coin_transfers enable row level security;

create policy "students are readable" on public.students
  for select to anon, authenticated using (true);

create policy "transfers are readable" on public.coin_transfers
  for select to anon, authenticated using (true);

-- Belt and braces: no write privileges for client roles at all
revoke insert, update, delete, truncate on public.students       from anon, authenticated;
revoke insert, update, delete, truncate on public.coin_transfers from anon, authenticated;
grant select on public.students, public.coin_transfers to anon, authenticated;

-- The only way to move coins. Atomic: runs in one transaction.
-- Returns both new balances so the UI can update without a second request.
create or replace function public.give_coin(
  p_from       uuid,
  p_to         uuid,
  p_amount     integer default 1,
  p_request_id uuid    default null
)
returns table (giver_give_left integer, receiver_earned integer, duplicate boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_give_left integer;
  v_earned    integer;
begin
  if p_from is null or p_to is null then
    raise exception 'missing_student' using errcode = 'P0001';
  end if;
  if p_from = p_to then
    raise exception 'cannot_give_to_self' using errcode = 'P0001';
  end if;
  if p_amount is null or p_amount < 1 then
    raise exception 'invalid_amount' using errcode = 'P0001';
  end if;

  -- Same request sent twice (double tap / retry): return current state, move nothing
  if p_request_id is not null and exists (
       select 1 from coin_transfers where request_id = p_request_id) then
    select s.give_left into v_give_left from students s where s.id = p_from;
    select s.earned    into v_earned    from students s where s.id = p_to;
    return query select v_give_left, v_earned, true;
    return;
  end if;

  -- Lock both rows in a fixed order to avoid deadlocks
  perform 1 from students where id in (p_from, p_to) order by id for update;

  if (select count(*) from students where id in (p_from, p_to)) <> 2 then
    raise exception 'student_not_found' using errcode = 'P0001';
  end if;

  update students
     set give_left = give_left - p_amount
   where id = p_from and give_left >= p_amount
  returning give_left into v_give_left;

  if not found then
    raise exception 'not_enough_coins' using errcode = 'P0001';
  end if;

  update students
     set earned = earned + p_amount
   where id = p_to
  returning earned into v_earned;

  insert into coin_transfers (from_id, to_id, amount, request_id)
  values (p_from, p_to, p_amount, p_request_id);

  return query select v_give_left, v_earned, false;
exception
  -- Two identical requests at the same moment: the second hits the unique index
  when unique_violation then
    select s.give_left into v_give_left from students s where s.id = p_from;
    select s.earned    into v_earned    from students s where s.id = p_to;
    return query select v_give_left, v_earned, true;
end;
$$;

revoke all on function public.give_coin(uuid, uuid, integer, uuid) from public;
grant execute on function public.give_coin(uuid, uuid, integer, uuid) to anon, authenticated;

-- Demo helper: reset everyone to 5 coins to give, 0 earned (run from SQL editor, not from client)
create or replace function public.reset_demo()
returns void
language sql
security definer
set search_path = public
as $$
  delete from coin_transfers;
  update students set give_left = 5, earned = 0;
$$;

revoke all on function public.reset_demo() from public, anon, authenticated;
