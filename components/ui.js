"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/client";

// Ticket mark: a token stub with side notches.
export function Mark({ className = "h-8 w-8", light = false }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M6 5h20a3 3 0 0 1 3 3v5a3 3 0 0 0 0 6v5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-5a3 3 0 0 0 0-6V8a3 3 0 0 1 3-3Z" fill={light ? "#f3eee3" : "#0e6b5c"} />
      <path d="M12 11h8M16 11v10" stroke={light ? "#0a1816" : "#f3eee3"} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ light = false }) {
  return (
    <Link href="/" className={`flex items-center gap-2 text-[15px] font-semibold tracking-tight ${light ? "text-cream" : "text-ink"}`}>
      <Mark light={light} />
      Clinic Token
    </Link>
  );
}

// Re-mounts on change so the number rolls in.
export function Num({ v, className = "" }) {
  return <span key={String(v)} className={`roll num ${className}`}>{v}</span>;
}

export function Live({ error, label = "Live", className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm ${className}`}>
      <span className={error ? "text-sun" : "text-brand"}><span className="live-dot" /></span>
      {error || label}
    </span>
  );
}

export function DemoButton({ className = "", children = "Try the demo" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => { setBusy(true); await post("/api/login", { demo: true }); router.push("/reception"); }}
      className={`rounded-full bg-ink px-6 py-3 font-medium text-cream transition-colors hover:bg-brand-dark disabled:opacity-60 ${className}`}
    >
      {busy ? "Opening…" : children}
    </button>
  );
}

export const btn = "rounded-2xl px-5 py-3 font-medium transition-[background-color,transform,opacity] active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100";
export const input = "w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-lg outline-none transition-shadow placeholder:text-mute/70 focus:border-brand focus:ring-4 focus:ring-brand/15";
