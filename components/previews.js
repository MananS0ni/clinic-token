"use client";
import { useQueue } from "@/lib/client";
import { Live, Num } from "@/components/ui";

// Landing-page device previews, fed by the real demo queue so they move when reception presses Next.
const FALLBACK = { current: 17, waiting: [18, 19, 20, 21, 22, 23], avg: 5, clinic: { name: "Sunrise Clinic", doctor: "Dr. Neha Shah" } };

// One poll feeds both devices.
export default function Previews() {
  const [q] = useQueue(5000);
  const data = q || FALLBACK;
  return (
    <div className="relative mx-auto max-w-3xl pb-4 sm:pb-16">
      <div className="sm:mr-28"><TvPreview data={data} /></div>
      <div className="-mt-24 flex justify-end pr-2 sm:absolute sm:bottom-0 sm:right-0 sm:mt-0 sm:pr-0"><PhonePreview data={data} /></div>
    </div>
  );
}

function TvPreview({ data }) {
  return (
    <div className="rounded-[22px] bg-ink p-2.5 shadow-[0_40px_80px_-30px_rgb(13_27_26/0.55)]">
      <div className="rounded-[14px] bg-night p-4 text-cream sm:p-5">
        <div className="flex items-center justify-between text-[11px] text-cream/60 sm:text-xs">
          <span><b className="font-semibold text-cream">{data.clinic.name}</b> · {data.clinic.doctor}</span>
          <span className="text-sun"><span className="live-dot" /></span>
        </div>
        <div className="mt-3 grid grid-cols-[1.5fr_1fr] gap-3">
          <div key={data.current} className="called rounded-xl bg-cream px-4 py-4 text-ink">
            <p className="text-xs text-ink-2">Now serving</p>
            <p className="text-[5.5rem] font-bold leading-[0.85] sm:text-[7rem]"><Num v={data.current ?? "–"} /></p>
          </div>
          <div className="flex flex-col justify-center gap-2">
            <p className="text-xs text-cream/60">Up next</p>
            {data.waiting.slice(0, 3).map((n, i) => (
              <p key={n} className={`rise num rounded-lg border px-3 py-1 text-2xl font-semibold sm:text-3xl ${i ? "border-cream/10 text-cream/70" : "border-sun/50 text-cream"}`} style={{ animationDelay: `${i * 60}ms` }}>{n}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PhonePreview({ data }) {
  const mine = data.waiting.includes(23) ? 23 : data.waiting.at(-1) ?? 23; // follow one patient so "ahead" counts down
  const ahead = Math.max(0, data.waiting.indexOf(mine)) + (data.current ? 1 : 0);
  return (
    <div className="w-[230px] rounded-[2.4rem] bg-ink p-2 shadow-[0_40px_80px_-25px_rgb(13_27_26/0.6)]">
      <div className="overflow-hidden rounded-[1.9rem] bg-paper px-3.5 pb-4 pt-5">
        <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-ink/90" />
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold">{data.clinic.name}</span>
          <Live className="!text-[11px] text-mute" />
        </div>
        <div className="mt-3 rounded-2xl bg-white p-4 text-center ring-1 ring-line">
          <p className="text-[11px] text-mute">Your token</p>
          <p className="text-6xl font-bold leading-none text-brand"><span className="num">#{mine}</span></p>
          <p className="mt-2 text-[11px] text-ink-2">{ahead} ahead · about {ahead * data.avg} min</p>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-white py-2 ring-1 ring-line">
            <p className="text-[10px] text-mute">Serving</p>
            <p className="text-lg font-semibold"><Num v={`#${data.current ?? "–"}`} /></p>
          </div>
          <div className="rounded-xl bg-white py-2 ring-1 ring-line">
            <p className="text-[10px] text-mute">Ahead</p>
            <p className="text-lg font-semibold"><Num v={ahead} /></p>
          </div>
        </div>
        <div className="mt-3 rounded-xl bg-[#1f8f4e] py-2.5 text-center text-xs font-medium text-white">Share on WhatsApp</div>
      </div>
    </div>
  );
}
