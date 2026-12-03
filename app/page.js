import Link from "next/link";
import { DemoButton, Logo } from "@/components/ui";
import Previews from "@/components/previews";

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

export default function Home() {
  return (
    <>
      <header className="sticky top-3 z-20 mx-auto mt-3 flex w-[calc(100%-1.5rem)] max-w-5xl items-center justify-between rounded-full border border-line bg-paper/90 py-1.5 pl-4 pr-1.5 backdrop-blur">
        <Logo />
        <nav className="flex items-center gap-5 text-sm">
          <a href="#how" className="hidden text-ink-2 hover:text-ink sm:inline">How it works</a>
          <a href="#screens" className="hidden text-ink-2 hover:text-ink sm:inline">Screens</a>
          <DemoButton className="px-4 py-2 text-sm" />
        </nav>
      </header>

      <main className="flex-1">
        <section className="relative -mt-16 overflow-hidden pt-16">
          {/* sunrise wash behind the hero */}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_0%,#fbd9a8_0%,#f8e6c9_35%,transparent_70%),radial-gradient(50%_40%_at_100%_60%,#d6ebe4_0%,transparent_70%)]" />
          <div className="relative mx-auto max-w-5xl px-5 pt-14 pb-10 text-center sm:pt-24">
            <p className="rise mx-auto inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-sm text-ink-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Live patient queue for clinics
            </p>
            <h1 className="rise mx-auto mt-5 max-w-3xl text-[2.6rem] font-bold leading-[1.02] tracking-[-0.04em] text-balance sm:text-7xl" style={{ animationDelay: "80ms" }}>
              A calmer waiting room for your clinic.
            </h1>
            <p className="rise mx-auto mt-5 max-w-xl text-lg text-ink-2 text-pretty" style={{ animationDelay: "160ms" }}>
              Patients scan a QR, get a token and watch the live queue on their phone. Reception calls the next patient with one tap.
            </p>
            <div className="rise mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: "240ms" }}>
              <DemoButton />
              <Link href="/join" className="rounded-full border border-ink/15 bg-white/70 px-6 py-3 font-medium transition-colors hover:bg-white">Get a token as a patient</Link>
            </div>
            <p className="mt-4 text-sm text-mute">Demo runs on sample data for a fictional clinic, Sunrise Clinic in Ahmedabad.</p>
          </div>
          <div className="rise relative px-5 pb-16" style={{ animationDelay: "320ms" }}>
            <Previews />
          </div>
        </section>

        <section id="how" className="border-t border-line">
          <div className="mx-auto max-w-5xl px-5 py-20">
            <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">How it works</h2>
            <ol className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-8">
              {steps.map(([t, d], i) => (
                <li key={t} className="border-t-2 border-ink pt-4">
                  <p className="num font-mono text-sm text-brand">0{i + 1}</p>
                  <h3 className="mt-3 text-xl font-semibold tracking-tight">{t}</h3>
                  <p className="mt-2 text-ink-2">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="screens" className="bg-night text-cream">
          <div className="mx-auto max-w-5xl px-5 py-20">
            <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">Three screens, one queue</h2>
            <p className="mt-3 max-w-xl text-cream/70">Open them side by side: press Next patient at the desk and watch the phone and TV change within a few seconds.</p>
            <div className="mt-10 divide-y divide-cream/10 border-y border-cream/10">
              {screens.map(([href, t, d]) => (
                <Link key={href} href={href} className="group flex flex-col gap-1 py-6 sm:flex-row sm:items-center sm:gap-8">
                  <h3 className="w-52 shrink-0 text-xl font-semibold transition-colors group-hover:text-sun">{t}</h3>
                  <p className="flex-1 text-cream/70">{d}</p>
                  <span className="text-sm font-medium text-sun transition-transform group-hover:translate-x-1">Open →</span>
                </Link>
              ))}
            </div>
            <p className="mt-8 text-sm text-cream/50">Works for doctor clinics, hospital OPDs and diagnostic labs. No app download, no paid SMS: updates go out as WhatsApp links.</p>
          </div>
        </section>
      </main>

      <footer className="bg-night text-cream/50">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 border-t border-cream/10 px-5 py-6 text-sm">
          <span>Clinic Token, a portfolio demo.</span>
          <a href="https://manan-soni.vercel.app" className="hover:text-cream">Built by Manan Soni</a>
        </div>
      </footer>
    </>
  );
}
