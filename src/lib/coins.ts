import { supabase } from "./supabase";

export type Student = {
  id: string;
  slug: string;
  name: string;
  course: number;
  group_name: string;
  subjects: string[];
  bio: string;
  give_left: number;
  earned: number;
};

const STUDENT_COLUMNS = "id, slug, name, course, group_name, subjects, bio, give_left, earned";

export async function listStudents(subject?: string): Promise<Student[]> {
  let q = supabase().from("students").select(STUDENT_COLUMNS).order("course", { ascending: false }).order("name");
  if (subject) q = q.contains("subjects", [subject]);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function getStudentBySlug(slug: string): Promise<Student | null> {
  const { data, error } = await supabase().from("students").select(STUDENT_COLUMNS).eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data;
}

export function allSubjects(students: Student[]): string[] {
  return [...new Set(students.flatMap((s) => s.subjects))].sort();
}

/** Link encoded in a mentor's QR code. Scanned with any phone camera. */
export function giveLink(origin: string, slug: string): string {
  return `${origin}/give/${encodeURIComponent(slug)}`;
}

export type GiveError = "cannot_give_to_self" | "not_enough_coins" | "student_not_found" | "invalid_amount" | "unknown";

export const GIVE_ERROR_TEXT: Record<GiveError, string> = {
  cannot_give_to_self: "You can't give a coin to yourself.",
  not_enough_coins: "You're out of coins to give.",
  student_not_found: "This student wasn't found.",
  invalid_amount: "Invalid amount.",
  unknown: "Something went wrong. Please try again.",
};

export type GiveResult =
  | { ok: true; giverGiveLeft: number; receiverEarned: number; duplicate: boolean }
  | { ok: false; error: GiveError };

/**
 * Sends coins via the database function (atomic). Pass the same requestId on retries
 * or double taps — the coin is counted only once.
 */
export async function giveCoin(fromId: string, toId: string, requestId: string, amount = 1): Promise<GiveResult> {
  const { data, error } = await supabase().rpc("give_coin", {
    p_from: fromId,
    p_to: toId,
    p_amount: amount,
    p_request_id: requestId,
  });
  if (error) {
    const known = Object.keys(GIVE_ERROR_TEXT).find((k) => error.message.includes(k)) as GiveError | undefined;
    return { ok: false, error: known ?? "unknown" };
  }
  const row = Array.isArray(data) ? data[0] : data;
  return {
    ok: true,
    giverGiveLeft: row.giver_give_left,
    receiverEarned: row.receiver_earned,
    duplicate: row.duplicate,
  };
}
