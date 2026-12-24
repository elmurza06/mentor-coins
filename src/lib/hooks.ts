"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { listStudents, type Student } from "./coins";

// ---- Demo profile (who "I" am). Stored per browser; no login in the demo. ----

const KEY = "mc-demo-profile";
const EVENT = "mc-demo-profile-change";

function readProfile(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return memoryProfile;
  }
}
let memoryProfile: string | null = null;

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function setDemoProfile(slug: string | null) {
  memoryProfile = slug;
  try {
    if (slug) window.localStorage.setItem(KEY, slug);
    else window.localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable: keep in memory */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Returns [slug | null, hydrated]. `hydrated` is false on the server render. */
export function useDemoProfile(): [string | null, boolean] {
  const slug = useSyncExternalStore(subscribe, readProfile, () => null);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return [slug, hydrated];
}

// ---- Students list ----

export type Load<T> =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: T };

export function useStudents() {
  const [state, setState] = useState<Load<Student[]>>({ status: "loading" });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let alive = true;
    listStudents()
      .then((data) => alive && setState({ status: "ready", data }))
      .catch(() => alive && setState({ status: "error" }));
    return () => {
      alive = false;
    };
  }, [nonce]);

  const reload = useCallback(() => {
    setState({ status: "loading" });
    setNonce((n) => n + 1);
  }, []);

  /** Replace one student's numbers locally after a transfer (no refetch needed). */
  const patch = useCallback((slug: string, changes: Partial<Student>) => {
    setState((s) =>
      s.status === "ready"
        ? { status: "ready", data: s.data.map((x) => (x.slug === slug ? { ...x, ...changes } : x)) }
        : s
    );
  }, []);

  return { state, reload, patch };
}
