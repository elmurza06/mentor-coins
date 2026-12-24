-- 8 fictional students (names follow design.md). Any match with real people is accidental.
-- Re-runnable: clears demo data first.
delete from public.coin_transfers;
delete from public.students;

insert into public.students (slug, name, course, group_name, subjects, bio, earned) values
  ('aibek-t',   'Aibek T.',   3, 'SE-1-23', array['Programming','Networks'],        'Explains code step by step, no rush.',      12),
  ('nuria-s',   'Nuria S.',   1, 'SE-1-25', array['English','Math'],                'First-year, strong at English for IT.',      2),
  ('daniyar-k', 'Daniyar K.', 2, 'CS-2-24', array['Operating Systems','Programming'],'Processes, threads and Linux labs.',        7),
  ('aizada-m',  'Aizada M.',  3, 'SE-2-23', array['Math','Programming'],            'Discrete math without panic.',             15),
  ('timur-b',   'Timur B.',   1, 'CS-1-25', array['Programming'],                   'Python basics and first homework.',          0),
  ('nuriza-a',  'Nuriza A.',  2, 'SE-1-24', array['Networks','Operating Systems'],  'Packet Tracer and Wireshark labs.',          9),
  ('erlan-s',   'Erlan S.',   3, 'CS-2-23', array['Networks','English'],            'Subnetting tricks and tech English.',        5),
  ('meerim-o',  'Meerim O.',  2, 'SE-2-24', array['Math','English'],                'Calculus and essay structure.',              4);
