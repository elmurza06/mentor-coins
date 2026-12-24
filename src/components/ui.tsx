"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Student } from "@/lib/coins";
import { setDemoProfile } from "@/lib/hooks";

export const WEEKLY_COINS = 5;

export function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 2)
    .toUpperCase();
}

export function Header({ left, right }: { left: ReactNode; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-surface px-4">
      <div className="flex min-h-11 items-center">{left}</div>
      {right}
    </header>
  );
}

export function Brand() {
  return <span className="text-h2 font-semibold">Mentor Coins</span>;
}

export function CoinPill({ viewer }: { viewer: Student | undefined }) {
  if (!viewer) return null;
  const out = viewer.give_left <= 0;
  return (
    <span
      className={`inline-flex h-7 items-center rounded-[14px] px-2.5 text-small font-semibold ${
        out ? "bg-bg text-muted" : "bg-coin-soft text-text"
      }`}
      aria-label={`${viewer.give_left} coins to give`}
    >
      🪙 {viewer.give_left} to give
    </span>
  );
}

export function Avatar({ name, size }: { name: string; size: 40 | 72 }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-semibold text-primary ${
        size === 40 ? "size-10 text-small" : "size-[72px] text-h1"
      }`}
      aria-hidden
    >
      {initials(name)}
    </div>
  );
}

export function SubjectTags({ subjects, center }: { subjects: string[]; center?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${center ? "justify-center" : ""}`}>
      {subjects.map((s) => (
        <span key={s} className="rounded-md bg-bg px-2 py-0.5 text-caption font-medium text-muted">
          {s}
        </span>
      ))}
    </div>
  );
}

export function yearLabel(course: number) {
  return `Year ${course}`;
}

export function Skeleton({ className }: { className: string }) {
  return <div className={`animate-skeleton bg-skeleton ${className}`} aria-hidden />;
}

export function ErrorBox({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-xl bg-error-soft p-4">
      <p className="text-small text-error">{text}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 h-11 rounded-[10px] border border-error px-4 text-small font-semibold text-error active:opacity-80"
        >
          Try again
        </button>
      )}
    </div>
  );
}

const btnBase = "flex h-12 w-full items-center justify-center gap-2 rounded-[10px] text-body font-semibold";

export function PrimaryButton({
  children,
  onClick,
  disabled,
  href,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  href?: string;
}) {
  const cls = `${btnBase} ${
    disabled ? "bg-disabled text-white cursor-not-allowed" : "bg-primary text-white active:bg-primary-pressed"
  }`;
  if (href && !disabled) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} onClick={onClick} disabled={disabled} aria-disabled={disabled}>
      {children}
    </button>
  );
}

export function TextButton({ children, href }: { children: ReactNode; href: string }) {
  return (
    <Link href={href} className="flex h-11 w-full items-center justify-center text-body font-semibold text-primary">
      {children}
    </Link>
  );
}

export function Spinner() {
  return (
    <span
      className="inline-block size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
      aria-hidden
    />
  );
}

export function ProfileSelect({
  students,
  value,
  onChange,
}: {
  students: Student[];
  value: string | null;
  onChange?: (slug: string | null) => void;
}) {
  return (
    <select
      aria-label="Choose a demo profile"
      value={value ?? ""}
      onChange={(e) => {
        const v = e.target.value || null;
        if (onChange) onChange(v);
        else setDemoProfile(v);
      }}
      className="h-12 w-full appearance-none rounded-[10px] border border-border bg-surface bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2364748B%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[position:right_12px_center] bg-no-repeat px-3 pr-10 text-body"
    >
      <option value="">Choose a demo profile</option>
      {students.map((s) => (
        <option key={s.slug} value={s.slug}>
          {s.name} ({yearLabel(s.course)})
        </option>
      ))}
    </select>
  );
}

export function RewardsNote() {
  return (
    <p className="text-center text-caption font-medium text-muted">
      Rewards (canteen, extra points, end-of-semester prize): under discussion.
    </p>
  );
}

/** Static shell shown before the URL-dependent screen hydrates. */
export function PageFallback() {
  return (
    <>
      <Header left={<Brand />} />
      <main className="flex flex-col items-center gap-3 px-4 pt-6">
        <Skeleton className="size-[72px] rounded-full" />
        <Skeleton className="h-8 w-40 rounded-md" />
        <Skeleton className="h-5 w-24 rounded-md" />
      </main>
    </>
  );
}

/**
 * Demo helper for one-device testing: pick another student as the giver,
 * then open the Give a coin screen for `mentorSlug`.
 */
export function TryAsAnother({
  students,
  mentorSlug,
  title,
  onPick,
}: {
  students: Student[];
  mentorSlug: string;
  title: string;
  onPick: (giverSlug: string) => void;
}) {
  const others = students.filter((s) => s.slug !== mentorSlug);
  return (
    <section className="space-y-2 rounded-xl border border-dashed border-primary bg-primary-soft p-4">
      <p className="text-caption font-medium tracking-wide text-primary">DEMO WITH ONE PHONE</p>
      <p className="text-small text-text">{title}</p>
      <ProfileSelect
        students={others}
        value={null}
        onChange={(v) => {
          if (!v) return;
          setDemoProfile(v);
          onPick(v);
        }}
      />
    </section>
  );
}
