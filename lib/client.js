"use client";
import { useEffect, useState } from "react";

export async function post(url, body) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "Something went wrong"), { status: r.status });
  return data;
}

// Polls the queue. Returns [data, error, refresh].
export function useQueue(ms = 5000, staff = false) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    const run = async () => {
      try {
        const r = await fetch("/api/queue" + (staff ? "?staff" : ""), { cache: "no-store" });
        if (r.status === 401) { location.href = "/login"; return; }
        const d = await r.json();
        if (alive) { setData(d); setError(null); }
      } catch { if (alive) setError("Connection lost, retrying"); }
    };
    run();
    const id = setInterval(run, ms);
    return () => { alive = false; clearInterval(id); };
  }, [ms, staff, tick]);
  return [data, error, () => setTick((t) => t + 1)];
}

export const waLink = (text, phone = "") => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
export const intl = (p) => (p && p.length === 10 ? "91" + p : p); // assume India for 10-digit numbers
