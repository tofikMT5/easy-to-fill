"use client";

import { useEffect, useState } from "react";
import {
  MessageCircle,
  Copy,
  Ban,
  RefreshCw,
  Clock,
  Send,
  IndianRupee,
  User,
  Phone,
  FileText,
  CheckCircle2,
  Printer,
  Edit3,
  ExternalLink,
  Share2,
  Save,
  X,
  Keyboard,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { api, formatDateTime, timeAgo } from "@/lib/api";
import type { ShareInfo, ClientOrderInfo, FormSummary, Placement } from "@/lib/types";
import { Spinner, EmptyState, Toast } from "@/components/ui";
import PdfPreview from "@/components/PdfPreview";

interface HubResponse {
  sentLinks: ShareInfo[];
  clientOrders: ClientOrderInfo[];
}

interface OrderWorkbenchData {
  id: string;
  formCode: string;
  title: string;
  titleHi: string;
  customerName: string;
  clientPhone: string | null;
  clientMessage: string | null;
  workStatus: "pending" | "in_progress" | "completed";
  paymentStatus: string;
  paymentAmount: number;
  paymentRef: string | null;
  pdfUrl: string;
  placements: Placement[];
  values: Record<string, string>;
}

export default function LinksPage() {
  const [hub, setHub] = useState<HubResponse | null>(null);
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [tab, setTab] = useState<"orders" | "sent">("orders");
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; kind: "success" | "error" } | null>(null);

  // Create link form states
  const [formCode, setFormCode] = useState("1-a");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [price, setPrice] = useState("50");
  const [note, setNote] = useState("");
  const [creating, setCreating] = useState(false);
  const [newlyCreated, setNewlyCreated] = useState<{
    url: string;
    whatsappUrl: string;
    formTitleHi: string;
    price: number;
  } | null>(null);

  // Workbench modal states for reviewing/editing/printing a submitted client form
  const [workbench, setWorkbench] = useState<OrderWorkbenchData | null>(null);
  const [wbValues, setWbValues] = useState<Record<string, string>>({});
  const [wbLang, setWbLang] = useState<"hi" | "en">("hi");
  const [wbWidth, setWbWidth] = useState(720);
  const [wbSaving, setWbSaving] = useState(false);
  const [printingOrder, setPrintingOrder] = useState(false);

  const load = async () => {
    try {
      const [hubData, formsData] = await Promise.all([
        api<HubResponse>("/api/shares?view=hub"),
        api<{ forms: FormSummary[] }>("/api/forms"),
      ]);
      setHub(hubData);
      setForms(formsData.forms);
      if (formsData.forms.length > 0 && !formsData.forms.some((f) => f.code === formCode)) {
        setFormCode(formsData.forms[0].code);
      }
    } catch (e: any) {
      setErr(e.message ?? "Failed to load links");
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "g") {
        e.preventDefault();
        setWbLang((l) => (l === "hi" ? "en" : "hi"));
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  async function createLink(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api<{
        id: string;
        token: string;
        url: string;
        whatsappUrl: string;
        price: number;
        formTitleHi: string;
      }>("/api/shares", {
        body: {
          formCode,
          customerPhone,
          customerName,
          price: Number(price) || 0,
          note,
        },
      });
      setNewlyCreated({
        url: res.url,
        whatsappUrl: res.whatsappUrl,
        formTitleHi: res.formTitleHi,
        price: res.price,
      });
      setCustomerPhone("");
      setCustomerName("");
      setNote("");
      setToast({ msg: "Unique WhatsApp Link बन गया है!", kind: "success" });
      load();
    } catch (e: any) {
      setToast({ msg: e.message ?? "Could not create link", kind: "error" });
    } finally {
      setCreating(false);
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setToast({ msg: "लिंक कॉपी हो गया!", kind: "success" });
    } catch {
      setToast({ msg: "Copy failed", kind: "error" });
    }
  }

  async function toggleLinkStatus(s: ShareInfo) {
    const op = s.status === "revoked" ? "reactivate" : "revoke";
    if (op === "revoke" && !confirm("क्या आप यह लिंक बंद करना चाहते हैं? इसके बाद कोई नया ग्राहक इससे फॉर्म नहीं भर पाएगा।")) {
      return;
    }
    try {
      await api(`/api/shares/${s.id}`, { method: "POST", body: { op } });
      setToast({ msg: op === "revoke" ? "Link closed" : "Link reactivated", kind: "success" });
      load();
    } catch (e: any) {
      setToast({ msg: e.message, kind: "error" });
    }
  }

  async function updateOrderStatus(orderId: string, workStatus: "pending" | "in_progress" | "completed") {
    try {
      await api(`/api/submissions/${orderId}`, {
        method: "PATCH",
        body: { workStatus },
      });
      setToast({ msg: `Status updated to ${workStatus}`, kind: "success" });
      load();
    } catch (e: any) {
      setToast({ msg: e.message ?? "Update failed", kind: "error" });
    }
  }

  async function openWorkbench(orderId: string) {
    try {
      const detail = await api<OrderWorkbenchData>(`/api/submissions/${orderId}`);
      setWorkbench(detail);
      setWbValues(detail.values || {});
    } catch (e: any) {
      setToast({ msg: e.message ?? "Failed to open order", kind: "error" });
    }
  }

  async function saveWorkbenchEdits(markCompleted = false) {
    if (!workbench) return;
    setWbSaving(true);
    try {
      await api(`/api/submissions/${workbench.id}`, {
        method: "PATCH",
        body: {
          values: wbValues,
          ...(markCompleted ? { workStatus: "completed" } : {}),
        },
      });
      setToast({
        msg: markCompleted ? "बदलाव सेव किए गए व कार्य Completed मार्क हुआ!" : "बदलाव सुरक्षित कर लिए गए!",
        kind: "success",
      });
      if (markCompleted) {
        setWorkbench({ ...workbench, workStatus: "completed" });
      }
      load();
    } catch (e: any) {
      setToast({ msg: e.message ?? "Save failed", kind: "error" });
    } finally {
      setWbSaving(false);
    }
  }

  function printWorkbenchForm() {
    setPrintingOrder(true);
    setTimeout(() => {
      window.print();
      setPrintingOrder(false);
    }, 100);
  }

  if (err) {
    return (
      <div className="clay-card p-6 text-sm font-bold text-red-700">
        {err}
      </div>
    );
  }
  if (!hub) {
    return (
      <div className="clay-card p-10">
        <Spinner label="Loading WhatsApp Links & Orders…" />
      </div>
    );
  }

  const { sentLinks, clientOrders } = hub;
  const pendingOrdersCount = clientOrders.filter((o) => o.workStatus !== "completed").length;

  return (
    <>
      {/* Interactive Page UI — hidden during native PDF print */}
      <div className="no-print mx-auto max-w-6xl space-y-6 pb-10">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 anim-fade-up">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#34261f]">
              WhatsApp Links & Client Forms
            </h1>
            <p className="hindi text-xs font-medium text-[#7b6c61]">
              व्हाट्सऐप पर फ़ॉर्म लिंक भेजें, क्लाइंट के भरे हुए दस्तावेज़, बदलाव संदेश और पेमेंट यहाँ देखें
            </p>
          </div>
          <button
            type="button"
            onClick={load}
            className="clay-pill-badge flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#4b3c33] hover:scale-105 cursor-pointer"
          >
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Create & Send New WhatsApp Form Link Card (Peach 3D Clay) */}
        <section className="clay-hero-peach p-5 sm:p-6 anim-fade-up" style={{ animationDelay: "50ms" }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="clay-icon-3d grid h-11 w-11 place-items-center bg-gradient-to-br from-[#6da594] to-[#4a8070] text-white">
              <MessageCircle size={22} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#3b251b]">
                Create & Send Unique Form Link on WhatsApp
              </h2>
              <p className="hindi text-xs font-medium text-[#6f4b3b]">
                फ़ॉर्म चुनें, ग्राहक का व्हाट्सऐप नंबर व शुल्क (Price ₹) डालें — आगे शेयर करने पर भी सभी डिटेल यहीं मिलेंगी
              </p>
            </div>
          </div>

          <form onSubmit={createLink} className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#5c3d2e]">Select Form / फ़ॉर्म चुनें *</label>
              <select
                value={formCode}
                onChange={(e) => setFormCode(e.target.value)}
                className="input !rounded-2xl !border-white/80 !bg-[#fffdf9]/95 !py-2.5 text-sm font-semibold"
              >
                {forms.map((f) => (
                  <option key={f.code} value={f.code}>
                    {f.titleHi} ({f.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#5c3d2e]">WhatsApp Number / मोबाइल नं.</label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="उदा. 9829012345"
                className="input !rounded-2xl !border-white/80 !bg-[#fffdf9]/95 !py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#5c3d2e]">Recipient Name (Optional)</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="ग्राहक का नाम"
                className="input !rounded-2xl !border-white/80 !bg-[#fffdf9]/95 !py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#5c3d2e]">Form Fee / कीमत (₹)</label>
              <div className="relative">
                <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#755444]" />
                <input
                  type="number"
                  min={0}
                  max={50000}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="input !rounded-2xl !border-white/80 !bg-[#fffdf9]/95 !py-2.5 !pl-8 text-sm font-bold"
                />
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="वैकल्पिक संदेश / नोट (जैसे: कृपया आधार नंबर और पूरा पता सही भरें)"
                className="input !rounded-2xl !border-white/80 !bg-[#fffdf9]/95 !py-2.5 text-sm"
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={creating}
                className="clay-btn-coral flex h-full w-full items-center justify-center gap-2 px-5 py-2.5 text-sm cursor-pointer disabled:opacity-60"
              >
                <Sparkles size={15} />
                <span>{creating ? "Creating…" : "Generate Link"}</span>
              </button>
            </div>
          </form>

          {/* Newly Generated Link Quick Share Banner */}
          {newlyCreated && (
            <div className="mt-4 rounded-2xl border border-white/90 bg-[#fffdf9]/90 p-4 shadow-sm anim-pop-3d">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-[#366a58]">
                    ✓ Unique Link Ready ({newlyCreated.formTitleHi} · ₹{newlyCreated.price})
                  </p>
                  <p className="mt-1 truncate font-mono text-xs text-[#5b4d44]">{newlyCreated.url}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyUrl(newlyCreated.url)}
                    className="clay-pill-badge flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#44372f] hover:scale-105 cursor-pointer"
                  >
                    <Copy size={13} />
                    <span>Copy Link</span>
                  </button>
                  <a
                    href={newlyCreated.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="clay-btn-teal flex items-center gap-1.5 px-4 py-2 text-xs"
                  >
                    <Send size={13} />
                    <span>Send on WhatsApp</span>
                  </a>
                  <a
                    href={newlyCreated.url}
                    target="_blank"
                    rel="noreferrer"
                    className="clay-pill-badge flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#4e8575]"
                  >
                    <ExternalLink size={13} />
                    <span>Test Link</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Two Section Tabs: Received Client Forms vs Sent Links */}
        <div className="flex flex-wrap items-center justify-between gap-3 anim-fade-up" style={{ animationDelay: "100ms" }}>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTab("orders")}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold transition cursor-pointer ${
                tab === "orders" ? "clay-btn-coral" : "clay-pill-badge text-[#4c3e35]"
              }`}
            >
              <FileText size={16} />
              <span>Submitted Client Forms ({clientOrders.length})</span>
              {pendingOrdersCount > 0 && (
                <span className="rounded-full bg-white/25 px-2 py-0.5 text-[11px] font-black">
                  {pendingOrdersCount} pending
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setTab("sent")}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold transition cursor-pointer ${
                tab === "sent" ? "clay-btn-teal" : "clay-pill-badge text-[#4c3e35]"
              }`}
            >
              <Share2 size={16} />
              <span>Sent Links History ({sentLinks.length})</span>
            </button>
          </div>
        </div>

        {/* TAB 1: Received / Submitted Client Forms */}
        {tab === "orders" && (
          <section className="space-y-4 anim-fade-up" style={{ animationDelay: "140ms" }}>
            {clientOrders.length === 0 ? (
              <div className="clay-card p-6">
                <EmptyState
                  icon={<FileText size={28} />}
                  title="अभी तक किसी ग्राहक ने लिंक से फ़ॉर्म सबमिट नहीं किया है"
                  sub="ऊपर फ़ॉर्म चुनकर WhatsApp लिंक बनाएं और ग्राहक को भेजें — पेमेंट व सबमिट होते ही सारा विवरण यहाँ दिखेगा।"
                />
              </div>
            ) : (
              <div className="grid gap-4">
                {clientOrders.map((order) => (
                  <div key={order.id} className="clay-card clay-card-hover p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      {/* Left: Client Identity & Form Details */}
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#eaf1ec] px-3 py-0.5 text-[11px] font-extrabold text-[#2e5f4e]">
                            {order.formCode} · {order.formTitleHi}
                          </span>

                          <span className="inline-flex items-center gap-1 rounded-full bg-[#e4f7eb] px-3 py-0.5 text-[11px] font-extrabold text-[#166534]">
                            <IndianRupee size={11} />
                            Paid ₹{order.paymentAmount} ✓
                          </span>

                          {order.isForwarded && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#fef2d6] px-3 py-0.5 text-[11px] font-extrabold text-[#8a5d14]">
                              <Share2 size={11} />
                              Forwarded Link (Sent to {order.sentToName || order.sentToPhone || "Client"} → Filled by {order.clientName})
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4 pt-1">
                          <div className="flex items-center gap-2">
                            <div className="clay-icon-3d grid h-9 w-9 place-items-center bg-gradient-to-br from-[#f6936a] to-[#e26c40] text-white">
                              <User size={16} />
                            </div>
                            <div>
                              <p className="text-sm font-extrabold text-[#2f231d]">{order.clientName}</p>
                              <p className="text-xs font-semibold text-[#75665c]">
                                {order.clientPhone ? `+91 ${order.clientPhone}` : "No number"} · {timeAgo(order.submittedAt)}
                              </p>
                            </div>
                          </div>

                          {order.clientPhone && (
                            <a
                              href={`https://wa.me/${order.clientPhone.length === 10 ? "91" + order.clientPhone : order.clientPhone}?text=${encodeURIComponent(`नमस्ते ${order.clientName} जी, आपका "${order.formTitleHi}" आवेदन प्राप्त हो गया है।`)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="clay-pill-badge inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#2f6f5b] hover:scale-105"
                            >
                              <Phone size={12} />
                              <span>WhatsApp Client</span>
                            </a>
                          )}
                        </div>

                        {/* Client Requirement / Changes Message */}
                        {order.clientMessage && (
                          <div className="clay-stat-butter mt-2 rounded-2xl p-3.5 text-xs">
                            <p className="font-extrabold uppercase tracking-wide text-[#856217]">
                              Client Requirement / बदलाव संदेश:
                            </p>
                            <p className="hindi mt-1 text-sm font-semibold text-[#3f3112]">
                              {order.clientMessage}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Right: Work Status & Open/Edit/Print Actions */}
                      <div className="flex flex-col items-stretch sm:items-end gap-2.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#75665c]">Status:</span>
                          <select
                            value={order.workStatus}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value as any)}
                            className={`rounded-full px-3 py-1.5 text-xs font-extrabold outline-none cursor-pointer border ${
                              order.workStatus === "completed"
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                : order.workStatus === "in_progress"
                                ? "border-amber-300 bg-amber-50 text-amber-800"
                                : "border-rose-200 bg-rose-50 text-rose-800"
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">Working</option>
                            <option value="completed">Completed</option>
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => openWorkbench(order.id)}
                          className="clay-btn-coral flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>Open, Edit & Print Form</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: Sent Links History */}
        {tab === "sent" && (
          <section className="space-y-3 anim-fade-up" style={{ animationDelay: "140ms" }}>
            {sentLinks.length === 0 ? (
              <div className="clay-card p-6">
                <EmptyState
                  icon={<MessageCircle size={28} />}
                  title="अभी तक कोई WhatsApp लिंक नहीं भेजा गया है"
                  sub="ऊपर फ़ॉर्म चुनकर नया लिंक बनाएं।"
                />
              </div>
            ) : (
              <div className="grid gap-4">
                {sentLinks.map((s) => (
                  <div key={s.id} className="clay-card p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#fde4d5] px-3 py-0.5 text-[11px] font-extrabold text-[#9a4d2c]">
                            {s.formCode}
                          </span>
                          <h3 className="hindi text-sm sm:text-base font-extrabold text-[#2f231d]">
                            {s.formTitleHi}
                          </h3>
                          <span className="rounded-full bg-[#eaf1ec] px-2.5 py-0.5 text-[11px] font-bold text-[#2f5e4d]">
                            Fee ₹{s.price}
                          </span>
                          <span className="rounded-full bg-[#e5eef8] px-2.5 py-0.5 text-[11px] font-bold text-[#2e527d]">
                            {s.submissionCount ?? 0} submitted
                          </span>
                        </div>

                        <p className="text-xs font-medium text-[#75665c]">
                          Sent to: <b>{s.customerName || "Direct Link"}</b>{" "}
                          {s.customerPhone ? `(+91 ${s.customerPhone})` : ""} · Created {formatDateTime(s.createdAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                            s.status === "active"
                              ? "bg-emerald-100 text-emerald-800"
                              : s.status === "revoked"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {s.status === "active" && <Clock size={11} />}
                          {s.status}
                        </span>

                        {s.shareUrl && s.status === "active" && (
                          <>
                            <button
                              type="button"
                              onClick={() => copyUrl(s.shareUrl!)}
                              className="clay-pill-badge flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-[#44372f] cursor-pointer"
                              title="Copy link"
                            >
                              <Copy size={12} />
                              <span>Copy</span>
                            </button>
                            <a
                              href={`https://wa.me/${s.customerPhone ? (s.customerPhone.length === 10 ? "91" + s.customerPhone : s.customerPhone) : ""}?text=${encodeURIComponent(`नमस्ते, "${s.formTitleHi}" फ़ॉर्म लिंक (शुल्क ₹${s.price}):\n${s.shareUrl}`)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="clay-btn-teal flex items-center gap-1 px-3 py-1.5 text-xs"
                            >
                              <Send size={12} />
                              <span>WhatsApp</span>
                            </a>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleLinkStatus(s)}
                          className="clay-pill-badge flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                          title={s.status === "revoked" ? "Reactivate link" : "Revoke link"}
                        >
                          {s.status === "revoked" ? <RotateCcw size={12} /> : <Ban size={12} />}
                          <span>{s.status === "revoked" ? "Enable" : "Close"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Client Order Workbench Modal — Inspect Client Details, Make Requested Changes & Print */}
      {workbench && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-[#2c211b]/55 backdrop-blur-[3px]" onClick={() => setWorkbench(null)} />
          <div className="clay-card anim-pop-3d relative z-10 flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden">
            {/* Workbench Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece2d3] bg-[#fffdf9] px-5 py-3.5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#fde4d5] px-2.5 py-0.5 text-[11px] font-extrabold text-[#9a4d2c]">
                    {workbench.formCode}
                  </span>
                  <span className="text-sm font-extrabold text-[#2f231d]">{workbench.customerName}</span>
                  {workbench.clientPhone && (
                    <span className="text-xs font-semibold text-[#6b5d54]">+91 {workbench.clientPhone}</span>
                  )}
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    Paid ₹{workbench.paymentAmount} ✓
                  </span>
                </div>
                <p className="hindi text-xs font-semibold text-[#75665c]">{workbench.titleHi}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setWbLang((l) => (l === "hi" ? "en" : "hi"))}
                  className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    wbLang === "hi" ? "clay-btn-coral" : "clay-btn-teal"
                  }`}
                >
                  <Keyboard size={13} />
                  <span>{wbLang === "hi" ? "IN हिंदी" : "GB Eng"}</span>
                </button>

                <div className="clay-pill-badge flex items-center px-1">
                  <button type="button" onClick={() => setWbWidth((w) => Math.max(520, w - 70))} className="p-1.5 cursor-pointer">
                    <ZoomOut size={14} />
                  </button>
                  <span className="px-1 text-[11px] font-bold">{Math.round((wbWidth / 612) * 100)}%</span>
                  <button type="button" onClick={() => setWbWidth((w) => Math.min(960, w + 70))} className="p-1.5 cursor-pointer">
                    <ZoomIn size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={wbSaving}
                  onClick={() => saveWorkbenchEdits(false)}
                  className="clay-pill-badge flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-[#315d4e] cursor-pointer"
                >
                  <Save size={14} />
                  <span>{wbSaving ? "Saving…" : "Save Changes"}</span>
                </button>

                <button
                  type="button"
                  disabled={wbSaving}
                  onClick={() => saveWorkbenchEdits(true)}
                  className="clay-btn-teal flex items-center gap-1.5 px-3.5 py-1.5 text-xs cursor-pointer"
                >
                  <CheckCircle2 size={14} />
                  <span>Mark Completed</span>
                </button>

                <button
                  type="button"
                  onClick={printWorkbenchForm}
                  disabled={printingOrder}
                  className="clay-btn-coral flex items-center gap-1.5 px-4 py-1.5 text-xs cursor-pointer"
                >
                  <Printer size={14} />
                  <span>Print Form</span>
                </button>

                <button
                  type="button"
                  onClick={() => setWorkbench(null)}
                  className="clay-pill-badge grid h-8 w-8 place-items-center text-[#5b4d44] cursor-pointer"
                  aria-label="Close workbench"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Client Requirement Banner inside Workbench */}
            {workbench.clientMessage && (
              <div className="border-b border-amber-200 bg-amber-50/90 px-5 py-2.5 text-xs text-amber-950">
                <span className="font-extrabold">Client Changes / Requirement Message: </span>
                <span className="hindi font-semibold">{workbench.clientMessage}</span>
              </div>
            )}

            {/* Interactive Document Preview & Edit Area */}
            <div className="flex-1 overflow-auto bg-[#f6efe4] p-4 sm:p-6">
              <div className="flex justify-center">
                <PdfPreview
                  src={workbench.pdfUrl}
                  placements={workbench.placements}
                  values={wbValues}
                  width={wbWidth}
                  interactive={true}
                  onChange={(k, v) => setWbValues((prev) => ({ ...prev, [k]: v }))}
                  renderAllPages={true}
                  typingLang={wbLang}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print-Only Root synced to currently open workbench so Print prints ZERO blank pages */}
      {workbench && (
        <div className="print-only-root fixed -left-[9999px] top-0 pointer-events-none opacity-0" aria-hidden="true">
          <PdfPreview
            src={workbench.pdfUrl}
            placements={workbench.placements}
            values={wbValues}
            width={760}
            interactive={false}
            renderAllPages={true}
          />
        </div>
      )}

      {toast && <Toast msg={toast.msg} kind={toast.kind} onDone={() => setToast(null)} />}
    </>
  );
}
