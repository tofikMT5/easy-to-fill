"use client";

import { useCallback, useEffect, useState } from "react";
import { Inbox, Reply, Check, X } from "lucide-react";
import { api, formatDateTime } from "@/lib/api";
import { Spinner, Badge, Button, Modal, EmptyState, Toast } from "@/components/ui";

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: string;
  reply: string | null;
  replyAt: string | null;
  createdAt: string;
  operator: { id: string; name: string; email: string } | null;
}

export default function AdminTickets() {
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    const q = filter === "all" ? "" : `?status=${filter}`;
    api<{ tickets: Ticket[] }>(`/api/admin/tickets${q}`)
      .then((d) => setTickets(d.tickets))
      .catch((e) => setErr(e.message));
  }, [filter]);
  useEffect(load, [load]);

  const current = tickets?.find((t) => t.id === openId) ?? null;

  async function sendReply() {
    if (!openId) return;
    setBusy(true);
    try {
      await api(`/api/admin/tickets/${openId}`, { method: "POST", body: { op: "reply", reply } });
      setToast("Reply sent");
      setReply("");
      setOpenId(null);
      load();
    } catch (e: any) {
      setToast(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function close(id: string) {
    try {
      await api(`/api/admin/tickets/${id}`, { method: "POST", body: { op: "close" } });
      setToast("Ticket closed");
      setOpenId(null);
      load();
    } catch (e: any) {
      setToast(e.message);
    }
  }

  if (err) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>;
  if (!tickets) return <Spinner label="Loading tickets…" />;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Support inbox</h1>
          <p className="mt-1 text-sm text-[color:var(--color-ink-mute)]">Tickets from kiosk operators</p>
        </div>
        <div className="flex gap-1 rounded-xl bg-[color:var(--color-cream)] p-1">
          {["all", "open", "answered", "closed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize ${filter === f ? "bg-white shadow" : "text-[color:var(--color-ink-mute)]"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        {tickets.length === 0 ? (
          <EmptyState icon={<Inbox size={26} />} title="Inbox zero" sub={`No ${filter === "all" ? "" : filter + " "}tickets right now.`} />
        ) : (
          <ul className="divide-y divide-[#f0ead9]">
            {tickets.map((t) => (
              <li key={t.id} className="flex cursor-pointer flex-wrap items-center gap-3 px-5 py-4 hover:bg-[#fbf7ec]" onClick={() => { setOpenId(t.id); setReply(t.reply ?? ""); }}>
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[color:var(--color-pine-soft)] text-sm font-bold text-[color:var(--color-pine)]">
                  {t.operator?.name?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{t.subject}</p>
                  <p className="truncate text-xs text-[color:var(--color-ink-mute)]">
                    {t.operator?.name ?? "unknown"} · {t.operator?.email} · {formatDateTime(t.createdAt)}
                  </p>
                </div>
                {t.reply && <Badge tone="pine">replied</Badge>}
                <Badge tone={t.status === "open" ? "warn" : t.status === "answered" ? "info" : "gray"}>{t.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={!!current} onClose={() => setOpenId(null)} title={current ? current.subject : ""}>
        {current && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[color:var(--color-line)] bg-white p-4 text-sm">
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[color:var(--color-ink-mute)]">
                {current.operator?.name} · {current.operator?.email} · {formatDateTime(current.createdAt)}
              </p>
              <p className="whitespace-pre-wrap">{current.message}</p>
            </div>
            {current.reply && (
              <div className="rounded-xl border border-[#b9d6c0] bg-[color:var(--color-pine-soft)] p-4 text-sm">
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-[color:var(--color-pine)]">Your reply</p>
                <p className="whitespace-pre-wrap">{current.reply}</p>
              </div>
            )}
            <div>
              <label className="label">Reply (operator sees it in Support)</label>
              <textarea className="input min-h-[90px]" value={reply} onChange={(e) => setReply(e.target.value)} />
            </div>
            <div className="flex justify-between">
              <Button variant="ghost" onClick={() => close(current.id)}>
                <X size={14} /> Close ticket
              </Button>
              <Button onClick={sendReply} disabled={busy || reply.trim().length < 3}>
                <Reply size={14} /> Send reply
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
