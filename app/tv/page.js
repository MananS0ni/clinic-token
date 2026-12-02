"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useQueue } from "@/lib/client";

export default function TV() {
  const [q, error] = useQueue(4000);
  const [qr, setQr] = useState("");
  const [time, setTime] = useState("");

  useEffect(() => {
    QRCode.toDataURL(location.origin + "/join", { margin: 1, width: 300 }).then(setQr);
    const tick = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  if (!q) return <main className="flex-1 bg-brand" />;
  const next = q.waiting.slice(0, 3);

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-brand text-white">
      <header className="flex items-center justify-between px-[4vw] py-[2.5vh] text-[clamp(1rem,2.2vw,2.5rem)]">
        <span className="font-semibold">{q.clinic.name} <span className="font-normal text-white/70">· {q.clinic.doctor}</span></span>
        <span className="num">{time}</span>
      </header>

      <div className="grid flex-1 grid-cols-1 gap-[3vw] px-[4vw] md:grid-cols-[1.5fr_1fr]">
        <section className="flex flex-col items-center justify-center rounded-[2vw] bg-white text-ink">
          <p className="text-[clamp(1.5rem,3vw,4rem)] font-medium text-slate-600">{q.paused ? "Short break" : "Now serving"}</p>
          <p className="num fade-in text-[clamp(8rem,22vw,30rem)] font-bold leading-[0.9] text-brand" key={q.current}>
            {q.current ? q.current : "–"}
          </p>
          {q.paused && <p className="text-[clamp(1.25rem,2.4vw,3rem)] text-slate-600">The doctor will be back shortly</p>}
        </section>

        <section className="flex flex-col justify-center">
          <p className="mb-[2vh] text-[clamp(1.5rem,3vw,4rem)] font-medium text-white/80">Next</p>
          <ol className="space-y-[2vh]">
            {next.map((n) => (
              <li key={n} className="num rounded-[1.5vw] bg-white/10 px-[2vw] py-[1vh] text-[clamp(3rem,8vw,11rem)] font-bold leading-tight">{n}</li>
            ))}
            {!next.length && <li className="text-[clamp(1.5rem,3vw,4rem)] text-white/70">No one waiting</li>}
          </ol>
        </section>
      </div>

      <footer className="flex items-center gap-[2vw] px-[4vw] py-[2.5vh] text-[clamp(1rem,1.8vw,2.2rem)]">
        {qr && <img src={qr} alt="" className="h-[11vh] w-[11vh] rounded-lg bg-white p-1" />}
        <p>Scan to get your token and follow the queue on your phone.</p>
        {error && <p className="ml-auto text-white/70">Reconnecting…</p>}
      </footer>
    </main>
  );
}
