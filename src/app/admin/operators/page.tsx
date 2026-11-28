"use client";

import { useCallback, useEffect, useState } from "react";
import { Users, Plus, Eye, KeyRound, Power, X } from "lucide-react";
import { api, timeAgo } from "@/lib/api";
import { Spinner, Badge, Button, Modal, Field, Toast, EmptyState } from "@/components/ui";

interface Operator {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  gst: string | null;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  submissions: number;
  tickets: number;
  openTickets: number;
}

interface Detail {
  operator: Operator;
  submissionsTotal: number;
  topForms: [string, number][];
  submissions: { id: string; formCode: string; customerName: string; source: string; submittedAt: Date; printedAt: Date | null }[];
  tickets: { id: string; subject: string; status: string; createdAt: Date; reply: string | null }[];
}

export default function AdminOperators() {
  const [ops, setOps] = useState<Operator[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [created, setCreated] = useState<{ email: string; password: string } | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [gst, setGst] = useState("");
  const [busy, setBusy] = useState(false);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [resetPass, setResetPass] = useState<string | null>(null);

  const load = useCallback(() => {
    api<{ operators: Operator[] }>("/api/admin/operators").then((d) => setOps(d.operators)).catch((e) => setErr(e.message));
  }, []);
  useEffect(load, [load]);

  async function create() {
    setErr(null);
    setBusy(true);
    try {
      const data = await api<{ email: string; password: string }>("/api/admin/operators", {
        body: { name, email, phone, address, gst },
      });
      setCreated(data);
      setName("");
      setEmail("");
      setPhone("");
      setAddress("");
      setGst("");
      load();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(o: Operator) {
    try {
      await api(`/api/admin/operators/${o.id}`, { method: "PATCH", body: { isActive: !o.isActive } });
      setToast(o.isActive ? "Operator deactivated" : "Operator activated");
      load();
    } catch (e: any) {
      setToast(e.message);
    }
  }

  async function openDetail(id: string) {
    setDetail(null);
    setResetPass(null);
    setDetailId(id);
    try {
      setDetail(await api<Detail>(`/api/admin/operators/${id}`));
    } catch (e: any) {
      setToast(e.message);
    }
  }

  async function resetPassword(id: string) {
    try {
      const data = await api<{ password: string }>(`/api/admin/operators/${id}`, { method: "POST", body: { op: "reset-password" } });
      setResetPass(data.password);
      load();
    } catch (e: any) {
      setToast(e.message);
    }
  }

  if (err) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>;
  if (!ops) return <Spinner label="Loading operators…" />;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Operators</h1>
          <p className="mt-1 text-sm text-[color:var(--color-ink-mute)]">{ops.length} e-Mitra kiosk{kioskPlural(ops.length)}</p>
        </div>
        <Button onClick={() => { setCreateOpen(true); setCreated(null); }}>
          <Plus size={15} /> New operator
        </Button>
      </div>

      <div className="card overflow-hidden">
        {ops.length === 0 ? (
          <EmptyState icon={<Users size={26} />} title="No operators yet" sub="Create your first kiosk operator — they'll get a one-time login password." action={<Button onClick={() => setCreateOpen(true)}><Plus size={14} /> Create operator</Button>} />
        ) : (
          <table className="tbl">
            <thead>
              <tr>
                <th>Kiosk</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Usage</th>
                <th>Last login</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {ops.map((o) => (
                <tr key={o.id}>
                  <td>
                    <p className="hindi font-bold">{o.name}</p>
                    <p className="text-xs text-[color:var(--color-ink-mute)]">{o.email}</p>
                  </td>
                  <td className="text-sm">
                    {o.phone ? <span className="font-mono">{o.phone}</span> : "—"}
                    {o.gst && <p className="font-mono text-[11px] text-[color:var(--color-ink-mute)]">GST {o.gst}</p>}
                  </td>
                  <td>
                    <div className="flex flex-col items-start gap-1">
                      <Badge tone={o.isActive ? "pine" : "err"}>{o.isActive ? "active" : "disabled"}</Badge>
                      {o.mustChangePassword && <Badge tone="warn">temp password</Badge>}
                    </div>
                  </td>
                  <td className="text-sm">
                    {o.submissions} forms
                    {o.openTickets > 0 && <Badge tone="warn">{o.openTickets} ticket{o.openTickets > 1 ? "s" : ""}</Badge>}
                  </td>
                  <td className="text-sm text-[color:var(--color-ink-mute)]">{o.lastLoginAt ? timeAgo(o.lastLoginAt) : "never"}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button className="rounded-md p-1.5 text-[color:var(--color-ink-mute)] hover:bg-[color:var(--color-cream)]" title="View" onClick={() => openDetail(o.id)}>
                        <Eye size={16} />
                      </button>
                      <button className="rounded-md p-1.5 text-[color:var(--color-ink-mute)] hover:bg-[color:var(--color-cream)]" title="Reset password" onClick={() => resetPassword(o.id)}>
                        <KeyRound size={16} />
                      </button>
                      <button
                        className={`rounded-md p-1.5 ${o.isActive ? "text-[color:var(--color-ink-mute)] hover:bg-red-50 hover:text-[color:var(--color-error)]" : "text-[color:var(--color-success)] hover:bg-green-50"}`}
                        title={o.isActive ? "Deactivate" : "Activate"}
                        onClick={() => toggleActive(o)}
                      >
                        <Power size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New e-Mitra operator">
        {created ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[color:var(--color-saffron-soft)] p-4">
              <p className="text-sm font-bold text-[color:var(--color-saffron-deep)]">One-time login password — share it with the operator, then it's gone.</p>
              <p className="mt-3 break-all rounded-lg bg-white p-3 font-mono text-lg font-bold tracking-wider">{created.password}</p>
            </div>
            <div className="rounded-lg bg-[color:var(--color-cream)] p-3 text-sm">
              <p className="font-semibold">Login email: {created.email}</p>
              <p className="mt-1 text-xs text-[color:var(--color-ink-mute)]">They must set a new password on first sign-in. Account locks after 5 failed attempts.</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => navigator.clipboard?.writeText(created.password)}>Copy password</Button>
              <Button onClick={() => setCreateOpen(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Field label="Kiosk / shop name" labelHi="दुकान का नाम" required>
              <input className="input hindi" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sharma e-Mitra Kendra" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Login email" required>
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kiosk@example.in" />
              </Field>
              <Field label="Phone">
                <input className="input font-mono" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="9876543210" />
              </Field>
            </div>
            <Field label="Address">
              <input className="input hindi" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="गाँव / शहर, जिला, राजस्थान" />
            </Field>
            <Field label="GST number (optional)">
              <input className="input font-mono" value={gst} onChange={(e) => setGst(e.target.value.toUpperCase().slice(0, 15))} placeholder="22AAAAA0000A1Z5" />
            </Field>
            {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button onClick={create} disabled={busy || name.trim().length < 2 || !email.includes("@")}>
                {busy ? "Creating…" : "Create operator"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* detail modal */}
      <Modal open={!!detailId} onClose={() => setDetailId(null)} title={detail ? detail.operator.name : "Operator"} wide>
        {detail && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div><dt className="label">Email</dt><dd className="font-semibold">{detail.operator.email}</dd></div>
                <div><dt className="label">Phone</dt><dd className="font-mono">{detail.operator.phone || "—"}</dd></div>
                <div><dt className="label">GST</dt><dd className="font-mono">{detail.operator.gst || "—"}</dd></div>
                <div><dt className="label">Status</dt><dd><Badge tone={detail.operator.isActive ? "pine" : "err"}>{detail.operator.isActive ? "active" : "disabled"}</Badge></dd></div>
                <div className="col-span-2"><dt className="label">Address</dt><dd className="hindi">{detail.operator.address || "—"}</dd></div>
                <div><dt className="label">Total fills</dt><dd className="font-bold">{detail.submissionsTotal}</dd></div>
                <div><dt className="label">Created</dt><dd>{timeAgo(detail.operator.createdAt)}</dd></div>
              </dl>
              <h3 className="label mt-5">Top forms used</h3>
              <ul className="space-y-1.5">
                {detail.topForms.length === 0 && <p className="text-sm text-[color:var(--color-ink-mute)]">None yet.</p>}
                {detail.topForms.map(([code, n]) => (
                  <li key={code} className="flex items-center gap-2 text-sm">
                    <span className="badge badge-saffron font-mono">{code}</span>
                    <span className="flex-1">form {code}</span>
                    <span className="font-mono text-xs font-bold">{n}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex gap-2">
                <Button variant="soft" onClick={() => resetPassword(detail.operator.id)}>
                  <KeyRound size={14} /> Reset password
                </Button>
                {resetPass && (
                  <span className="flex items-center gap-2 rounded-lg bg-[color:var(--color-saffron-soft)] px-3 py-2 font-mono text-sm font-bold text-[color:var(--color-saffron-deep)]">
                    {resetPass} <button onClick={() => navigator.clipboard?.writeText(resetPass)} className="text-xs underline">copy</button>
                  </span>
                )}
              </div>
              <p className="mt-3 text-xs text-[color:var(--color-ink-mute)]">
                You can see usage counts and tickets — never the decrypted form contents.
              </p>
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wide text-[color:var(--color-ink-mute)]">Recent fills (metadata)</h3>
              {detail.submissions.length === 0 ? (
                <p className="text-sm text-[color:var(--color-ink-mute)]">No fills yet.</p>
              ) : (
                <ul className="space-y-2">
                  {detail.submissions.slice(0, 8).map((s) => (
                    <li key={s.id} className="flex items-center gap-2.5 rounded-lg border border-[color:var(--color-line)] bg-white px-3 py-2 text-sm">
                      <span className="badge badge-saffron font-mono">{s.formCode}</span>
                      <span className="min-w-0 flex-1 truncate text-xs text-[color:var(--color-ink-mute)]">{timeAgo(s.submittedAt)} · {s.source}</span>
                      {s.printedAt && <Badge tone="pine">printed</Badge>}
                    </li>
                  ))}
                </ul>
              )}
              <h3 className="text-sm font-bold uppercase tracking-wide text-[color:var(--color-ink-mute)]">Tickets</h3>
              {detail.tickets.length === 0 ? (
                <p className="text-sm text-[color:var(--color-ink-mute)]">None.</p>
              ) : (
                <ul className="space-y-2">
                  {detail.tickets.slice(0, 5).map((t) => (
                    <li key={t.id} className="flex items-center gap-2 text-sm">
                      <Badge tone={t.status === "open" ? "warn" : "gray"}>{t.status}</Badge>
                      <span className="truncate">{t.subject}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}

function kioskPlural(n: number) {
  return n === 1 ? "" : "s";
}
