"use client";

import { useEffect, useState } from "react";
import { LifeBuoy, Send, CheckCircle2 } from "lucide-react";
import { api, formatDateTime } from "@/lib/api";
import { Spinner, Badge, Button, Toast } from "@/components/ui";

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: string;
  reply: string | null;
  replyAt: string | null;
  createdAt: string;
}

export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Ticket[]>("/api/support").then(setTickets).catch((e) => setErr(e.message));
  }, []);

  async function submit() {
    if (subject.trim().length < 3 || message.trim().length < 5) {
      setToast("Add a subject and a few details");
      return;
    }
    setBusy(true);
    try {
      await api("/api/support", { body: { subject: subject.trim(), message: message.trim() } });
      setSubject("");
      setMessage("");
      setToast("Ticket sent to super admin");
      const t = await api<Ticket[]>("/api/support");
      setTickets(t);
    } catch (e: any) {
      setToast(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (err) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>;
  if (!tickets) return <Spinner label="Loading support…" />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Support</h1>
        <p className="hindi mt-1 text-sm text-[color:var(--color-ink-mute)]">समस्या है? सुपर एडमिन को टिकेट भेजें — वे जवाब यहीं देंगे।</p>
      </div>

      <div className="card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
          <LifeBuoy size={15} className="text-[color:var(--color-saffron-deep)]" /> New ticket
        </h2>
        <div className="grid gap-4 sm:grid-cols-[1fr_2fr_auto]">
          <div>
            <label className="label">Subject</label>
            <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Template missing for 9-a" />
          </div>
          <div>
            <label className="label">Message</label>
            <input className="input" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What happened? (no form data please)" />
          </div>
          <div className="flex items-end">
            <Button onClick={submit} disabled={busy}>
              <Send size={14} /> Send
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">{t.subject}</p>
              <div className="flex items-center gap-2">
                <Badge tone={t.status === "open" ? "warn" : t.status === "answered" ? "pine" : "gray"}>{t.status}</Badge>
                <span className="text-xs text-[color:var(--color-ink-mute)]">{formatDateTime(t.createdAt)}</span>
              </div>
            </div>
            <p className="mt-2 text-sm text-[color:var(--color-ink-soft)]">{t.message}</p>
            {t.reply && (
              <div className="mt-3 rounded-xl border border-[#b9d6c0] bg-[color:var(--color-pine-soft)] p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[color:var(--color-pine)]">
                  <CheckCircle2 size={13} /> Super admin reply {t.replyAt ? `· ${formatDateTime(t.replyAt)}` : ""}
                </p>
                <p className="mt-1.5 text-sm">{t.reply}</p>
              </div>
            )}
          </div>
        ))}
        {tickets.length === 0 && <p className="py-8 text-center text-sm text-[color:var(--color-ink-mute)]">No tickets yet.</p>}
      </div>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
