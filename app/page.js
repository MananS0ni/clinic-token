import Link from "next/link";
import { DemoButton, Logo, label } from "@/components/ui";
import Board from "@/components/previews";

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
      <header className="border-b border-ink">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Logo />
          <nav className="flex items-center gap-6">
            <a href="#how" className={`hidden text-ink-2 hover:text-ink sm:inline ${label}`}>How it works</a>
            <a href="#screens" className={`hidden text-ink-2 hover:text-ink sm:inline ${label}`}>Screens</a>
            <DemoButton className="px-4 py-2 text-sm" />
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl gap-10 px-5 pt-12 pb-16 sm:pt-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className={`rise text-mute ${label}`}>Live patient queue · for clinics</p>
            <h1 className="rise mt-5 text-[3rem] font-bold leading-[0.95] tracking-[-0.045em] sm:text-[5.25rem]" style={{ animationDelay: "60ms" }}>
              A calmer waiting room for your clinic.
            </h1>
            <p className="rise mt-6 max-w-md text-lg text-ink-2" style={{ animationDelay: "120ms" }}>
              Patients scan a QR, get a token and watch the live queue on their phone. Reception calls the next patient with one tap.
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "180ms" }}>
              <DemoButton />
              <Link href="/join" className="border border-ink px-6 py-3 font-medium transition-colors hover:bg-ink hover:text-paper">Get a token as a patient</Link>
            </div>
            <p className="mt-5 text-sm text-mute">Demo runs on sample data for a fictional clinic, Sunrise Clinic in Ahmedabad.</p>
          </div>
          <div className="rise self-end lg:col-span-6" style={{ animationDelay: "240ms" }}>
            <Board />
            <p className={`mt-2 text-mute ${label}`}>Live board · press Next at the desk and it flips</p>
          </div>
        </section>

        <section id="how" className="border-t border-ink">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className={`text-mute ${label}`}>How it works</h2>
            <ol className="mt-6 grid border-t border-line sm:grid-cols-3">
              {steps.map(([t, d], i) => (
                <li key={t} className="border-b border-line py-6 sm:border-b-0 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0">
                  <p className="num text-5xl font-bold tracking-[-0.04em]">0{i + 1}</p>
                  <h3 className="mt-4 text-xl font-semibold tracking-tight">{t}</h3>
                  <p className="mt-2 text-ink-2">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="screens" className="border-t border-ink">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className={`text-mute ${label}`}>Three screens, one queue</h2>
            <p className="mt-4 max-w-xl text-2xl font-semibold leading-snug tracking-tight">Open them side by side: press Next patient at the desk and watch the phone and TV change within a few seconds.</p>
            <div className="mt-10 border-t border-ink">
              {screens.map(([href, t, d]) => (
                <Link key={href} href={href} className="group grid gap-1 border-b border-line py-5 transition-colors hover:bg-ink hover:text-paper sm:grid-cols-[8rem_14rem_1fr_auto] sm:items-baseline sm:gap-6 sm:px-3">
                  <span className={`text-mute group-hover:text-signal ${label}`}>{href}</span>
                  <h3 className="text-xl font-semibold">{t}</h3>
                  <p className="text-ink-2 group-hover:text-paper/75">{d}</p>
                  <span className={`group-hover:text-signal ${label}`}>Open →</span>
                </Link>
              ))}
            </div>
            <p className="mt-6 text-sm text-mute">Works for doctor clinics, hospital OPDs and diagnostic labs. No app download, no paid SMS: updates go out as WhatsApp links.</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink">
        <div className={`mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5 py-5 text-mute ${label}`}>
          <span>Clinic Token, a portfolio demo.</span>
          <a href="https://manan-soni.vercel.app" className="hover:text-ink">Built by Manan Soni</a>
        </div>
      </footer>
    </>
  );
}
