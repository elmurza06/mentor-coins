"use client";

import Link from "next/link";
import { useState } from "react";
import { useDemoProfile, useStudents } from "@/lib/hooks";
import {
  Avatar,
  Brand,
  CoinPill,
  ErrorBox,
  Header,
  ProfileSelect,
  Skeleton,
  SubjectTags,
  WEEKLY_COINS,
  yearLabel,
} from "@/components/ui";

const SUBJECTS = ["All", "Programming", "Math", "Networks", "Operating Systems", "English"] as const;

export default function MentorsPage() {
  const { state, reload } = useStudents();
  const [me, hydrated] = useDemoProfile();
  const [subject, setSubject] = useState<(typeof SUBJECTS)[number]>("All");

  const students = state.status === "ready" ? state.data : [];
  const viewer = students.find((s) => s.slug === me);
  const shown = subject === "All" ? students : students.filter((s) => s.subjects.includes(subject));

  return (
    <>
      <Header left={<Brand />} right={<CoinPill viewer={viewer} />} />

      <main className="space-y-6 px-4 pb-8 pt-4">
        <section className="space-y-2" aria-label="How it works">
          <p className="text-body">
            Students help each other with topics, homework and labs. Helped someone? They scan your QR code and
            give you a coin as a thank-you.
          </p>
          <ul className="space-y-1 text-small text-muted">
            <li>
              <span className="font-semibold text-coin">🪙 Earned</span> — coins you got for helping others.
            </li>
            <li>
              <span className="font-semibold text-text">To give</span> — {WEEKLY_COINS} coins a week to thank people who
              helped you.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-border bg-surface p-4">
          <p className="text-caption font-medium tracking-wide text-muted">DEMO MODE — NO SIGN-UP</p>
          <label className="mb-1 mt-2 block text-small">You are:</label>
          {state.status === "ready" ? (
            <ProfileSelect students={students} value={me} />
          ) : (
            <Skeleton className="h-12 rounded-[10px]" />
          )}
          {hydrated && state.status === "ready" && !viewer && (
            <p className="mt-2 text-small text-muted">Pick a profile to give coins.</p>
          )}
          {viewer && viewer.give_left > 0 && (
            <p className="mt-2 text-small text-muted">
              Open a mentor to give a coin, or open your own card to see your QR code.
            </p>
          )}
          {viewer && viewer.give_left <= 0 && (
            <p className="mt-2 text-small">You&apos;ve used all {WEEKLY_COINS} coins this week.</p>
          )}
        </section>

        <h1 className="text-h1 font-bold">Find a mentor</h1>

        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="tablist" aria-label="Filter by subject">
          {SUBJECTS.map((s) => {
            const active = s === subject;
            return (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubject(s)}
                className={`h-9 shrink-0 rounded-[18px] px-3.5 text-small font-medium ${
                  active ? "bg-primary text-white" : "border border-border bg-surface text-text"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>

        {state.status === "loading" && (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-[88px] rounded-xl" />
            ))}
          </div>
        )}

        {state.status === "error" && (
          <ErrorBox text="Couldn't load mentors. Check your connection." onRetry={reload} />
        )}

        {state.status === "ready" && shown.length === 0 && (
          <div className="py-8 text-center">
            <p className="text-body">No mentors for this subject yet.</p>
            <button type="button" onClick={() => setSubject("All")} className="mt-2 h-11 font-semibold text-primary">
              Show all
            </button>
          </div>
        )}

        {state.status === "ready" && shown.length > 0 && (
          <ul className="space-y-3">
            {shown.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/mentor/${s.slug}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 active:bg-bg"
                >
                  <Avatar name={s.name} size={40} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-body font-semibold">{s.name}</span>
                      {s.slug === me && (
                        <span className="rounded-md bg-primary-soft px-1.5 text-caption font-medium text-primary">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-small text-muted">{yearLabel(s.course)}</p>
                    <SubjectTags subjects={s.subjects} />
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-body font-semibold text-coin">🪙 {s.earned}</div>
                    <div className="text-caption font-medium text-muted">earned</div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
