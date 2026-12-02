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
    <main className="mx-auto w-full max-w-sm flex-1 px-5 py-12">
      <Logo />
      <h1 className="mt-10 text-2xl font-semibold">Reception login</h1>
      <p className="mt-1 text-slate-600">Sunrise Clinic (demo)</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input name="email" type="email" required defaultValue="reception@sunriseclinic.demo" className={input} aria-label="Email" />
        <input name="password" type="password" required defaultValue="demo1234" className={input} aria-label="Password" />
        {error && <p className="text-red-700" role="alert">{error}</p>}
        <button className={`${btn} w-full bg-ink text-white hover:bg-slate-700`}>Log in</button>
      </form>
      <p className="my-6 text-center text-sm text-slate-500">or</p>
      <DemoButton className="w-full">One-click demo login</DemoButton>
    </main>
  );
}
