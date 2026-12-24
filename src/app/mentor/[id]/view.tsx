"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { giveLink } from "@/lib/coins";
import { useDemoProfile, useStudents } from "@/lib/hooks";
import {
  Avatar,
  CoinPill,
  ErrorBox,
  Header,
  PrimaryButton,
  RewardsNote,
  TextButton,
  Skeleton,
  SubjectTags,
  TryAsAnother,
  WEEKLY_COINS,
  yearLabel,
} from "@/components/ui";

export default function ProfileView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, reload } = useStudents();
  const [me] = useDemoProfile();

  const students = state.status === "ready" ? state.data : [];
  const mentor = students.find((s) => s.slug === id);
  const viewer = students.find((s) => s.slug === me);
  const isMine = !!mentor && mentor.slug === me;

  return (
    <>
      <Header
        left={
          <Link href="/" className="flex min-h-11 items-center text-body text-primary">
            ← Mentors
          </Link>
        }
        right={<CoinPill viewer={viewer} />}
      />

      <main className="space-y-6 px-4 pb-8 pt-6">
        {state.status === "loading" && (
          <div className="flex flex-col items-center gap-3">
            <Skeleton className="size-[72px] rounded-full" />
            <Skeleton className="h-8 w-40 rounded-md" />
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="size-60 rounded-xl" />
          </div>
        )}

        {state.status === "error" && <ErrorBox text="Couldn't load this profile." onRetry={reload} />}

        {state.status === "ready" && !mentor && (
          <div className="space-y-4 pt-8 text-center">
            <h2 className="text-h2 font-semibold">Mentor not found</h2>
            <PrimaryButton href="/">Back to mentors</PrimaryButton>
          </div>
        )}

        {mentor && (
          <>
            <section className="flex flex-col items-center gap-1 text-center">
              <Avatar name={mentor.name} size={72} />
              <h1 className="mt-2 text-h1 font-bold">{mentor.name}</h1>
              <p className="text-small text-muted">{yearLabel(mentor.course)}</p>
              <div className="mt-2">
                <SubjectTags subjects={mentor.subjects} center />
              </div>
              {mentor.bio && <p className="mt-2 text-small text-muted">{mentor.bio}</p>}
            </section>

            <section className="grid grid-cols-2 gap-4 rounded-xl bg-coin-soft p-4">
              <div>
                <p className="text-caption font-medium text-muted">Earned</p>
                <p className="text-balance font-bold text-coin">{mentor.earned}</p>
              </div>
              <div>
                {/* Always the viewer's own coins (design.md), never the mentor's. */}
                <p className="text-caption font-medium text-muted">
                  {isMine || !viewer ? "To give this week" : "You can give this week"}
                </p>
                {viewer ? (
                  <>
                    <p
                      className={`mt-2 text-[24px] leading-8 font-bold ${
                        viewer.give_left <= 0 ? "text-muted" : "text-text"
                      }`}
                    >
                      {viewer.give_left} / {WEEKLY_COINS}
                    </p>
                    {viewer.give_left <= 0 && (
                      <p className="text-caption font-medium text-muted">Resets weekly</p>
                    )}
                  </>
                ) : (
                  <p className="mt-2 text-small text-muted">Pick a profile on Mentors</p>
                )}
              </div>
            </section>

            {isMine ? (
              <>
                <section className="space-y-3">
                  <h2 className="text-h2 font-semibold">Your QR code</h2>
                  <QrBox slug={mentor.slug} />
                  <p className="text-center text-small text-muted">
                    Show this code to the student you helped. They scan it with their phone camera.
                  </p>
                </section>
                <TryAsAnother
                  students={students}
                  mentorSlug={mentor.slug}
                  title={`No second phone? Pick the student you helped — you'll see the screen they get after scanning your code.`}
                  onPick={() => router.push(`/give/${mentor.slug}`)}
                />
              </>
            ) : (
              <section className="space-y-3">
                <p className="text-center text-small text-muted">
                  Helped by {mentor.name}? Ask them to show their QR code and scan it with your camera.
                </p>
                {viewer && (
                  <TextButton href={`/give/${mentor.slug}`}>Demo: open the screen after scanning →</TextButton>
                )}
              </section>
            )}

            <RewardsNote />
          </>
        )}
      </main>
    </>
  );
}

function QrBox({ slug }: { slug: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [link, setLink] = useState("");

  useEffect(() => {
    const url = giveLink(window.location.origin, slug);
    QRCode.toDataURL(url, { width: 480, margin: 0, errorCorrectionLevel: "M" })
      .then((data) => {
        setSrc(data);
        setLink(url);
      })
      .catch(() => {
        setFailed(true);
        setLink(url);
      });
  }, [slug]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="rounded-xl border border-border bg-white p-4">
        {failed ? (
          <div className="flex size-60 items-center justify-center bg-skeleton p-4 text-center text-small">
            QR code unavailable. Refresh the page.
          </div>
        ) : src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={`QR code: ${link}`} width={240} height={240} className="size-60" />
        ) : (
          <Skeleton className="size-60 rounded-md" />
        )}
      </div>
      {link && (
        <a href={link} className="break-all text-caption font-medium text-primary">
          {link.replace(/^https?:\/\//, "")}
        </a>
      )}
    </div>
  );
}
