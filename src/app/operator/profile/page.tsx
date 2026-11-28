"use client";

import { useEffect, useState } from "react";
import { User, KeyRound, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { Button, Toast } from "@/components/ui";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [current, setCurrent] = useState("");
  const [np1, setNp1] = useState("");
  const [np2, setNp2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/api/auth/me").then(setProfile).catch((e) => setErr(e.message));
  }, []);

  async function changePassword() {
    setErr(null);
    if (np1.length < 8) return setErr("New password must be at least 8 characters");
    if (np1 !== np2) return setErr("Passwords do not match");
    setBusy(true);
    try {
      await api("/api/auth/change-password", { body: { current, next: np1 } });
      setToast("Password updated");
      setCurrent("");
      setNp1("");
      setNp2("");
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="hindi mt-1 text-sm text-[color:var(--color-ink-mute)]">दुकान की जानकारी और पासवर्ड</p>
      </div>

      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>}

      <div className="card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
          <User size={15} className="text-[color:var(--color-saffron-deep)]" /> Kiosk details
        </h2>
        {profile ? (
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="label">Kiosk / shop name</dt>
              <dd className="hindi text-sm font-semibold">{profile.name}</dd>
            </div>
            <div>
              <dt className="label">Login email</dt>
              <dd className="text-sm font-semibold">{profile.email}</dd>
            </div>
            <div>
              <dt className="label">Phone</dt>
              <dd className="font-mono text-sm">{profile.phone || "—"}</dd>
            </div>
            <div>
              <dt className="label">GST</dt>
              <dd className="font-mono text-sm">{profile.gst || "—"}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="label">Address</dt>
              <dd className="hindi text-sm">{profile.address || "—"}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-[color:var(--color-ink-mute)]">Loading…</p>
        )}
        <p className="mt-4 text-xs text-[color:var(--color-ink-mute)]">
          To change these, contact your super admin.
        </p>
      </div>

      <div className="card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
          <KeyRound size={15} className="text-[color:var(--color-saffron-deep)]" /> Change password
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Current password</label>
            <input className="input" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} />
          </div>
          <div>
            <label className="label">New password</label>
            <input className="input" type="password" value={np1} onChange={(e) => setNp1(e.target.value)} />
          </div>
          <div>
            <label className="label">Confirm</label>
            <input className="input" type="password" value={np2} onChange={(e) => setNp2(e.target.value)} />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs text-[color:var(--color-ink-mute)]">
            <ShieldCheck size={13} /> Changing your password signs out your other sessions.
          </p>
          <Button onClick={changePassword} disabled={busy || !current || !np1}>
            {busy ? "Saving…" : "Update password"}
          </Button>
        </div>
      </div>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
