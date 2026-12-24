"use client";

import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { giveCoin, type Student } from "@/lib/coins";
import { setDemoProfile, useDemoProfile, useStudents } from "@/lib/hooks";
import {
  Avatar,
  Brand,
  ErrorBox,
  Header,
  PrimaryButton,
  ProfileSelect,
  Skeleton,
  Spinner,
  TextButton,
  TryAsAnother,
  WEEKLY_COINS,
  yearLabel,
} from "@/components/ui";

type Phase =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "network_error" }
  | { kind: "success"; mentorEarned: number; myLeft: number };

function newRequestId() {
  try {
    return crypto.randomUUID();
  } catch {
    return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
      (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16)
    );
  }
}

export default function GiveView() {
  const { mentorId } = useParams<{ mentorId: string }>();
  const { state, reload, patch } = useStudents();
  const [me, hydrated] = useDemoProfile();
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [picked, setPicked] = useState<string | null>(null);
  // One id per intended transfer: double taps and retries are counted once by the database.
  const requestId = useRef<string>("");
  const inFlight = useRef(false);

  const students = state.status === "ready" ? state.data : [];
  const mentor = students.find((s) => s.slug === mentorId);
  const viewer = students.find((s) => s.slug === me);

  async function send(from: Student, to: Student) {
    if (inFlight.current) return;
    inFlight.current = true;
    if (!requestId.current) requestId.current = newRequestId();
    setPhase({ kind: "sending" });
    const res = await giveCoin(from.id, to.id, requestId.current);
    inFlight.current = false;

    if (res.ok) {
      patch(from.slug, { give_left: res.giverGiveLeft });
      patch(to.slug, { earned: res.receiverEarned });
      setPhase({ kind: "success", mentorEarned: res.receiverEarned, myLeft: res.giverGiveLeft });
      requestId.current = "";
      return;
    }
    if (res.error === "not_enough_coins") {
      patch(from.slug, { give_left: 0 });
      setPhase({ kind: "idle" });
      requestId.current = "";
      return;
    }
    if (res.error === "student_not_found" || res.error === "cannot_give_to_self") {
      setPhase({ kind: "idle" });
      reload();
      return;
    }
    // Network or unknown: keep the same requestId so "Try again" can't double-count.
    setPhase({ kind: "network_error" });
  }

  let body: React.ReactNode;

  if (state.status === "loading" || !hydrated) {
    body = (
      <div className="flex flex-col items-center gap-3 pt-4">
        <Skeleton className="size-[72px] rounded-full" />
        <Skeleton className="h-8 w-40 rounded-md" />
        <Skeleton className="h-5 w-24 rounded-md" />
        <div className="w-full pt-6">
          <PrimaryButton disabled>Give a coin 🪙</PrimaryButton>
        </div>
      </div>
    );
  } else if (state.status === "error") {
    body = <ErrorBox text="Couldn't load this mentor. Check your connection." onRetry={reload} />;
  } else if (!mentor) {
    body = (
      <Message title="This QR code isn't valid" text="Ask the mentor to show their code again." />
    );
  } else if (!viewer) {
    body = (
      <div className="space-y-6">
        <div className="flex flex-col items-center gap-1 text-center">
          <Avatar name={mentor.name} size={72} />
          <p className="mt-2 text-small text-muted">Giving a coin to</p>
          <h1 className="text-h1 font-bold">{mentor.name}</h1>
          <p className="text-small text-muted">{yearLabel(mentor.course)}</p>
        </div>
      <section className="space-y-4 rounded-xl border border-border bg-surface p-4">
        <h2 className="text-h2 font-semibold">Who are you?</h2>
        <p className="text-small text-muted">Demo — no sign-up. Pick any student to play as.</p>
        <ProfileSelect
          students={students.filter((s) => s.slug !== mentor.slug)}
          value={picked}
          onChange={setPicked}
        />
        <PrimaryButton disabled={!picked} onClick={() => setDemoProfile(picked)}>
          Continue
        </PrimaryButton>
      </section>
      </div>
    );
  } else if (phase.kind === "success") {
    body = (
      <div className="flex flex-col items-center gap-2 pt-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full text-[40px] leading-none text-success" aria-hidden>
          ✓
        </div>
        <h1 className="text-h1 font-bold">Coin sent!</h1>
        <p className="text-body">
          {mentor.name} now has {phase.mentorEarned} {phase.mentorEarned === 1 ? "coin" : "coins"}.
        </p>
        <p className="text-small text-muted">
          You have {phase.myLeft} {phase.myLeft === 1 ? "coin" : "coins"} left this week.
        </p>
        <div className="w-full pt-6">
          <PrimaryButton href="/">Back to mentors</PrimaryButton>
        </div>
      </div>
    );
  } else if (viewer.slug === mentor.slug) {
    body = (
      <div className="space-y-6">
        <Message title="This is your own code" text="You can't give a coin to yourself." />
        <TryAsAnother
          students={students}
          mentorSlug={mentor.slug}
          title={`Testing alone? Switch to the student who scanned ${mentor.name}'s code.`}
          onPick={() => setPhase({ kind: "idle" })}
        />
      </div>
    );
  } else {
    const out = viewer.give_left <= 0;
    const sending = phase.kind === "sending";
    body = (
      <div className="flex flex-col items-center gap-1 pt-4 text-center">
        <Avatar name={mentor.name} size={72} />
        <h1 className="mt-2 text-h1 font-bold">{mentor.name}</h1>
        <p className="text-small text-muted">{yearLabel(mentor.course)}</p>

        {out ? (
          <>
            <h2 className="mt-6 text-h2 font-semibold">You&apos;re out of coins this week</h2>
            <p className="text-small text-muted">
              Each student gets {WEEKLY_COINS} coins per week to say thanks.
            </p>
            <div className="w-full space-y-3 pt-6">
              <PrimaryButton disabled>No coins left</PrimaryButton>
              <TextButton href="/">Back to mentors</TextButton>
            </div>
          </>
        ) : (
          <>
            <h2 className="mt-6 text-h2 font-semibold">Give 1 coin to {mentor.name}?</h2>
            <p className="text-small text-muted">
              From {viewer.name} · {viewer.give_left} of {WEEKLY_COINS} coins left this week
            </p>
            <div className="w-full space-y-3 pt-6">
              {phase.kind === "network_error" && (
                <ErrorBox text="Something went wrong. The coin was not sent." />
              )}
              <PrimaryButton disabled={sending} onClick={() => send(viewer, mentor)}>
                {sending ? (
                  <>
                    <Spinner /> Sending…
                  </>
                ) : phase.kind === "network_error" ? (
                  "Try again"
                ) : (
                  "Give a coin 🪙"
                )}
              </PrimaryButton>
              <TextButton href="/">Cancel</TextButton>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <Header left={<Brand />} />
      <main className="px-4 pb-8 pt-6">{body}</main>
    </>
  );
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <div className="space-y-2 pt-8 text-center">
      <h2 className="text-h2 font-semibold">{title}</h2>
      <p className="text-small text-muted">{text}</p>
      <div className="pt-6">
        <PrimaryButton href="/">Back to mentors</PrimaryButton>
      </div>
    </div>
  );
}
