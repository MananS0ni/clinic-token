"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/client";

// Signage mark: a token plate with a signal bar.
export function Mark({ light = false, className = "" }) {
  return (
    <span aria-hidden className={`inline-flex h-8 w-8 flex-col ${className}`}>
      <span className={`num grid flex-1 place-items-center font-mono text-[13px] font-bold ${light ? "bg-paper text-ink" : "bg-ink text-paper"}`}>23</span>
      <span className="h-[3px] bg-signal" />
    </span>
  );
}

export function Logo({ light = false }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 text-[15px] font-semibold tracking-tight ${light ? "text-paper" : "text-ink"}`}>
      <Mark light={light} />
      Clinic Token
    </Link>
  );
}

// Split-flap number. Only changed characters flip (key = position + char).
// tile: dark flap tiles; otherwise plain characters that still flip.
export function Flap({ v, tile = false, className = "" }) {
  const s = String(v);
  return (
    <span className={`num inline-flex ${tile ? "gap-[0.05em]" : ""} ${className}`}>
      <span className="sr-only">{s}</span>
      {[...s].map((c, i) => (
        <span key={i + c} aria-hidden className={tile ? "tile grid w-[0.74em] place-items-center rounded-[0.05em] bg-tile py-[0.06em] leading-none text-paper" : ""}>
          <span className="flap">{c === " " ? String.fromCharCode(160) : c}</span>
        </span>
      ))}
    </span>
  );
}

export const label = "font-mono text-[11px] uppercase tracking-[0.12em]";

export function Live({ error, text = "Live", className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${label} ${className}`}>
      <span className="live-sq" />
      {error || text}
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
      className={`bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-signal hover:text-ink disabled:opacity-60 ${className}`}
    >
      {busy ? "Opening…" : children}
    </button>
  );
}

export const btn = "px-5 py-3 font-medium transition-colors disabled:opacity-35";
export const input = "w-full border border-ink/25 bg-white px-4 py-3.5 text-lg outline-none placeholder:text-mute/70 focus:border-ink focus:ring-2 focus:ring-signal";
