"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Copy, Ban, RefreshCw, Clock } from "lucide-react";
import { api, formatDateTime } from "@/lib/api";
import type { ShareInfo } from "@/lib/types";
import { Spinner, Badge, Button, EmptyState, Toast } from "@/components/ui";

const STATUS_TONE: Record<ShareInfo["status"], "pine" | "info" | "warn" | "gray" | "err"> = {
  active: "pine",
  used: "info",
  expired: "warn",
  revoked: "err",
};

export default function LinksPage() {
  const [shares, setShares] = useState<ShareInfo[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = () => api<ShareInfo[]>("/api/shares").then(setShares).catch((e) => setErr(e.message));
  useEffect(() => {
    load();
  }, []);

  async function revoke(id: string) {
    if (!confirm("Revoke this link? The customer will no longer be able to use it.")) return;
    try {
      await api(`/api/shares/${id}`, { method: "POST", body: { op: "revoke" } });
      setToast("Link revoked");
      load();
    } catch (e: any) {
      setToast(e.message);
    }
  }

  if (err) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>;
  if (!shares) return <Spinner label="Loading links…" />;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">WhatsApp links</h1>
          <p className="hindi mt-1 text-sm text-[color:var(--color-ink-mute)]">वन-टाइम लिंक — एक बार भरने पर खत्म</p>
        </div>
        <Button variant="ghost" onClick={load}>
          <RefreshCw size={14} /> Refresh
        </Button>
      </div>

      <div className="card overflow-hidden">
        {shares.length === 0 ? (
          <EmptyState
            icon={<MessageCircle size={26} />}
            title="No share links yet"
            sub="Open a saved form and choose “WhatsApp link” to create a one-time fill link for a customer."
          />
        ) : (
          <ul className="divide-y divide-[#f0ead9]">
            {shares.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                <span className="badge badge-saffron font-mono">{s.formCode}</span>
                <div className="min-w-0 flex-1">
                  <p className="hindi truncate text-sm font-semibold">{s.formTitleHi}</p>
                  <p className="text-xs text-[color:var(--color-ink-mute)]">
                    {s.customerName || "no name"} · created {formatDateTime(s.createdAt)}
                    {s.status === "active" && ` · expires ${formatDateTime(s.expiresAt)}`}
                    {s.status === "used" && s.usedAt && ` · filled ${formatDateTime(s.usedAt)}`}
                  </p>
                </div>
                <Badge tone={STATUS_TONE[s.status]}>
                  {s.status === "active" && <Clock size={11} />}
                  {s.status}
                </Badge>
                {s.status === "active" && (
                  <button className="rounded-md p-1.5 text-[color:var(--color-ink-mute)] hover:bg-red-50 hover:text-[color:var(--color-error)]" title="Revoke" onClick={() => revoke(s.id)}>
                    <Ban size={16} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
