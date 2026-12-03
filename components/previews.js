"use client";
import { useQueue } from "@/lib/client";
import { Flap, Live, label } from "@/components/ui";

// Landing-page board, fed by the real demo queue so it flips when reception presses Next.
const FALLBACK = { current: 17, waiting: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28], avg: 5, last: 28, clinic: { name: "Sunrise Clinic", doctor: "Dr. Neha Shah" } };

export default function Board() {
  const [q] = useQueue(5000);
  const d = q || FALLBACK;
  return (
    <div className="bg-board text-paper">
      <div className={`flex items-center justify-between border-b border-paper/15 px-4 py-3 text-paper/60 sm:px-6 ${label}`}>
        <span><b className="font-semibold text-paper">{d.clinic.name}</b> · {d.clinic.doctor}</span>
        <Live text="Live" />
      </div>
      <div className="grid sm:grid-cols-[1.4fr_1fr]">
        <div className="border-b border-paper/15 p-4 sm:border-b-0 sm:border-r sm:p-6">
          <p className={`${label} text-paper/60`}>Now serving</p>
          <p className="mt-3 text-[6.5rem] font-bold leading-none sm:text-[9rem]"><Flap v={d.current ?? "–"} tile /></p>
        </div>
        <ol className="divide-y divide-paper/15">
          <li className={`px-4 pt-4 pb-2 text-paper/60 sm:px-6 ${label}`}>Next</li>
          {d.waiting.slice(0, 3).map((n, i) => (
            <li key={i} className="flex items-center justify-between px-4 py-2.5 sm:px-6">
              <span className="text-4xl font-bold"><Flap v={n} /></span>
              {i === 0 && <span className={`bg-signal px-2 py-1 text-ink ${label}`}>Get ready</span>}
            </li>
          ))}
        </ol>
      </div>
      <dl className="grid grid-cols-3 border-t border-paper/15">
        {[["Waiting", d.waiting.length], ["Avg visit", `${d.avg} min`], ["Tokens today", d.last]].map(([k, v]) => (
          <div key={k} className="border-r border-paper/15 px-4 py-3 last:border-r-0 sm:px-6">
            <dt className={`${label} text-paper/50`}>{k}</dt>
            <dd className="mt-1 text-xl font-semibold"><Flap v={v} /></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
