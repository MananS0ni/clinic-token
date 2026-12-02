"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/client";

export function Logo({ light = false }) {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className={`grid h-8 w-8 place-items-center rounded-lg font-mono text-sm ${light ? "bg-white text-brand" : "bg-brand text-white"}`}>23</span>
      Clinic Token
    </Link>
  );
}

export function DemoButton({ className = "", children = "Try the demo" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => { setBusy(true); await post("/api/login", { demo: true }); router.push("/reception"); }}
      className={`rounded-full bg-brand px-6 py-3 font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60 ${className}`}
    >
      {busy ? "Opening…" : children}
    </button>
  );
}

export const btn = "rounded-xl px-5 py-3 font-medium transition-colors disabled:opacity-50";
export const input = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
