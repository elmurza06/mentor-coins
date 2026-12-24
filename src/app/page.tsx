import { Suspense } from "react";
import { connection } from "next/server";
import { listStudents } from "@/lib/coins";

// B1 placeholder: proves the app reads from Supabase. Real screens come in B2 (design.md).
export default function Home() {
  return (
    <main className="mx-auto max-w-md p-4">
      <h1 className="text-xl font-semibold mb-4">Mentor Coins — data check</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <StudentList />
      </Suspense>
    </main>
  );
}

async function StudentList() {
  await connection(); // always fresh balances, never cached
  const students = await listStudents();
  return (
    <ul className="space-y-2">
      {students.map((s) => (
        <li key={s.id} className="rounded border p-3">
          <div className="font-medium">
            {s.name} · year {s.course} · {s.group_name}
          </div>
          <div className="text-sm opacity-70">{s.subjects.join(", ")}</div>
          <div className="text-sm">
            To give: {s.give_left} · Earned: {s.earned}
          </div>
        </li>
      ))}
    </ul>
  );
}
