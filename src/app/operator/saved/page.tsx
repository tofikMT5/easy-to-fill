"use client";

import { useCallback, useEffect, useState } from "react";
import { Archive, Printer, MessageCircle, Trash2, Eye, RefreshCw } from "lucide-react";
import { api, formatDateTime, timeAgo } from "@/lib/api";
import type { SubmissionSummary } from "@/lib/types";
import { Spinner, Badge, Button, Modal, EmptyState, Toast } from "@/components/ui";

interface Detail {
  id: string;
  formCode: string;
  title: string;
  titleHi: string;
  source: string;
  customerName: string;
  mobileLast4: string | null;
  values: Record<string, string>;
  submittedAt: string;
  updatedAt: string;
  printedAt: string | null;
}

export default function SavedPage() {
  const [subs, setSubs] = useState<SubmissionSummary[] | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [sharePhone, setSharePhone] = useState("");
  const [shareDays, setShareDays] = useState(2);
  const [shareResult, setShareResult] = useState<{ url: string; waUrl: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<SubmissionSummary[]>("/api/submissions")
      .then(setSubs)
      .catch((e) => setErr(e.message));
  }, []);
  useEffect(load, [load]);

  async function openDetail(id: string) {
    setDetail(null);
    setShareResult(null);
    setSharePhone("");
    try {
      setDetail(await api<Detail>(`/api/submissions/${id}`));
    } catch (e: any) {
      setToast(e.message);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this saved form?")) return;
    try {
      await api(`/api/submissions/${id}`, { method: "DELETE", body: {} });
      setDetail(null);
      setToast("Deleted");
      load();
    } catch (e: any) {
      setToast(e.message);
    }
  }

  async function createLink(id: string) {
    setBusy(true);
    try {
      const data = await api<{ url: string; waUrl: string }>(`/api/submissions/${id}`, {
        method: "POST",
        body: { op: "share", phone: sharePhone, days: shareDays },
      });
      setShareResult(data);
    } catch (e: any) {
      setToast(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (err) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>;
  if (!subs) return <Spinner label="Loading saved forms…" />;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Saved forms</h1>
          <p className="hindi mt-1 text-sm text-[color:var(--color-ink-mute)]">जो फ़ॉर्म्स भरे गए — प्रिंट करें, WhatsApp पर भेजें, या हटाएँ</p>
        </div>
        <Button variant="ghost" onClick={load}>
          <RefreshCw size={14} /> Refresh
        </Button>
      </div>

      <div className="card overflow-hidden">
        {subs.length === 0 ? (
          <EmptyState icon={<Archive size={26} />} title="Nothing saved yet" sub="Filled forms — from the kiosk or from customer WhatsApp links — appear here." />
        ) : (
          <table className="tbl">
            <thead>
              <tr>
                <th>Form</th>
                <th>Customer</th>
                <th>Source</th>
                <th>Saved</th>
                <th>Printed</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id}>
                  <td>
                    <span className="badge badge-saffron font-mono">{s.formCode}</span>
                  </td>
                  <td>
                    <span className="hindi font-semibold">{s.customerName || "—"}</span>
                    {s.mobileLast4 && <span className="ml-2 font-mono text-xs text-[color:var(--color-ink-mute)]">••{s.mobileLast4}</span>}
                  </td>
                  <td>{s.source === "customer" ? <Badge tone="info">WhatsApp</Badge> : <Badge tone="gray">kiosk</Badge>}</td>
                  <td className="text-sm text-[color:var(--color-ink-mute)]">{timeAgo(s.submittedAt)}</td>
                  <td className="text-sm text-[color:var(--color-ink-mute)]">{s.printedAt ? timeAgo(s.printedAt) : "—"}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button className="rounded-md p-1.5 text-[color:var(--color-ink-mute)] hover:bg-[color:var(--color-cream)]" title="View" onClick={() => openDetail(s.id)}>
                        <Eye size={16} />
                      </button>
                      <a href={`/api/submissions/${s.id}/pdf`} target="_blank" rel="noreferrer" className="rounded-md p-1.5 text-[color:var(--color-ink-mute)] hover:bg-[color:var(--color-cream)]" title="Print PDF">
                        <Printer size={16} />
                      </a>
                      <button className="rounded-md p-1.5 text-[color:var(--color-ink-mute)] hover:bg-red-50 hover:text-[color:var(--color-error)]" title="Delete" onClick={() => remove(s.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* detail modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? `${detail.formCode} · ${detail.titleHi}` : ""} wide>
        {detail && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="label">Customer</dt>
                  <dd className="hindi font-semibold">{detail.customerName || "—"}</dd>
                </div>
                <div>
                  <dt className="label">Source</dt>
                  <dd>{detail.source === "customer" ? <Badge tone="info">WhatsApp link</Badge> : <Badge tone="gray">kiosk</Badge>}</dd>
                </div>
                <div>
                  <dt className="label">Saved</dt>
                  <dd>{formatDateTime(detail.submittedAt)}</dd>
                </div>
                <div>
                  <dt className="label">Last printed</dt>
                  <dd>{detail.printedAt ? formatDateTime(detail.printedAt) : "never"}</dd>
                </div>
              </dl>
              <div className="mt-5 space-y-3">
                {Object.entries(detail.values)
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="flex gap-3 text-sm">
                      <dt className="w-36 shrink-0 font-mono text-xs uppercase tracking-wide text-[color:var(--color-ink-mute)]">{k}</dt>
                      <dd className="hindi font-semibold">{String(v)}</dd>
                    </div>
                  ))}
              </div>
              <div className="mt-6 flex gap-2">
                <Button onClick={() => window.open(`/api/submissions/${detail.id}/pdf`, "_blank")}>
                  <Printer size={15} /> Print PDF
                </Button>
                <Button variant="ghost" onClick={() => remove(detail.id)}>
                  <Trash2 size={15} /> Delete
                </Button>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wide text-[color:var(--color-ink-mute)]">WhatsApp one-time link</h3>
              {shareResult ? (
                <div className="rounded-xl bg-[color:var(--color-pine-soft)] p-4">
                  <p className="text-sm font-semibold text-[color:var(--color-pine)]">Link created (one-time).</p>
                  <p className="mt-2 break-all rounded-lg bg-white p-2.5 font-mono text-xs">{shareResult.url}</p>
                  <div className="mt-3 flex gap-2">
                    <a href={shareResult.waUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                      <MessageCircle size={14} /> Open WhatsApp
                    </a>
                    <Button variant="ghost" onClick={() => navigator.clipboard?.writeText(shareResult.url)}>
                      Copy
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="label">Customer phone</label>
                    <input className="input font-mono" placeholder="98765 43210" value={sharePhone} onChange={(e) => setSharePhone(e.target.value.replace(/\D/g, "").slice(0, 10))} />
                  </div>
                  <div>
                    <label className="label">Valid for</label>
                    <select className="input" value={shareDays} onChange={(e) => setShareDays(Number(e.target.value))}>
                      <option value={1}>1 day</option>
                      <option value={2}>2 days</option>
                      <option value={7}>7 days</option>
                      <option value={30}>30 days</option>
                    </select>
                  </div>
                  <Button onClick={() => createLink(detail.id)} disabled={busy || sharePhone.length < 10}>
                    <MessageCircle size={15} /> Create link
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} kind="success" />}
    </div>
  );
}
