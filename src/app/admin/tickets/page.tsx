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

  if (err) return <div className="clay-card p-6 text-sm font-bold text-red-700">{err}</div>;
  if (!tickets) return <div className="clay-card p-10"><Spinner label="Loading tickets…" /></div>;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3 anim-fade-up">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#34261f]">Support inbox</h1>
          <p className="text-xs font-medium text-[#7b6c61]">Tickets from kiosk operators</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {["all", "open", "answered", "closed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize cursor-pointer transition ${
                filter === f ? "clay-btn-coral" : "clay-pill-badge text-[#4c3e35]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="clay-card overflow-hidden p-2 anim-fade-up" style={{ animationDelay: "60ms" }}>
        {tickets.length === 0 ? (
          <EmptyState icon={<Inbox size={26} />} title="Inbox zero" sub={`No ${filter === "all" ? "" : filter + " "}tickets right now.`} />
        ) : (
          <ul className="divide-y divide-[#ece2d3]">
            {tickets.map((t) => (
              <li key={t.id} className="flex cursor-pointer flex-wrap items-center gap-3 rounded-2xl px-4 py-3.5 transition hover:bg-[#faf2e5]" onClick={() => { setOpenId(t.id); setReply(t.reply ?? ""); }}>
                <div className="clay-icon-3d grid h-10 w-10 shrink-0 place-items-center bg-gradient-to-br from-[#6da594] to-[#4e8575] text-sm font-extrabold text-white">
                  {t.operator?.name?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-[#2f231d]">{t.subject}</p>
                  <p className="truncate text-xs font-medium text-[#7b6c61]">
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
