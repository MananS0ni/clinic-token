"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useQueue } from "@/lib/client";
import { Mark, Num } from "@/components/ui";

export default function TV() {
  const [q, error] = useQueue(4000);
  const [qr, setQr] = useState("");
  const [time, setTime] = useState("");

  useEffect(() => {
    QRCode.toDataURL(location.origin + "/join", { margin: 1, width: 300, color: { dark: "#0d1b1a", light: "#f3eee3" } }).then(setQr);
    const tick = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  if (!q) return <main className="flex-1 bg-night" />;
  const next = q.waiting.slice(0, 3);

  return (
    <main className="flex min-h-dvh flex-col bg-night text-cream md:h-dvh md:overflow-hidden">
      <header className="flex items-center justify-between gap-4 px-[4vw] py-[3vh] text-[clamp(1rem,1.8vw,2.4rem)]">
        <span className="flex items-center gap-[0.6em]">
          <Mark light className="h-[1.6em] w-[1.6em]" />
          <span className="font-semibold">{q.clinic.name}</span>
          <span className="hidden text-cream/50 sm:inline">· {q.clinic.doctor}</span>
        </span>
        <span className="num text-cream/80">{time}</span>
      </header>

      <div className="grid flex-1 grid-cols-1 gap-[2.5vw] px-[4vw] md:grid-cols-[1.55fr_1fr]">
        <section key={q.current} className={`called flex flex-col justify-between rounded-[clamp(1.25rem,2vw,3rem)] p-[clamp(1.25rem,3vw,4rem)] ${q.paused ? "bg-night-2 text-cream ring-2 ring-sun" : "bg-cream text-ink"}`}>
          <p className={`text-[clamp(1.25rem,2.4vw,3.5rem)] font-medium ${q.paused ? "text-sun" : "text-ink-2"}`}>{q.paused ? "Short break" : "Now serving"}</p>
          <p className="text-[clamp(9rem,26vw,36rem)] font-bold leading-[0.8] tracking-[-0.07em]">
            <Num v={q.current ?? "–"} />
          </p>
          <p className={`text-[clamp(1.1rem,2vw,3rem)] ${q.paused ? "text-cream/70" : "text-ink-2"}`}>
            {q.paused ? "The doctor will be back shortly" : q.current ? `Token ${q.current}, please go to ${q.clinic.doctor}'s cabin` : "Waiting for the first patient"}
          </p>
        </section>

        <section className="flex flex-col py-[1vh]">
          <p className="mb-[2vh] text-[clamp(1.25rem,2.4vw,3.5rem)] font-medium text-cream/60">Up next</p>
          <ol className="flex flex-1 flex-col gap-[1.6vh]">
            {next.map((n, i) => (
              <li key={n} className={`rise flex flex-1 items-center justify-between rounded-[clamp(1rem,1.5vw,2.5rem)] px-[2vw] ${i === 0 ? "bg-sun text-ink" : "bg-night-2 text-cream"}`} style={{ animationDelay: `${i * 80}ms` }}>
                <span className="num text-[clamp(3.5rem,8vw,12rem)] font-bold leading-none">{n}</span>
                {i === 0 && <span className="text-[clamp(1rem,1.6vw,2.4rem)] font-semibold">Get ready</span>}
              </li>
            ))}
            {!next.length && <li className="flex flex-1 items-center rounded-[1.5vw] bg-night-2 px-[2vw] text-[clamp(1.5rem,2.6vw,4rem)] text-cream/60">No one waiting</li>}
          </ol>
        </section>
      </div>

      <footer className="flex items-center gap-[2vw] px-[4vw] py-[3vh] text-[clamp(1rem,1.6vw,2.2rem)]">
        {qr && <img src={qr} alt="" className="h-[12vh] min-h-20 w-auto rounded-xl" />}
        <p className="max-w-[28ch] leading-snug">Scan to get your token and follow the queue on your phone.</p>
        <p className="ml-auto text-right text-cream/60">
          {error ? "Reconnecting…" : <><span className="num font-semibold text-cream">{q.waiting.length}</span> waiting · about <span className="num font-semibold text-cream">{q.avg} min</span> each</>}
        </p>
      </footer>
    </main>
  );
}
