"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Landmark, ShieldCheck, FileText, Printer } from "lucide-react";
import { api, ApiError } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [step, setStep] = useState<"login" | "change">("login");
  const [current, setCurrent] = useState("");
  const [np1, setNp1] = useState("");
  const [np2, setNp2] = useState("");
  const [chgErr, setChgErr] = useState<string | null>(null);

  async function doLogin() {
    setError(null);
    setBusy(true);
    try {
      const data = await api("/api/auth/login", { body: { email, password } });
      if (data.mustChangePassword) {
        setStep("change");
        setCurrent(password);
        return;
      }
      router.push(data.role === "admin" ? "/admin" : "/operator");
    } catch (e: any) {
      if (e instanceof ApiError) setError(e.message);
      else setError("Login failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function doChange() {
    setChgErr(null);
    if (np1.length < 8) return setChgErr("New password must be at least 8 characters");
    if (np1 !== np2) return setChgErr("Passwords do not match");
    setBusy(true);
    try {
      await api("/api/auth/change-password", { body: { current, next: np1 } });
      router.push(step === "change" ? "/" : "/");
    } catch (e: any) {
      setChgErr(e instanceof ApiError ? e.message : "Could not change password");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[440px_1fr]">
      {/* brand panel */}
      <div className="card-pine relative hidden flex-col justify-between p-10 lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-[color:var(--color-saffron)]">
            <Landmark size={22} color="#fff" />
          </div>
          <div>
            <p className="text-lg font-bold leading-tight">Rajasthan eMitra</p>
            <p className="hindi text-sm text-[#cdbb95]">ई-मित्र फ़ॉर्म सहायक</p>
          </div>
        </div>
        <div className="space-y-6">
          <h1 className="font-display text-3xl leading-snug">
            हर सरकारी फ़ॉर्म,<br />
            <span className="text-[#f0b368]">एक ही स्क्रीन पर।</span>
          </h1>
          <ul className="space-y-4 text-sm text-[#d5ddcf]">
            <li className="flex items-start gap-3">
              <FileText size={18} className="mt-0.5 shrink-0 text-[#f0b368]" />
              <span><b className="text-white">Form library</b> — 36 government forms in 12 categories, fillable on the original template.</span>
            </li>
            <li className="flex items-start gap-3">
              <Printer size={18} className="mt-0.5 shrink-0 text-[#f0b368]" />
              <span><b className="text-white">Pixel-true prints</b> — Hindi shaped correctly (conjuncts, matras, reph) on the department PDF.</span>
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#f0b368]" />
              <span><b className="text-white">WhatsApp links</b> — one-time links let customers fill from home; forms land in your saved list.</span>
            </li>
          </ul>
        </div>
        <p className="text-xs text-[#98a591]">Rajasthan · e-Mitra kiosk network · Data stays with the kiosk</p>
      </div>

      {/* form */}
      <div className="bg-paper flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[color:var(--color-saffron)]">
              <Landmark size={20} color="#fff" />
            </div>
            <div>
              <p className="font-bold leading-tight">Rajasthan eMitra</p>
              <p className="hindi text-xs text-[color:var(--color-ink-mute)]">ई-मित्र फ़ॉर्म सहायक</p>
            </div>
          </div>

          <div className="card p-7">
            {step === "login" ? (
              <>
                <h2 className="text-xl font-bold">Sign in</h2>
                <p className="mt-1 text-sm text-[color:var(--color-ink-mute)]">Operator aur super admin login</p>
                <form
                  className="mt-6 space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    doLogin();
                  }}
                >
                  <div>
                    <label className="label">Email</label>
                    <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@kiosk.in" required autoComplete="email" />
                  </div>
                  <div>
                    <label className="label">Password</label>
                    <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required autoComplete="current-password" />
                  </div>
                  {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{error}</p>}
                  <button className="btn btn-primary w-full" disabled={busy} type="submit">
                    {busy ? "Signing in…" : "Sign in"}
                  </button>
                </form>
                <div className="mt-5 space-y-2 rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-cream)] p-3 text-xs">
                  <p className="font-bold uppercase tracking-wide text-[color:var(--color-ink-soft)]">Demo Login Credentials</p>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2">
                    <div className="min-w-0">
                      <p className="font-bold text-[color:var(--color-pine)]">Super Admin</p>
                      <p className="truncate font-mono text-[11px] text-[color:var(--color-ink-soft)]">admin@easytofill.in · admin12345</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setEmail("admin@easytofill.in"); setPassword("admin12345"); setError(null); }}
                      className="btn btn-soft !px-2.5 !py-1 text-xs"
                    >
                      Fill
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2">
                    <div className="min-w-0">
                      <p className="font-bold text-[color:var(--color-saffron-deep)]">e-Mitra Operator</p>
                      <p className="truncate font-mono text-[11px] text-[color:var(--color-ink-soft)]">sharma@kiosk.in · kiosk12345</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setEmail("sharma@kiosk.in"); setPassword("kiosk12345"); setError(null); }}
                      className="btn btn-soft !px-2.5 !py-1 text-xs"
                    >
                      Fill
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold">Set a new password</h2>
                <p className="mt-1 text-sm text-[color:var(--color-ink-mute)]">
                  You signed in with a one-time password. Pick a permanent one (min. 8 characters).
                </p>
                <form
                  className="mt-6 space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    doChange();
                  }}
                >
                  <div>
                    <label className="label">One-time password</label>
                    <input className="input" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">New password</label>
                    <input className="input" type="password" value={np1} onChange={(e) => setNp1(e.target.value)} required autoComplete="new-password" />
                  </div>
                  <div>
                    <label className="label">Confirm new password</label>
                    <input className="input" type="password" value={np2} onChange={(e) => setNp2(e.target.value)} required autoComplete="new-password" />
                  </div>
                  {chgErr && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{chgErr}</p>}
                  <button className="btn btn-primary w-full" disabled={busy} type="submit">
                    {busy ? "Saving…" : "Save new password"}
                  </button>
                </form>
              </>
            )}
          </div>
          <p className="mt-4 text-center text-xs text-[color:var(--color-ink-mute)]">
            bcrypt cost 12 · 12-hour sessions · lock after 5 failed attempts
          </p>
        </div>
      </div>
    </div>
  );
}
