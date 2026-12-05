"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Contact,
  FileSpreadsheet,
  Phone,
  Search,
  RefreshCw,
  Share2,
  UserCheck,
  IndianRupee,
  Copy,
  MessageCircle,
  Users,
  Sparkles,
} from "lucide-react";
import { api, formatDateTime, timeAgo } from "@/lib/api";
import { downloadRowsAsXlsx } from "@/lib/export-excel";
import { Spinner, EmptyState, Toast } from "@/components/ui";

interface SubmittedLead {
  id: string;
  clientName: string;
  clientPhone: string;
  kioskId: string;
  kioskName: string;
  kioskEmail: string;
  formCode: string;
  formTitle: string;
  formTitleHi: string;
  sentToName: string | null;
  sentToPhone: string | null;
  isForwarded: boolean;
  paymentStatus: string;
  paymentAmount: number;
  workStatus: string;
  clientMessage: string;
  submittedAt: string;
}

interface SentRecipient {
  id: string;
  recipientName: string;
  recipientPhone: string;
  kioskId: string;
  kioskName: string;
  formCode: string;
  formTitle: string;
  formTitleHi: string;
  price: number;
  submissionCount: number;
  createdAt: string;
}

interface CrmResponse {
  submittedLeads: SubmittedLead[];
  sentRecipients: SentRecipient[];
  stats: {
    totalSubmissions: number;
    uniquePhones: number;
    forwardedCount: number;
    totalSentWithPhone: number;
    totalFeeCollected: number;
  };
  kiosks: { id: string; name: string }[];
}

export default function AdminCrmPage() {
  const [data, setData] = useState<CrmResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"submitted" | "sent">("submitted");
  const [q, setQ] = useState("");
  const [kioskFilter, setKioskFilter] = useState("all");
  const [toast, setToast] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await api<CrmResponse>("/api/admin/crm");
      setData(res);
    } catch (err: any) {
      setToast(err?.message || "Failed to load CRM data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filteredSubmitted = useMemo(() => {
    if (!data) return [];
    const term = q.trim().toLowerCase();
    return data.submittedLeads.filter((row) => {
      if (kioskFilter !== "all" && row.kioskId !== kioskFilter) return false;
      if (!term) return true;
      return (
        row.clientName.toLowerCase().includes(term) ||
        row.clientPhone.toLowerCase().includes(term) ||
        row.kioskName.toLowerCase().includes(term) ||
        row.formCode.toLowerCase().includes(term) ||
        row.formTitleHi.toLowerCase().includes(term) ||
        (row.sentToName || "").toLowerCase().includes(term) ||
        (row.sentToPhone || "").toLowerCase().includes(term)
      );
    });
  }, [data, q, kioskFilter]);

  const filteredSent = useMemo(() => {
    if (!data) return [];
    const term = q.trim().toLowerCase();
    return data.sentRecipients.filter((row) => {
      if (kioskFilter !== "all" && row.kioskId !== kioskFilter) return false;
      if (!term) return true;
      return (
        row.recipientName.toLowerCase().includes(term) ||
        row.recipientPhone.toLowerCase().includes(term) ||
        row.kioskName.toLowerCase().includes(term) ||
        row.formCode.toLowerCase().includes(term) ||
        row.formTitleHi.toLowerCase().includes(term)
      );
    });
  }, [data, q, kioskFilter]);

  function copyPhone(phone: string) {
    if (!phone) return;
    navigator.clipboard.writeText(phone);
    setToast(`Copied ${phone}`);
  }

  function handleExportExcel() {
    if (!data) return;
    const stamp = new Date().toISOString().slice(0, 10);

    if (tab === "submitted") {
      if (filteredSubmitted.length === 0) {
        setToast("No rows to export");
        return;
      }
      downloadRowsAsXlsx(
        `Rajasthan-eMitra-CRM-Clients-${stamp}.xlsx`,
        "Submitted Client Leads",
        [
          { header: "#", width: 6, numeric: true, value: (_r, i) => i + 1 },
          { header: "Client Name", width: 24, value: (r) => r.clientName },
          { header: "WhatsApp Number", width: 18, value: (r) => r.clientPhone },
          { header: "Kiosk / Operator", width: 24, value: (r) => r.kioskName },
          { header: "Form Code", width: 12, value: (r) => r.formCode },
          { header: "Form Name", width: 32, value: (r) => r.formTitleHi },
          { header: "Forwarded?", width: 14, value: (r) => (r.isForwarded ? "Yes (Forwarded)" : "Direct") },
          { header: "Sent To Name", width: 20, value: (r) => r.sentToName || "" },
          { header: "Sent To Number", width: 18, value: (r) => r.sentToPhone || "" },
          { header: "Fee Paid (INR)", width: 14, numeric: true, value: (r) => r.paymentAmount },
          { header: "Work Status", width: 14, value: (r) => r.workStatus },
          { header: "Client Requirement / Message", width: 36, value: (r) => r.clientMessage },
          { header: "Submitted At", width: 22, value: (r) => formatDateTime(r.submittedAt) },
        ],
        filteredSubmitted
      );
      setToast(`Downloaded ${filteredSubmitted.length} client leads to Excel (.xlsx)`);
    } else {
      if (filteredSent.length === 0) {
        setToast("No rows to export");
        return;
      }
      downloadRowsAsXlsx(
        `Rajasthan-eMitra-Sent-Numbers-${stamp}.xlsx`,
        "Sent Link Numbers",
        [
          { header: "#", width: 6, numeric: true, value: (_r, i) => i + 1 },
          { header: "Recipient Name", width: 24, value: (r) => r.recipientName },
          { header: "WhatsApp Number", width: 18, value: (r) => r.recipientPhone },
          { header: "Kiosk / Operator", width: 24, value: (r) => r.kioskName },
          { header: "Form Code", width: 12, value: (r) => r.formCode },
          { header: "Form Name", width: 32, value: (r) => r.formTitleHi },
          { header: "Form Fee (INR)", width: 14, numeric: true, value: (r) => r.price },
          { header: "Submissions", width: 12, numeric: true, value: (r) => r.submissionCount },
          { header: "Link Created At", width: 22, value: (r) => formatDateTime(r.createdAt) },
        ],
        filteredSent
      );
      setToast(`Downloaded ${filteredSent.length} sent recipient numbers to Excel (.xlsx)`);
    }
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 anim-fade-up">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#2c231d]">
            Client CRM & Lead Directory
          </h1>
          <p className="mt-0.5 text-sm font-medium text-[#7c6e63]">
            Private Super Admin lead database — operators never see client numbers. Export to Excel anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={load}
            className="clay-pill-badge flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#44372f] hover:scale-105 cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={loading || !data}
            className="clay-btn-coral flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
          >
            <FileSpreadsheet size={16} />
            <span>Download Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* 4 3D Pastel Stats */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4 anim-fade-up" style={{ animationDelay: "70ms" }}>
        <div className="clay-stat-peach p-5">
          <div className="clay-icon-3d mb-2.5 grid h-10 w-10 place-items-center bg-gradient-to-br from-[#f6936a] to-[#e26c40] text-white">
            <Users size={18} />
          </div>
          <p className="text-xs font-bold text-[#755346]">Submitted Clients</p>
          <p className="mt-0.5 text-2xl font-extrabold text-[#3d241b]">{data?.stats.totalSubmissions ?? 0}</p>
        </div>

        <div className="clay-stat-sage p-5">
          <div className="clay-icon-3d mb-2.5 grid h-10 w-10 place-items-center bg-gradient-to-br from-[#6da594] to-[#4e8575] text-white">
            <Phone size={18} />
          </div>
          <p className="text-xs font-bold text-[#52655d]">Unique Numbers</p>
          <p className="mt-0.5 text-2xl font-extrabold text-[#2a3832]">{data?.stats.uniquePhones ?? 0}</p>
        </div>

        <div className="clay-stat-butter p-5">
          <div className="clay-icon-3d mb-2.5 grid h-10 w-10 place-items-center bg-gradient-to-br from-[#f2c35a] to-[#d99d26] text-white">
            <Share2 size={18} />
          </div>
          <p className="text-xs font-bold text-[#756137]">Forwarded Referrals</p>
          <p className="mt-0.5 text-2xl font-extrabold text-[#3b2f16]">{data?.stats.forwardedCount ?? 0}</p>
        </div>

        <div className="clay-stat-sky p-5">
          <div className="clay-icon-3d mb-2.5 grid h-10 w-10 place-items-center bg-gradient-to-br from-[#83a9d6] to-[#5a82b4] text-white">
            <IndianRupee size={18} />
          </div>
          <p className="text-xs font-bold text-[#495e78]">Total Fee Collected</p>
          <p className="mt-0.5 text-2xl font-extrabold text-[#223247]">₹{data?.stats.totalFeeCollected ?? 0}</p>
        </div>
      </section>

      {/* Tabs + Search + Kiosk Filter */}
      <div className="clay-card p-4 sm:p-5 space-y-4 anim-fade-up" style={{ animationDelay: "120ms" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTab("submitted")}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                tab === "submitted" ? "clay-btn-coral" : "clay-pill-badge text-[#4c3e35]"
              }`}
            >
              <UserCheck size={15} />
              <span>Submitted Client Numbers ({filteredSubmitted.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setTab("sent")}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                tab === "sent" ? "clay-btn-teal" : "clay-pill-badge text-[#4c3e35]"
              }`}
            >
              <Sparkles size={15} />
              <span>Sent WhatsApp Numbers ({filteredSent.length})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8e83]" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name, number, kiosk…"
                className="clay-input-pill h-9 w-56 pl-9 pr-3 text-xs font-medium outline-none"
              />
            </div>

            <select
              value={kioskFilter}
              onChange={(e) => setKioskFilter(e.target.value)}
              className="clay-input-pill h-9 px-3.5 text-xs font-bold text-[#3f312a] outline-none cursor-pointer"
            >
              <option value="all">All Kiosks ({data?.kiosks.length ?? 0})</option>
              {data?.kiosks.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content Table */}
        {loading ? (
          <div className="py-12">
            <Spinner />
          </div>
        ) : tab === "submitted" ? (
          filteredSubmitted.length === 0 ? (
            <EmptyState
              icon={<Contact size={28} />}
              title="No submitted client leads match your filter"
              sub="When clients fill & submit WhatsApp links from any kiosk, their names and numbers appear here."
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#ece2d3] bg-[#fffdf9]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f7f0e6] text-[11px] font-extrabold uppercase tracking-wide text-[#75665c]">
                  <tr>
                    <th className="px-4 py-3">Client Name</th>
                    <th className="px-4 py-3">WhatsApp Number</th>
                    <th className="px-4 py-3">Source Kiosk</th>
                    <th className="px-4 py-3">Form</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Fee Paid</th>
                    <th className="px-4 py-3">Requirement / Note</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efe5d8]">
                  {filteredSubmitted.map((row) => (
                    <tr key={row.id} className="hover:bg-[#fdf8f0] transition">
                      <td className="px-4 py-3 font-extrabold text-[#2f231d]">
                        {row.clientName}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#1f5c4a]">
                        {row.clientPhone ? `+91 ${row.clientPhone}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-[#5a4a40]">
                        {row.kioskName}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#fde4d5] px-2.5 py-0.5 text-[10px] font-extrabold text-[#9a4d2c] mr-1.5">
                          {row.formCode}
                        </span>
                        <span className="hindi text-xs font-semibold text-[#3f312a]">{row.formTitleHi}</span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {row.isForwarded ? (
                          <span className="inline-flex flex-col rounded-lg bg-[#fef2d6] px-2 py-1 text-[10px] font-bold text-[#8a5d14]">
                            <span>Forwarded</span>
                            {(row.sentToName || row.sentToPhone) && (
                              <span className="font-normal opacity-80">
                                From: {row.sentToName || row.sentToPhone}
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#e4f7eb] px-2.5 py-0.5 text-[10px] font-bold text-[#166534]">
                            Direct
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-extrabold text-[#166534]">
                        ₹{row.paymentAmount}
                      </td>
                      <td className="px-4 py-3 max-w-[220px]">
                        <p className="hindi truncate text-xs text-[#615248]" title={row.clientMessage}>
                          {row.clientMessage || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#75665c]" title={formatDateTime(row.submittedAt)}>
                        {timeAgo(row.submittedAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {row.clientPhone && (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => copyPhone(row.clientPhone)}
                              className="clay-pill-badge p-1.5 text-[#44372f] hover:scale-105 cursor-pointer"
                              title="Copy number"
                            >
                              <Copy size={13} />
                            </button>
                            <a
                              href={`https://wa.me/${row.clientPhone.length === 10 ? "91" + row.clientPhone : row.clientPhone}`}
                              target="_blank"
                              rel="noreferrer"
                              className="clay-btn-teal inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                            >
                              <MessageCircle size={12} />
                              <span>Chat</span>
                            </a>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : filteredSent.length === 0 ? (
          <EmptyState
            icon={<Phone size={28} />}
            title="No sent recipient phone numbers yet"
            sub="Whenever an e-Mitra operator creates a WhatsApp link with a number, it is captured here for Super Admin."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#ece2d3] bg-[#fffdf9]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f7f0e6] text-[11px] font-extrabold uppercase tracking-wide text-[#75665c]">
                <tr>
                  <th className="px-4 py-3">Recipient Name</th>
                  <th className="px-4 py-3">WhatsApp Number</th>
                  <th className="px-4 py-3">Sent By Kiosk</th>
                  <th className="px-4 py-3">Form</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Submissions</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe5d8]">
                {filteredSent.map((row) => (
                  <tr key={row.id} className="hover:bg-[#fdf8f0] transition">
                    <td className="px-4 py-3 font-extrabold text-[#2f231d]">{row.recipientName}</td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#1f5c4a]">
                      {row.recipientPhone ? `+91 ${row.recipientPhone}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-[#5a4a40]">{row.kioskName}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#fde4d5] px-2.5 py-0.5 text-[10px] font-extrabold text-[#9a4d2c] mr-1.5">
                        {row.formCode}
                      </span>
                      <span className="hindi text-xs font-semibold text-[#3f312a]">{row.formTitleHi}</span>
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-[#3f312a]">₹{row.price}</td>
                    <td className="px-4 py-3 text-xs font-bold text-[#2e527d]">{row.submissionCount}</td>
                    <td className="px-4 py-3 text-xs text-[#75665c]" title={formatDateTime(row.createdAt)}>
                      {timeAgo(row.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.recipientPhone && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyPhone(row.recipientPhone)}
                            className="clay-pill-badge p-1.5 text-[#44372f] hover:scale-105 cursor-pointer"
                            title="Copy number"
                          >
                            <Copy size={13} />
                          </button>
                          <a
                            href={`https://wa.me/${row.recipientPhone.length === 10 ? "91" + row.recipientPhone : row.recipientPhone}`}
                            target="_blank"
                            rel="noreferrer"
                            className="clay-btn-teal inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                          >
                            <MessageCircle size={12} />
                            <span>Chat</span>
                          </a>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
