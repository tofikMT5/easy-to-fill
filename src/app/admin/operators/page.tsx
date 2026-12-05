"use client";

import { useCallback, useEffect, useState } from "react";
import { Users, Plus, Eye, EyeOff, KeyRound, Power, Copy, RefreshCw, Lock } from "lucide-react";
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
  hasSavedPassword?: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  submissions: number;
  tickets: number;
  openTickets: number;
}

interface Detail {
  operator: Operator & { savedPassword?: string | null };
  submissionsTotal: number;
  topForms: [string, number][];
  submissions: { id: string; formCode: string; customerName: string; source: string; submittedAt: Date; printedAt: Date | null }[];
  tickets: { id: string; subject: string; status: string; createdAt: Date; reply: string | null }[];
}

interface CredModalState {
  id: string;
  name: string;
  email: string;
  savedPassword: string | null;
  mustChangePassword: boolean;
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
  const [customInitPass, setCustomInitPass] = useState("");
  const [busy, setBusy] = useState(false);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);

  // Dedicated Key Modal (View / Copy / Set / Reset Operator Password)
  const [credModal, setCredModal] = useState<CredModalState | null>(null);
  const [showPass, setShowPass] = useState(true);
  const [newCustomPass, setNewCustomPass] = useState("");
  const [credBusy, setCredBusy] = useState(false);

  const load = useCallback(() => {
    api<{ operators: Operator[] }>("/api/admin/operators").then((d) => setOps(d.operators)).catch((e) => setErr(e.message));
  }, []);
  useEffect(load, [load]);

  async function create() {
    setErr(null);
    setBusy(true);
    try {
      const data = await api<{ email: string; password: string }>("/api/admin/operators", {
        body: { name, email, phone, address, gst, password: customInitPass.trim() || undefined },
      });
      setCreated(data);
      setName("");
      setEmail("");
      setPhone("");
      setAddress("");
      setGst("");
      setCustomInitPass("");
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
    setDetailId(id);
    try {
      setDetail(await api<Detail>(`/api/admin/operators/${id}`));
    } catch (e: any) {
      setToast(e.message);
    }
  }

  async function openKeyModal(o: Operator) {
    setShowPass(true);
    setNewCustomPass("");
    try {
      const creds = await api<CredModalState>(`/api/admin/operators/${o.id}`, {
        method: "POST",
        body: { op: "get-credentials" },
      });
      setCredModal(creds);
    } catch (e: any) {
      setToast(e.message ?? "Could not load credentials");
    }
  }

  async function generateNewPassword() {
    if (!credModal) return;
    setCredBusy(true);
    try {
      const res = await api<{ password: string }>(`/api/admin/operators/${credModal.id}`, {
        method: "POST",
        body: { op: "reset-password" },
      });
      setCredModal({ ...credModal, savedPassword: res.password, mustChangePassword: true });
      setShowPass(true);
      setToast("New password generated & saved!");
      load();
    } catch (e: any) {
      setToast(e.message);
    } finally {
      setCredBusy(false);
    }
  }

  async function setCustomPassword() {
    if (!credModal) return;
    if (newCustomPass.trim().length < 6) {
      setToast("Password must be at least 6 characters");
      return;
    }
    setCredBusy(true);
    try {
      const res = await api<{ password: string }>(`/api/admin/operators/${credModal.id}`, {
        method: "POST",
        body: { op: "set-password", password: newCustomPass.trim() },
      });
      setCredModal({ ...credModal, savedPassword: res.password, mustChangePassword: false });
      setNewCustomPass("");
      setShowPass(true);
      setToast("Custom password saved!");
      load();
    } catch (e: any) {
      setToast(e.message);
    } finally {
      setCredBusy(false);
    }
  }

  if (err) return <div className="clay-card p-6 text-sm font-bold text-red-700">{err}</div>;
  if (!ops) {
    return (
      <div className="clay-card p-10">
        <Spinner label="Loading operators…" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      {/* 3D Clay Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 anim-fade-up">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#34261f]">Operators</h1>
          <p className="text-xs font-medium text-[#7b6c61]">
            {ops.length} e-Mitra kiosk{kioskPlural(ops.length)} · Click the <KeyRound size={12} className="inline text-[#e26c40]" /> Key icon to view or update an operator&apos;s password
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreateOpen(true);
            setCreated(null);
          }}
          className="clay-btn-coral flex items-center gap-2 px-5 py-2.5 text-sm cursor-pointer"
        >
          <Plus size={16} />
          <span>New operator</span>
        </button>
      </div>

      {/* 3D Clay Operators Table Card */}
      <div className="clay-card overflow-hidden p-2 sm:p-3 anim-fade-up" style={{ animationDelay: "60ms" }}>
        {ops.length === 0 ? (
          <EmptyState
            icon={<Users size={26} />}
            title="No operators yet"
            sub="Create your first kiosk operator — they'll get a login password."
            action={
              <button type="button" onClick={() => setCreateOpen(true)} className="clay-btn-coral px-5 py-2 text-xs">
                + Create operator
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr className="!bg-transparent">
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
                  <tr key={o.id} className="hover:!bg-[#faf2e5]">
                    <td>
                      <p className="hindi font-extrabold text-[#2f231d]">{o.name}</p>
                      <p className="text-xs font-medium text-[#7b6c61]">{o.email}</p>
                    </td>
                    <td className="text-sm">
                      {o.phone ? <span className="font-mono font-semibold">{o.phone}</span> : "—"}
                      {o.gst && <p className="font-mono text-[11px] text-[#7b6c61]">GST {o.gst}</p>}
                    </td>
                    <td>
                      <div className="flex flex-col items-start gap-1">
                        <Badge tone={o.isActive ? "pine" : "err"}>{o.isActive ? "active" : "disabled"}</Badge>
                        {o.mustChangePassword && <Badge tone="warn">temp password</Badge>}
                      </div>
                    </td>
                    <td className="text-sm font-semibold">
                      {o.submissions} forms
                      {o.openTickets > 0 && <Badge tone="warn">{o.openTickets} ticket{o.openTickets > 1 ? "s" : ""}</Badge>}
                    </td>
                    <td className="text-sm text-[#7b6c61]">{o.lastLoginAt ? timeAgo(o.lastLoginAt) : "never"}</td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <button
                          className="clay-pill-badge grid h-8 w-8 place-items-center text-[#4c3e35] hover:scale-105 cursor-pointer"
                          title="View Details"
                          onClick={() => openDetail(o.id)}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          className="clay-pill-badge grid h-8 w-8 place-items-center text-[#c55a30] hover:scale-105 cursor-pointer"
                          title="View / Manage Password Key"
                          onClick={() => openKeyModal(o)}
                        >
                          <KeyRound size={15} />
                        </button>
                        <button
                          className={`clay-pill-badge grid h-8 w-8 place-items-center hover:scale-105 cursor-pointer ${
                            o.isActive ? "text-rose-600" : "text-emerald-600"
                          }`}
                          title={o.isActive ? "Deactivate" : "Activate"}
                          onClick={() => toggleActive(o)}
                        >
                          <Power size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Key Modal: View Saved Password, Copy, Set Custom or Reset */}
      {credModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-[#2c211b]/45 backdrop-blur-[3px]" onClick={() => setCredModal(null)} />
          <div className="clay-card anim-pop-3d relative z-10 w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="clay-icon-3d grid h-11 w-11 place-items-center bg-gradient-to-br from-[#f6936a] to-[#e26c40] text-white">
                  <KeyRound size={20} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#2f231d]">Operator Credentials</h3>
                  <p className="text-xs font-semibold text-[#75665c]">{credModal.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCredModal(null)}
                className="clay-pill-badge px-3 py-1 text-xs font-bold text-[#5b4d44] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-4">
              {/* Login Email */}
              <div className="clay-stat-sage p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#4d6158]">Login Email</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="font-mono text-sm font-bold text-[#243831]">{credModal.email}</p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(credModal.email);
                      setToast("Email copied!");
                    }}
                    className="clay-pill-badge flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#2f5e4d] cursor-pointer"
                  >
                    <Copy size={11} /> Copy
                  </button>
                </div>
              </div>

              {/* Saved Password Viewer */}
              <div className="clay-stat-peach p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#7f4b38]">Saved Password</p>
                  {credModal.savedPassword && (
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="flex items-center gap-1 text-xs font-bold text-[#8c4729] cursor-pointer"
                    >
                      {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{showPass ? "Hide" : "Show"}</span>
                    </button>
                  )}
                </div>

                {credModal.savedPassword ? (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl bg-white/85 px-3.5 py-2.5 shadow-inner">
                    <span className="font-mono text-base font-extrabold tracking-wide text-[#2f231d]">
                      {showPass ? credModal.savedPassword : "••••••••••••"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(credModal.savedPassword!);
                        setToast("Password copied!");
                      }}
                      className="clay-btn-coral flex items-center gap-1 px-3 py-1 text-xs cursor-pointer"
                    >
                      <Copy size={12} /> Copy
                    </button>
                  </div>
                ) : (
                  <p className="mt-2 rounded-xl bg-white/65 p-3 text-xs font-semibold text-[#755346]">
                    No plaintext password stored yet for this older account (it saves automatically on next operator login or when you set/reset a password below).
                  </p>
                )}
              </div>

              {/* Set Custom Password or Auto-Generate */}
              <div className="border-t border-[#ece2d3] pt-3 space-y-2.5">
                <p className="text-xs font-bold text-[#52433a]">Update / Reset Password</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCustomPass}
                    onChange={(e) => setNewCustomPass(e.target.value)}
                    placeholder="Enter new password (min 6 chars)"
                    className="input !rounded-2xl !bg-[#fffdf9] text-sm"
                  />
                  <button
                    type="button"
                    disabled={credBusy}
                    onClick={setCustomPassword}
                    className="clay-btn-teal shrink-0 px-4 py-2 text-xs cursor-pointer"
                  >
                    Save
                  </button>
                </div>
                <button
                  type="button"
                  disabled={credBusy}
                  onClick={generateNewPassword}
                  className="clay-pill-badge flex w-full items-center justify-center gap-1.5 py-2 text-xs font-bold text-[#c55a30] cursor-pointer"
                >
                  <RefreshCw size={13} />
                  <span>Generate Random Password & Revoke Old Sessions</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Operator Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New e-Mitra operator">
        {created ? (
          <div className="space-y-4">
            <div className="clay-stat-peach p-4">
              <p className="text-sm font-bold text-[#8c4729]">Operator credentials created (also saved under the Key icon):</p>
              <p className="mt-3 break-all rounded-xl bg-white p-3 font-mono text-lg font-bold tracking-wider text-[#2f231d]">
                {created.password}
              </p>
            </div>
            <div className="rounded-xl bg-[#faf3e8] p-3 text-sm">
              <p className="font-semibold">Login email: {created.email}</p>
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
            <Field label="Initial password (optional — leave blank to auto-generate)">
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a7a6e]" />
                <input className="input !pl-8 font-mono" value={customInitPass} onChange={(e) => setCustomInitPass(e.target.value)} placeholder="Auto-generate if empty" />
              </div>
            </Field>
            <Field label="Address">
              <input className="input hindi" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="गाँव / शहर, जिला, राजस्थान" />
            </Field>
            <Field label="GST number (optional)">
              <input className="input font-mono" value={gst} onChange={(e) => setGst(e.target.value.toUpperCase().slice(0, 15))} placeholder="22AAAAA0000A1Z5" />
            </Field>
            {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button onClick={create} disabled={busy || name.trim().length < 2 || !email.includes("@")}>
                {busy ? "Creating…" : "Create operator"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Operator Detail Modal */}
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
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => {
                    const op = ops.find((x) => x.id === detail.operator.id);
                    if (op) {
                      setDetailId(null);
                      openKeyModal(op);
                    }
                  }}
                  className="clay-btn-coral flex items-center gap-2 px-4 py-2 text-xs cursor-pointer"
                >
                  <KeyRound size={14} /> View / Manage Password
                </button>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wide text-[#7b6c61]">Recent fills (metadata)</h3>
              {detail.submissions.length === 0 ? (
                <p className="text-sm text-[#7b6c61]">No fills yet.</p>
              ) : (
                <ul className="space-y-2">
                  {detail.submissions.slice(0, 8).map((s) => (
                    <li key={s.id} className="flex items-center gap-2.5 rounded-xl border border-[#ece2d3] bg-white px-3 py-2 text-sm">
                      <span className="badge badge-saffron font-mono">{s.formCode}</span>
                      <span className="min-w-0 flex-1 truncate text-xs text-[#7b6c61]">{timeAgo(s.submittedAt)} · {s.source}</span>
                      {s.printedAt && <Badge tone="pine">printed</Badge>}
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
