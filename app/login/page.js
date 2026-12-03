"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { post } from "@/lib/client";
import { DemoButton, Logo, btn, input } from "@/components/ui";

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
        <div className="mt-8 rounded-[28px] bg-white p-6 ring-1 ring-line sm:p-8">
          <h1 className="text-2xl font-bold tracking-[-0.03em]">Reception login</h1>
          <p className="mt-1 text-mute">Sunrise Clinic (demo)</p>
          <form onSubmit={submit} className="mt-6 space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-2">Email</span>
              <input name="email" type="email" required defaultValue="reception@sunriseclinic.demo" className={input} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-2">Password</span>
              <input name="password" type="password" required defaultValue="demo1234" className={input} />
            </label>
            {error && <p className="fade-in text-red-700" role="alert">{error}</p>}
            <button className={`${btn} !mt-5 w-full bg-brand py-3.5 text-white hover:bg-brand-dark`}>Log in</button>
          </form>
          <div className="my-5 flex items-center gap-3 text-sm text-mute"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
          <DemoButton className="w-full">One-click demo login</DemoButton>
        </div>
      </div>
    </main>
  );
}
