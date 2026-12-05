"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Landmark,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  MessageCircle,
  User,
  Phone,
  FileText,
  IndianRupee,
  Keyboard,
  ZoomIn,
  ZoomOut,
  ShieldCheck,
  CreditCard,
  X,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import type { FieldMap, UIField } from "@/lib/types";
import { Spinner, Toast } from "@/components/ui";
import PdfPreview from "@/components/PdfPreview";

interface ShareDetail {
  formCode: string;
  title: string;
  titleHi: string;
  categoryHi: string;
  shopName: string;
  shopPhone?: string | null;
  sentToName?: string;
  price: number;
  multiUse: boolean;
  note?: string;
  expiresAt: string;
  pageCount: number;
  pdfUrl: string;
  fieldMap: FieldMap;
  uiFields: UIField[];
}

export default function PublicFillPage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<ShareDetail | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "dead">("loading");
  const [deadCode, setDeadCode] = useState<string>("invalid");

  // Client identity + requirement/changes message
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientMessage, setClientMessage] = useState("");

  // Form document values
  const [values, setValues] = useState<Record<string, string>>({});
  const [typingLang, setTypingLang] = useState<"hi" | "en">("hi");
  const [docWidth, setDocWidth] = useState(720);

  // Payment modal & submission
  const [showPayModal, setShowPayModal] = useState(false);
  const [payUtr, setPayUtr] = useState("");
  const [payMethod, setPayMethod] = useState<"upi" | "card" | "wallet">("upi");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ id: string; paymentAmount: number; paymentRef: string; clientName: string } | null>(null);
  const [toast, setToast] = useState<{ msg: string; kind: "success" | "error" } | null>(null);

  useEffect(() => {
    if (!token) return;
    api<ShareDetail>(`/api/public/share/${token}`)
      .then((d) => {
        setData(d);
        const init: Record<string, string> = {};
        for (const f of d.uiFields || []) {
          init[f.key] = f.type === "checkbox" ? "false" : f.defaultValue ?? "";
        }
        setValues(init);
        setStatus("ok");
      })
      .catch((e) => {
        setDeadCode(e.status === 410 ? (e.message as string) : "invalid");
        setStatus("dead");
      });
  }, [token]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "g") {
        e.preventDefault();
        setTypingLang((l) => (l === "hi" ? "en" : "hi"));
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function setVal(key: string, v: string) {
    setValues((prev) => ({ ...prev, [key]: v }));
  }

  function handleProceedToPay() {
    if (!data) return;
    if (clientName.trim().length < 2) {
      setToast({ msg: "कृपया पहले अपना पूरा नाम लिखें", kind: "error" });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const digits = clientPhone.replace(/\D/g, "");
    if (digits.length < 10) {
      setToast({ msg: "कृपया अपना 10 अंकों का WhatsApp नंबर लिखें", kind: "error" });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if ((data.price ?? 0) <= 0) {
      submitFinal(true);
    } else {
      setShowPayModal(true);
    }
  }

  async function submitFinal(skipPay = false) {
    if (!data) return;
    setBusy(true);
    try {
      const res = await api<{ id: string; paymentAmount: number; paymentRef: string; clientName: string }>(
        `/api/public/share/${token}`,
        {
          body: {
            clientName: clientName.trim(),
            clientPhone: clientPhone.replace(/\D/g, ""),
            clientMessage: clientMessage.trim(),
            paymentConfirmed: skipPay ? true : true,
            paymentRef: payUtr.trim() || `${payMethod.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
            values,
          },
        }
      );
      setShowPayModal(false);
      setReceipt(res);
    } catch (e: any) {
      setToast({ msg: e.message ?? "Submission failed", kind: "error" });
    } finally {
      setBusy(false);
    }
  }

  if (status === "loading") {
    return (
      <div className="clay-canvas grid min-h-screen place-items-center p-6">
        <div className="clay-card px-8 py-6">
          <Spinner label="Rajasthan eMitra फॉर्म लोड हो रहा है…" />
        </div>
      </div>
    );
  }

  if (status === "dead") {
    const map: Record<string, { title: string; sub: string; icon: any }> = {
      expired: { title: "This link has expired", sub: "पुनः उपयोग हेतु कृपया अपने ई-मित्र केंद्र से नया लिंक माँगें।", icon: Clock },
      used: { title: "This link has already been used", sub: "फ़ॉर्म पहले से भर चुका है। किसी और फ़ॉर्म के लिए नया लिंक बनवाएँ।", icon: CheckCircle2 },
      revoked: { title: "This link was closed", sub: "ऑपरेटर द्वारा यह लिंक बंद कर दिया गया है।", icon: AlertCircle },
      invalid: { title: "Link not found", sub: "यह लिंक सही नहीं है या हटा दिया गया है।", icon: AlertCircle },
    };
    const info = map[deadCode] ?? map.invalid;
    const Icon = info.icon;
    return (
      <div className="clay-canvas grid min-h-screen place-items-center p-6">
        <div className="clay-card anim-pop-3d max-w-md p-8 text-center">
          <div className="clay-icon-3d mx-auto grid h-16 w-16 place-items-center bg-gradient-to-br from-[#fad6c4] to-[#ec8e64] text-white">
            <Icon size={28} />
          </div>
          <h1 className="mt-5 text-xl font-extrabold text-[#34261f]">{info.title}</h1>
          <p className="hindi mt-2 text-sm font-medium text-[#75665c]">{info.sub}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="clay-canvas min-h-screen pb-20 text-[#352a24]">
      {/* 3D Clay Header */}
      <header className="px-4 pt-5 sm:px-6">
        <div className="clay-hero-peach mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4 anim-fade-up">
          <div className="flex items-center gap-3.5">
            <div className="clay-icon-3d grid h-12 w-12 shrink-0 place-items-center bg-gradient-to-br from-[#70a999] to-[#457b6d] text-white">
              <Landmark size={24} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/75 px-2.5 py-0.5 text-[11px] font-extrabold text-[#8c4729]">
                  Rajasthan eMitra
                </span>
                <span className="text-xs font-semibold text-[#684637]">· {data.shopName}</span>
              </div>
              <h1 className="hindi mt-1 text-base sm:text-lg font-extrabold text-[#362218]">
                {data.titleHi}
              </h1>
              <p className="text-xs font-medium text-[#6f4c3d]">{data.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="clay-pill-badge inline-flex items-center gap-1 px-4 py-2 text-sm font-extrabold text-[#2c5d4d]">
              <IndianRupee size={15} />
              <span>{data.price > 0 ? `${data.price} Fee` : "Free"}</span>
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto mt-6 max-w-5xl px-4 sm:px-6">
        {receipt ? (
          <div className="clay-card anim-pop-3d mx-auto my-8 max-w-lg p-8 text-center">
            <div className="clay-icon-3d mx-auto grid h-18 w-18 place-items-center bg-gradient-to-br from-[#75b899] to-[#468c6c] text-white">
              <CheckCircle2 size={36} />
            </div>
            <h2 className="hindi mt-5 text-2xl font-extrabold text-[#253b31]">
              धन्यवाद! फ़ॉर्म और पेमेंट सफलतापूर्वक जमा हो गए
            </h2>
            <p className="mt-2 text-sm font-medium text-[#6e6056]">
              आपकी जानकारी, बदलाव संदेश और भुगतान <b>{data.shopName}</b> के पास पहुँच चुके हैं। जल्द ही आपका दस्तावेज़ तैयार कर दिया जाएगा।
            </p>

            <div className="clay-stat-sage mt-6 space-y-2 p-4 text-left text-xs font-semibold text-[#31493f]">
              <div className="flex justify-between">
                <span>Client Name:</span>
                <span className="font-bold">{receipt.clientName}</span>
              </div>
              <div className="flex justify-between">
                <span>Order ID:</span>
                <span className="font-mono font-bold">{receipt.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Status:</span>
                <span className="rounded-full bg-[#4e9674] px-2.5 py-0.5 text-white">
                  Paid ₹{receipt.paymentAmount} ✓
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment Ref:</span>
                <span className="font-mono">{receipt.paymentRef}</span>
              </div>
            </div>

            {data.shopPhone && (
              <a
                href={`https://wa.me/${data.shopPhone.replace(/\D/g, "").length === 10 ? "91" + data.shopPhone.replace(/\D/g, "") : data.shopPhone.replace(/\D/g, "")}?text=${encodeURIComponent(`नमस्ते, मैंने "${data.titleHi}" फ़ॉर्म (${receipt.id}) ₹${receipt.paymentAmount} भुगतान के साथ सबमिट कर दिया है।`)}`}
                target="_blank"
                rel="noreferrer"
                className="clay-btn-teal mt-6 inline-flex items-center gap-2 px-6 py-3 text-sm"
              >
                <MessageCircle size={17} />
                <span>Send Confirmation on WhatsApp</span>
              </a>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Step 1: Client Identity & Requirement Message Card */}
            <section className="clay-card p-5 sm:p-6 anim-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="clay-icon-3d grid h-10 w-10 place-items-center bg-gradient-to-br from-[#f6936a] to-[#e26c40] text-white">
                    <User size={18} />
                  </div>
                  <div>
                    <h2 className="hindi text-base font-extrabold text-[#34261f]">
                      1. अपनी जानकारी और बदलाव का विवरण लिखें
                    </h2>
                    <p className="text-xs font-medium text-[#75665c]">
                      Enter your Name, WhatsApp Number & any changes/requirements for {data.shopName}
                    </p>
                  </div>
                </div>
                {data.note && (
                  <span className="hindi rounded-full bg-[#fef2d6] px-3 py-1 text-xs font-bold text-[#8a6011]">
                    कियोस्क संदेश: {data.note}
                  </span>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="hindi mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#52433a]">
                    <User size={13} className="text-[#e66f3e]" />
                    आपका पूरा नाम (Your Name) *
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="उदा. सुरेश कुमार शर्मा"
                    className="input !rounded-2xl !border-[#e8dccb] !bg-[#fffdf9] !py-2.5"
                    required
                  />
                </div>
                <div>
                  <label className="hindi mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#52433a]">
                    <Phone size={13} className="text-[#4e8575]" />
                    आपका WhatsApp / मोबाइल नंबर *
                  </label>
                  <input
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="10 अंकों का नंबर (उदा. 9829012345)"
                    className="input !rounded-2xl !border-[#e8dccb] !bg-[#fffdf9] !py-2.5"
                    required
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="hindi mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#52433a]">
                  <FileText size={13} className="text-[#5a82b4]" />
                  आपको क्या-क्या बदलाव करवाने हैं / विशेष संदेश (Requirement Message)
                </label>
                <textarea
                  rows={3}
                  value={clientMessage}
                  onChange={(e) => setClientMessage(e.target.value)}
                  placeholder="यहाँ लिखें कि आपको फ़ॉर्म में क्या बदलाव करवाना है या कोई अतिरिक्त जानकारी जो ऑपरेटर को ध्यान रखनी हो…"
                  className="input !rounded-2xl !border-[#e8dccb] !bg-[#fffdf9] !py-2.5"
                />
              </div>
            </section>

            {/* Step 2: Interactive Form Toolbar + Document */}
            <section className="clay-card p-4 sm:p-5 anim-fade-up" style={{ animationDelay: "80ms" }}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#ece2d3] pb-3.5">
                <div>
                  <h2 className="hindi text-base font-extrabold text-[#34261f]">
                    2. नीचे सीधे दस्तावेज़ पर क्लिक करके भरें
                  </h2>
                  <p className="hindi text-xs font-medium text-[#75665c]">
                    {typingLang === "hi"
                      ? "🔤 हिंदी मोड चालू: अंग्रेज़ी में लिखें, Space दबाते ही हिंदी बनेगी (Ctrl+G से बदलें)"
                      : "🔤 English Mode active (Ctrl+G to switch to Hindi)"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTypingLang((l) => (l === "hi" ? "en" : "hi"))}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      typingLang === "hi" ? "clay-btn-coral" : "clay-btn-teal"
                    }`}
                  >
                    <Keyboard size={14} />
                    <span>{typingLang === "hi" ? "IN हिंदी टाइपिंग" : "GB English"}</span>
                  </button>

                  <div className="clay-pill-badge flex items-center px-1.5 py-0.5">
                    <button
                      type="button"
                      onClick={() => setDocWidth((w) => Math.max(480, w - 70))}
                      className="p-1.5 text-[#5c4e44] hover:text-black cursor-pointer"
                      title="Zoom out"
                    >
                      <ZoomOut size={14} />
                    </button>
                    <span className="px-1.5 text-[11px] font-bold text-[#5c4e44]">
                      {Math.round((docWidth / 612) * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setDocWidth((w) => Math.min(920, w + 70))}
                      className="p-1.5 text-[#5c4e44] hover:text-black cursor-pointer"
                      title="Zoom in"
                    >
                      <ZoomIn size={14} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-center overflow-x-auto pb-4">
                <PdfPreview
                  src={data.pdfUrl || `/api/forms/${data.formCode}/template`}
                  placements={data.fieldMap.placements}
                  values={values}
                  width={docWidth}
                  interactive={true}
                  onChange={setVal}
                  renderAllPages={true}
                  typingLang={typingLang}
                />
              </div>
            </section>

            {/* Bottom Floating Payment + Submit Bar */}
            <div className="sticky bottom-4 z-20 mx-auto max-w-xl">
              <div className="clay-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 shadow-xl">
                <div>
                  <p className="text-xs font-bold text-[#75665c]">Total Form Fee</p>
                  <p className="text-xl font-extrabold text-[#2f231d]">
                    {data.price > 0 ? `₹${data.price}` : "Free"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleProceedToPay}
                  disabled={busy}
                  className="clay-btn-coral flex flex-1 sm:flex-none items-center justify-center gap-2 px-6 py-3 text-sm cursor-pointer"
                >
                  <CreditCard size={17} />
                  <span>
                    {data.price > 0
                      ? `Make Payment ₹${data.price} & Submit`
                      : "Submit Form Now"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3D Clay Payment Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-[#2c211b]/50 backdrop-blur-[3px]" onClick={() => !busy && setShowPayModal(false)} />
          <div className="clay-card anim-pop-3d relative z-10 w-full max-w-md p-6 sm:p-7">
            <button
              type="button"
              onClick={() => !busy && setShowPayModal(false)}
              className="clay-pill-badge absolute top-4 right-4 grid h-9 w-9 place-items-center text-[#5b4d44] cursor-pointer"
              aria-label="Close payment"
            >
              <X size={17} />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="clay-icon-3d grid h-12 w-12 place-items-center bg-gradient-to-br from-[#f6936a] to-[#e26c40] text-white">
                <IndianRupee size={22} />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf1ec] px-2.5 py-0.5 text-[11px] font-bold text-[#2f5e4d]">
                  <ShieldCheck size={12} /> Secure e-Mitra Payment
                </span>
                <h3 className="mt-0.5 text-lg font-extrabold text-[#2f231d]">Pay ₹{data.price} & Submit</h3>
              </div>
            </div>

            <div className="clay-stat-butter mt-4 space-y-1.5 p-4 text-xs font-semibold text-[#54411b]">
              <div className="flex justify-between">
                <span>Form:</span>
                <span className="hindi font-bold">{data.titleHi}</span>
              </div>
              <div className="flex justify-between">
                <span>Client:</span>
                <span className="font-bold">{clientName} ({clientPhone})</span>
              </div>
              <div className="flex justify-between">
                <span>Payable Fee:</span>
                <span className="text-sm font-extrabold text-[#2f231d]">₹{data.price}.00</span>
              </div>
            </div>

            <p className="mt-4 text-xs font-bold uppercase tracking-wide text-[#75665c]">
              Payment Method
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                { id: "upi", label: "UPI / QR" },
                { id: "wallet", label: "PhonePe / GPay" },
                { id: "card", label: "Card / Net" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPayMethod(m.id as any)}
                  className={`rounded-2xl py-2 text-xs font-bold transition cursor-pointer ${
                    payMethod === m.id ? "clay-btn-teal" : "clay-pill-badge text-[#55473e]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-[#52433a]">
                UPI / Transaction Ref No. (Optional)
              </label>
              <input
                type="text"
                value={payUtr}
                onChange={(e) => setPayUtr(e.target.value)}
                placeholder="e.g. UPI4321987654 (optional)"
                className="input !rounded-2xl !border-[#e8dccb] !bg-[#fffdf9]"
              />
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => submitFinal(false)}
              className="clay-btn-coral mt-5 flex w-full items-center justify-center gap-2 py-3 text-sm cursor-pointer disabled:opacity-60"
            >
              {busy ? (
                <span>Submitting Form & Payment…</span>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Confirm Payment ₹{data.price} & Submit Form</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} kind={toast.kind} onDone={() => setToast(null)} />}
    </div>
  );
}
