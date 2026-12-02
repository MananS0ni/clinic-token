import Link from "next/link";
import { DemoButton, Logo } from "@/components/ui";

const steps = [
  ["Scan at reception", "A printed QR sits on the desk. The patient scans it and types a name and mobile number. No app to install."],
  ["Wait anywhere", "Their phone shows the token, who is with the doctor now, how many are ahead and a rough wait time. It updates by itself."],
  ["Come in on time", "When they are 2 away the page warns them, and reception can send a ready WhatsApp message with one tap."],
];

const screens = [
  ["/join", "Patient phone", "Token, live position, wait estimate and a WhatsApp share link. Large numbers for older patients."],
  ["/login", "Reception desk", "Next patient, skip and recall, add walk-ins, pause for a break, average time per patient and today's numbers."],
  ["/tv", "Waiting-room TV", "The current token and the next three, sized to read from across the room. Open it on any smart TV browser."],
];

function PhoneMock() {
  return (
    <div className="w-64 shrink-0 rounded-[2.5rem] border-[10px] border-ink bg-white p-4 shadow-xl">
      <p className="text-xs font-medium">Sunrise Clinic</p>
      <div className="mt-3 rounded-2xl bg-brand-soft p-4 text-center">
        <p className="text-xs text-slate-600">Your token</p>
        <p className="num text-6xl font-bold text-brand">#23</p>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
        {[["Serving", "#17"], ["Ahead", "6"], ["Wait", "30m"]].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-slate-200 py-2">
            <p className="text-[10px] text-slate-500">{k}</p>
            <p className="num text-lg font-semibold">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-[#1f8f4e] py-2.5 text-center text-xs font-medium text-white">Share on WhatsApp</div>
    </div>
  );
}

function TvMock() {
  return (
    <div className="hidden w-full max-w-xl rounded-2xl border-[10px] border-ink bg-brand p-4 text-white shadow-xl sm:block">
      <p className="text-sm">Sunrise Clinic</p>
      <div className="mt-3 grid grid-cols-[1.5fr_1fr] gap-3">
        <div className="rounded-xl bg-white py-4 text-center text-ink">
          <p className="text-sm text-slate-600">Now serving</p>
          <p className="num text-8xl font-bold leading-none text-brand">17</p>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-white/80">Next</p>
          {[18, 19, 20].map((n) => <p key={n} className="num rounded-lg bg-white/10 px-3 text-3xl font-bold">{n}</p>)}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-3 z-10 mx-auto mt-3 flex w-[calc(100%-2rem)] max-w-5xl items-center justify-between rounded-full border border-slate-200 bg-white/95 px-4 py-2">
        <Logo />
        <nav className="flex items-center gap-5 text-sm">
          <a href="#how" className="hidden text-slate-600 hover:text-ink sm:inline">How it works</a>
          <a href="#screens" className="hidden text-slate-600 hover:text-ink sm:inline">Screens</a>
          <DemoButton className="px-4 py-2 text-sm" />
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-16 pb-10 text-center sm:pt-24">
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">A calmer waiting room for your clinic.</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-slate-600">
            Patients scan a QR, get a token and watch the live queue on their phone. Reception calls the next patient with one tap.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <DemoButton />
            <Link href="/join" className="rounded-full border border-slate-300 px-6 py-3 font-medium transition-colors hover:bg-slate-50">Get a token as a patient</Link>
          </div>
          <p className="mt-3 text-sm text-slate-500">Demo runs on sample data for a fictional clinic, Sunrise Clinic in Ahmedabad.</p>
        </section>

        <section className="mx-auto flex max-w-5xl items-end justify-center gap-6 px-4 pb-20">
          <TvMock />
          <PhoneMock />
        </section>

        <section id="how" className="border-t border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
            <ol className="mt-8 grid gap-8 sm:grid-cols-3">
              {steps.map(([t, d], i) => (
                <li key={t} className="border-l-2 border-brand pl-4">
                  <p className="num text-sm font-semibold text-brand">Step {i + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold">{t}</h3>
                  <p className="mt-1 text-slate-600">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="screens" className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-3xl font-bold tracking-tight">Three screens, one queue</h2>
          <p className="mt-2 max-w-xl text-slate-600">Open them side by side: press Next patient at the desk and watch the phone and TV change within a few seconds.</p>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {screens.map(([href, t, d]) => (
              <Link key={href} href={href} className="group flex flex-col gap-1 py-5 sm:flex-row sm:items-center sm:gap-8">
                <h3 className="w-48 shrink-0 text-lg font-semibold group-hover:text-brand">{t}</h3>
                <p className="flex-1 text-slate-600">{d}</p>
                <span className="text-sm font-medium text-brand">Open →</span>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-500">Works for doctor clinics, hospital OPDs and diagnostic labs. No app download, no paid SMS: updates go out as WhatsApp links.</p>
        </section>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 px-4 py-6 text-sm text-slate-500">
          <span>Clinic Token, a portfolio demo.</span>
          <a href="https://manan-soni.vercel.app" className="hover:text-ink">Built by Manan Soni</a>
        </div>
      </footer>
    </>
  );
}
