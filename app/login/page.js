"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { post } from "@/lib/client";
import { DemoButton, Logo, btn, input, label } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try { await post("/api/login", { email: f.get("email"), password: f.get("password") }); router.push("/reception"); }
    catch (err) { setError(err.message); }
  }

  return (
    <main className="grid flex-1 place-items-center px-5 py-12">
      <div className="rise w-full max-w-sm">
        <Logo />
        <div className="mt-8 border-t-4 border-ink bg-white p-6 sm:p-8">
          <p className={`text-mute ${label}`}>Sunrise Clinic · demo</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.035em]">Reception login</h1>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className={`mb-1.5 block text-ink-2 ${label}`}>Email</span>
              <input name="email" type="email" required defaultValue="reception@sunriseclinic.demo" className={input} />
            </label>
            <label className="block">
              <span className={`mb-1.5 block text-ink-2 ${label}`}>Password</span>
              <input name="password" type="password" required defaultValue="demo1234" className={input} />
            </label>
            {error && <p className="fade-in border-l-4 border-signal px-3 py-2" role="alert">{error}</p>}
            <button className={`${btn} w-full bg-ink py-3.5 text-paper hover:bg-signal hover:text-ink`}>Log in</button>
          </form>
          <div className={`my-5 flex items-center gap-3 text-mute ${label}`}><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
          <DemoButton className="w-full border border-ink !bg-white !text-ink hover:!bg-signal">One-click demo login</DemoButton>
        </div>
      </div>
    </main>
  );
}
