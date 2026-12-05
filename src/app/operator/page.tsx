"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Printer,
  FileEdit,
  FileText,
  Layers,
  MessageCircle,
  Sparkles,
  Bell,
  User,
  X,
  ArrowRight,
  CheckCircle2,
  FolderOpen,
} from "lucide-react";
import { api } from "@/lib/api";
import type { SubmissionSummary, ShareInfo, FormSummary, Me } from "@/lib/types";
import { getFormUrl, getFormPdfUrl } from "@/lib/form-routes";
import PdfPreview from "@/components/PdfPreview";
import { Spinner, EmptyState } from "@/components/ui";

interface Category {
  slug: string;
  hi: string;
  en: string;
  sort: number;
}

/**
 * Specific unified 3D claymorphic form icon used consistently on ALL form cards.
 */
function UnifiedFormIcon({ size = "md" }: { size?: "md" | "lg" }) {
  const boxCls = size === "lg" ? "h-14 w-14 rounded-[20px]" : "h-12 w-12 rounded-[16px]";
  const svgSize = size === "lg" ? 30 : 25;
  return (
    <div
      className={`clay-icon-3d grid shrink-0 place-items-center bg-gradient-to-br from-[#70a999] via-[#599182] to-[#417365] text-white ${boxCls}`}
    >
      <svg
        width={svgSize}
        height={svgSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="docSheet" x1="6" y1="3" x2="24" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E6F2EE" />
          </linearGradient>
          <linearGradient id="sealGold" x1="17" y1="18" x2="27" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFD27D" />
            <stop offset="100%" stopColor="#F28D49" />
          </linearGradient>
        </defs>
        <path
          d="M8 4.5C8 3.67157 8.67157 3 9.5 3H18.2L24 8.8V24.5C24 25.3284 23.3284 26 22.5 26H9.5C8.67157 26 8 25.3284 8 24.5V4.5Z"
          fill="url(#docSheet)"
        />
        <path d="M18.2 3L24 8.8H19.4C18.7373 8.8 18.2 8.26274 18.2 7.6V3Z" fill="#B9D7CE" />
        <rect x="11" y="11" width="9.5" height="2" rx="1" fill="#599182" />
        <rect x="11" y="15" width="7.5" height="2" rx="1" fill="#82B3A6" />
        <rect x="11" y="19" width="5" height="2" rx="1" fill="#82B3A6" />
        <circle cx="22.5" cy="23" r="5" fill="url(#sealGold)" stroke="#FFFFFF" strokeWidth="1.4" />
        <path d="M20.6 23L21.9 24.3L24.6 21.6" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/**
 * Custom 3D Clay Illustration for Hero Banner (inspired by reference image).
 */
function HeroClayDeskSvg() {
  return (
    <svg
      viewBox="0 0 180 155"
      className="h-32 w-36 shrink-0 sm:h-36 sm:w-44 anim-float-slow drop-shadow-[0_14px_18px_rgba(145,76,44,0.22)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bgBlob" x1="20" y1="15" x2="160" y2="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7F0" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FAD2BB" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="padBody" x1="36" y1="22" x2="132" y2="138" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F5EAE0" />
        </linearGradient>
        <linearGradient id="clipGrad" x1="65" y1="14" x2="105" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#85B8AA" />
          <stop offset="100%" stopColor="#558C7E" />
        </linearGradient>
        <linearGradient id="penGrad" x1="120" y1="45" x2="155" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFA278" />
          <stop offset="100%" stopColor="#E66F3E" />
        </linearGradient>
        <linearGradient id="badgeGrad" x1="20" y1="88" x2="62" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE189" />
          <stop offset="100%" stopColor="#F4AE3C" />
        </linearGradient>
      </defs>

      {/* Soft Aura */}
      <ellipse cx="90" cy="82" rx="74" ry="62" fill="url(#bgBlob)" />

      {/* 3D Clipboard Sheet */}
      <rect x="44" y="25" width="84" height="106" rx="18" fill="url(#padBody)" stroke="#FFFFFF" strokeWidth="3" />
      {/* Clip Top */}
      <rect x="66" y="16" width="40" height="16" rx="8" fill="url(#clipGrad)" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="86" cy="24" r="3" fill="#FFFDF9" />

      {/* Form Lines & Checkboxes */}
      <rect x="58" y="47" width="10" height="10" rx="3.5" fill="#6AA394" />
      <path d="M60.8 52L62.5 53.7L65.4 50.6" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="74" y="49" width="40" height="5.5" rx="2.75" fill="#E3D2C3" />

      <rect x="58" y="67" width="10" height="10" rx="3.5" fill="#F48F64" />
      <path d="M60.8 72L62.5 73.7L65.4 70.6" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="74" y="69" width="34" height="5.5" rx="2.75" fill="#E3D2C3" />

      <rect x="58" y="87" width="10" height="10" rx="3.5" fill="#82A5CF" />
      <rect x="74" y="89" width="42" height="5.5" rx="2.75" fill="#E3D2C3" />

      {/* Tactile Pill Line inside Form */}
      <rect x="58" y="106" width="56" height="12" rx="6" fill="#FCE0D1" />
      <rect x="64" y="110" width="28" height="4" rx="2" fill="#E9865D" />

      {/* Floating 3D Gold Stamp / Seal */}
      <g className="anim-float-gentle">
        <circle cx="42" cy="110" r="19" fill="url(#badgeGrad)" stroke="#FFFFFF" strokeWidth="3" />
        <path d="M35 110L39.5 114.5L49.5 104.5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Floating 3D Stylus / Pen */}
      <g transform="rotate(24 140 76)">
        <rect x="133" y="40" width="13" height="62" rx="6.5" fill="url(#penGrad)" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M134.5 98L139.5 111L144.5 98H134.5Z" fill="#FCE9DC" />
        <circle cx="139.5" cy="109.5" r="2" fill="#4A2B1D" />
      </g>

      {/* Little Sparkles */}
      <path d="M24 44L26.5 50.5L33 53L26.5 55.5L24 62L21.5 55.5L15 53L21.5 50.5L24 44Z" fill="#F49A6E" />
      <circle cx="154" cy="36" r="4.5" fill="#F8C667" />
    </svg>
  );
}

/**
 * Cute 3D Potted Succulent on the right of Hero Banner (matching reference image).
 */
function PottedPlantSvg() {
  return (
    <svg
      viewBox="0 0 96 110"
      className="hidden h-24 w-24 shrink-0 md:block anim-float-gentle drop-shadow-[0_10px_14px_rgba(145,76,44,0.18)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="potGrad" x1="24" y1="64" x2="72" y2="102" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0DC" />
          <stop offset="100%" stopColor="#E6C3A1" />
        </linearGradient>
        <linearGradient id="leafLight" x1="30" y1="16" x2="65" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8BC27A" />
          <stop offset="100%" stopColor="#4F8A49" />
        </linearGradient>
        <linearGradient id="leafMid" x1="18" y1="30" x2="54" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#77B067" />
          <stop offset="100%" stopColor="#40753C" />
        </linearGradient>
      </defs>
      {/* Leaves */}
      <ellipse cx="48" cy="36" rx="11" ry="24" fill="url(#leafLight)" />
      <ellipse cx="32" cy="46" rx="9" ry="18" transform="rotate(-26 32 46)" fill="url(#leafMid)" />
      <ellipse cx="64" cy="46" rx="9" ry="18" transform="rotate(26 64 46)" fill="url(#leafMid)" />
      <ellipse cx="40" cy="52" rx="8" ry="14" transform="rotate(-12 40 52)" fill="#96CC84" />
      <ellipse cx="56" cy="52" rx="8" ry="14" transform="rotate(12 56 52)" fill="#96CC84" />
      {/* Clay Pot */}
      <path d="M26 64H70L65 96C64.4 99.6 61.3 102 57.6 102H38.4C34.7 102 31.6 99.6 31 96L26 64Z" fill="url(#potGrad)" />
      <rect x="22" y="59" width="52" height="9" rx="4.5" fill="#FFF7EB" stroke="#EBCAA8" strokeWidth="1.5" />
    </svg>
  );
}

export default function OperatorDashboard() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [subs, setSubs] = useState<SubmissionSummary[]>([]);
  const [shares, setShares] = useState<ShareInfo[]>([]);
  const [data, setData] = useState<{ categories: Category[]; forms: FormSummary[] } | null>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [err, setErr] = useState<string | null>(null);

  // Action modal when user clicks fixed "Fill Form" button
  const [selectedForm, setSelectedForm] = useState<FormSummary | null>(null);

  // Print-only state for direct "Print Form" action
  const [printJob, setPrintJob] = useState<{ form: FormSummary; pdfUrl: string; nonce: number } | null>(null);
  const [preparingPrint, setPreparingPrint] = useState(false);

  useEffect(() => {
    Promise.all([
      api<Me>("/api/auth/me").catch(() => null),
      api<SubmissionSummary[]>("/api/submissions").catch(() => []),
      api<ShareInfo[]>("/api/shares").catch(() => []),
      api<{ categories: Category[]; forms: FormSummary[] }>("/api/forms").catch((e) => {
        setErr(e.message);
        return { categories: [], forms: [] };
      }),
    ]).then(([m, s, sh, formsPayload]) => {
      setMe(m);
      setSubs(s);
      setShares(sh);
      setData(formsPayload);
    });
  }, []);

  // Reset preparing state once browser print dialog closes
  useEffect(() => {
    const onAfterPrint = () => {
      setPreparingPrint(false);
    };
    window.addEventListener("afterprint", onAfterPrint);
    return () => window.removeEventListener("afterprint", onAfterPrint);
  }, []);

  const filteredForms = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    return data.forms.filter((f) => {
      if (cat !== "all" && f.category !== cat) return false;
      if (!needle) return true;
      return (
        f.title.toLowerCase().includes(needle) ||
        f.titleHi.includes(needle) ||
        f.code.toLowerCase().includes(needle) ||
        f.categoryHi.includes(needle)
      );
    });
  }, [data, q, cat]);

  const activeCategories = useMemo(() => {
    if (!data) return [];
    const present = new Set(data.forms.map((f) => f.category));
    return [...data.categories].filter((c) => present.has(c.slug)).sort((a, b) => a.sort - b.sort);
  }, [data]);

  function handleDirectPrint(form: FormSummary) {
    setPreparingPrint(true);
    setPrintJob({
      form,
      pdfUrl: getFormPdfUrl(form.code),
      nonce: Date.now(),
    });
  }

  function handleOpenFillForm(form: FormSummary) {
    setSelectedForm(null);
    router.push(getFormUrl(form.code));
  }

  if (!data) {
    return (
      <div className="clay-card p-10">
        <Spinner label="Loading Rajasthan eMitra Dashboard…" />
      </div>
    );
  }

  const totalPages = data.forms.reduce((acc, f) => acc + (f.pageCount || 1), 0);
  const printed = subs.filter((s) => s.printedAt).length;
  const activeShares = shares.filter((s) => s.status === "active").length;
  const firstName = me?.name?.split(" ")?.[0] || "Operator";

  return (
    <>
      {/* Main Interactive Dashboard UI — hidden during native PDF print */}
      <div className="no-print mx-auto max-w-6xl space-y-6 pb-8">
        {/* Top Reference-Style Bar: Dashboard Title + Pill Search + Action Circles */}
        <div className="flex flex-wrap items-center justify-between gap-4 anim-fade-up">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#34261f]">
              Dashboard
            </h1>
            <p className="hindi text-xs font-medium text-[#7b6c61]">
              Rajasthan eMitra · सभी सरकारी फ़ॉर्म सीधे एक ही स्थान पर
            </p>
          </div>

          <div className="flex flex-1 items-center justify-end gap-3 min-w-[260px]">
            {/* Claymorphic Pill Search */}
            <div className="clay-input-pill relative flex w-full max-w-md items-center px-4 py-2.5">
              <Search size={16} className="mr-2.5 shrink-0 text-[#8a7a6e]" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search form / फ़ॉर्म खोजें…"
                className="w-full bg-transparent text-sm font-medium text-[#352a24] placeholder:text-[#9c8d82] outline-none"
              />
              {q && (
                <button
                  onClick={() => setQ("")}
                  className="ml-1 rounded-full p-0.5 text-[#8a7a6e] hover:bg-black/5"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Bell & Profile 3D Circular Pills */}
            <a
              href="/operator/links"
              title="WhatsApp Links"
              className="clay-pill-badge relative hidden sm:grid h-11 w-11 shrink-0 place-items-center text-[#4c3e35] transition hover:scale-105"
            >
              <Bell size={18} />
              {activeShares > 0 && (
                <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#ed7b4b] px-1 text-[10px] font-bold text-white shadow">
                  {activeShares}
                </span>
              )}
            </a>
            <a
              href="/operator/profile"
              title={me?.shopName || "Profile"}
              className="clay-pill-badge hidden sm:grid h-11 w-11 shrink-0 place-items-center bg-gradient-to-br from-[#d3e2dc] to-[#b5cbc3] text-[#2f453d] transition hover:scale-105"
            >
              <User size={18} />
            </a>
          </div>
        </div>

        {err && (
          <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 shadow-xs">
            {err}
          </p>
        )}

        {/* Peach 3D Hero Welcome Card (Matching Reference Image Layout) */}
        <section
          className="clay-hero-peach relative overflow-hidden px-6 py-5 sm:px-8 sm:py-6 anim-fade-up"
          style={{ animationDelay: "60ms" }}
        >
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
            <div className="flex flex-col items-center gap-5 sm:flex-row text-center sm:text-left">
              <HeroClayDeskSvg />
              <div className="max-w-md space-y-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/65 px-3 py-1 text-[11px] font-bold text-[#8a472a] shadow-xs">
                  <Sparkles size={12} className="text-[#eb7242]" />
                  <span>Rajasthan eMitra Kiosk</span>
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#3b251b]">
                  Namaste, {firstName}! <span className="anim-wave">👋</span>
                </h2>
                <p className="hindi text-sm font-medium text-[#684637]">
                  आज कौन सा सरकारी फ़ॉर्म भरना या प्रिंट करना है? नीचे किसी भी फ़ॉर्म पर क्लिक करें।
                </p>
                <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <a
                    href="#forms-section"
                    className="clay-btn-coral inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm"
                  >
                    <span>Explore {data.forms.length} Live Forms</span>
                    <ArrowRight size={15} />
                  </a>
                </div>
              </div>
            </div>

            <PottedPlantSvg />
          </div>
        </section>

        {/* 4 Pastel 3D Stat Cards (Matching Reference Row) — No Saved Forms */}
        <section
          className="grid grid-cols-2 gap-4 lg:grid-cols-4 anim-fade-up"
          style={{ animationDelay: "120ms" }}
        >
          <div className="clay-stat-sage p-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="clay-icon-3d mb-3 grid h-11 w-11 place-items-center bg-gradient-to-br from-[#6da594] to-[#4e8575] text-white">
              <FileText size={20} />
            </div>
            <p className="text-xs font-bold text-[#52655d]">Live Forms</p>
            <p className="mt-0.5 text-2xl font-extrabold text-[#2a3832]">{data.forms.length}</p>
            <p className="mt-1 text-[11px] font-semibold text-[#3f7a5c]">All govt templates ready</p>
          </div>

          <div className="clay-stat-peach p-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="clay-icon-3d mb-3 grid h-11 w-11 place-items-center bg-gradient-to-br from-[#f6936a] to-[#e26c40] text-white">
              <Layers size={20} />
            </div>
            <p className="text-xs font-bold text-[#755346]">Template Sheets</p>
            <p className="mt-0.5 text-2xl font-extrabold text-[#3d241b]">{totalPages}</p>
            <p className="mt-1 text-[11px] font-semibold text-[#b85630]">Original A4 PDF sheets</p>
          </div>

          <div className="clay-stat-butter p-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="clay-icon-3d mb-3 grid h-11 w-11 place-items-center bg-gradient-to-br from-[#f2c35a] to-[#d99d26] text-white">
              <Printer size={20} />
            </div>
            <p className="text-xs font-bold text-[#756137]">Printed Forms</p>
            <p className="mt-0.5 text-2xl font-extrabold text-[#3b2f16]">{printed}</p>
            <p className="mt-1 text-[11px] font-semibold text-[#9a721a]">Zero blank-page engine</p>
          </div>

          <div className="clay-stat-sky p-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="clay-icon-3d mb-3 grid h-11 w-11 place-items-center bg-gradient-to-br from-[#83a9d6] to-[#5a82b4] text-white">
              <MessageCircle size={20} />
            </div>
            <p className="text-xs font-bold text-[#495e78]">WhatsApp Links</p>
            <p className="mt-0.5 text-2xl font-extrabold text-[#223247]">{activeShares}</p>
            <p className="mt-1 text-[11px] font-semibold text-[#476d9c]">Active customer links</p>
          </div>
        </section>

        {/* Direct Forms Grid Inside Dashboard */}
        <section id="forms-section" className="space-y-4 anim-fade-up" style={{ animationDelay: "180ms" }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#34261f]">
                All Government Forms
              </h2>
              <p className="hindi text-xs font-medium text-[#7b6c61]">
                फ़ॉर्म चुनें — सीधे प्रिंट करें या ऑनलाइन टाइप करके भरें
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCat("all")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  cat === "all"
                    ? "clay-btn-teal"
                    : "clay-pill-badge text-[#584b42] hover:scale-105"
                }`}
              >
                All ({data.forms.length})
              </button>
              {activeCategories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCat(c.slug)}
                  className={`hindi rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    cat === c.slug
                      ? "clay-btn-teal"
                      : "clay-pill-badge text-[#584b42] hover:scale-105"
                  }`}
                >
                  {c.hi}
                </button>
              ))}
            </div>
          </div>

          {filteredForms.length === 0 ? (
            <div className="clay-card p-6">
              <EmptyState
                icon={<FolderOpen size={26} />}
                title="No matching forms found"
                sub="Try clearing your search or selecting 'All' categories."
              />
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredForms.map((f, idx) => (
                <div
                  key={f.code}
                  style={{ animationDelay: `${160 + idx * 50}ms` }}
                  className="clay-card clay-card-hover anim-fade-up flex flex-col justify-between gap-4 p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      {/* Specific Unified Icon across ALL forms */}
                      <UnifiedFormIcon />

                      <span className="hindi rounded-full border border-[#f5d8c6] bg-gradient-to-b from-[#fff5ef] to-[#fde4d5] px-3 py-1 text-[11px] font-bold text-[#9a4d2c] shadow-[inset_0_2px_3px_rgba(255,255,255,0.9)]">
                        {f.categoryHi}
                      </span>
                    </div>

                    <div className="mt-4">
                      <h3 className="hindi text-[16px] font-extrabold leading-snug text-[#2f231d]">
                        {f.titleHi}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[13px] font-medium text-[#75665c]">
                        {f.title}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[#ece2d3] pt-3.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#857569]">
                      <span>{f.fieldCount} fields</span>
                      <span>{f.pageCount} {f.pageCount === 1 ? "page" : "pages"}</span>
                    </div>

                    {/* Fixed Always-Visible "Fill Form" Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedForm(f)}
                      className="clay-btn-coral flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm cursor-pointer"
                    >
                      <CheckCircle2 size={16} />
                      <span>Fill Form</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Interactive 3D Choice Modal: Print Form vs Fill Form */}
      {selectedForm && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="form-choice-title"
        >
          <div
            className="absolute inset-0 bg-[#2c211b]/45 backdrop-blur-[3px]"
            onClick={() => !preparingPrint && setSelectedForm(null)}
          />
          <div className="clay-card anim-pop-3d relative z-10 w-full max-w-lg overflow-hidden p-6 sm:p-7">
            <button
              type="button"
              onClick={() => !preparingPrint && setSelectedForm(null)}
              className="clay-pill-badge absolute top-4 right-4 grid h-9 w-9 place-items-center text-[#5b4d44] hover:scale-105 cursor-pointer"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-4 pr-10">
              <UnifiedFormIcon size="lg" />
              <div className="min-w-0">
                <span className="hindi inline-block rounded-full bg-[#fde4d5] px-2.5 py-0.5 text-[11px] font-bold text-[#9a4d2c]">
                  {selectedForm.categoryHi} · {selectedForm.pageCount} पेज
                </span>
                <h3
                  id="form-choice-title"
                  className="hindi mt-1 text-lg font-extrabold leading-snug text-[#2f231d]"
                >
                  {selectedForm.titleHi}
                </h3>
                <p className="truncate text-xs font-medium text-[#75665c]">{selectedForm.title}</p>
              </div>
            </div>

            <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#857569]">
              Choose an action / विकल्प चुनें
            </p>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {/* Option 1: Print Form directly */}
              <button
                type="button"
                disabled={preparingPrint}
                onClick={() => handleDirectPrint(selectedForm)}
                className="clay-stat-peach group flex flex-col items-center justify-center gap-3 p-5 text-center transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer disabled:opacity-65"
              >
                <div className="clay-icon-3d grid h-14 w-14 place-items-center bg-gradient-to-br from-[#f89d75] to-[#e26c40] text-white group-hover:scale-110">
                  {preparingPrint ? (
                    <span className="h-6 w-6 animate-spin rounded-full border-3 border-white border-t-transparent" />
                  ) : (
                    <Printer size={26} />
                  )}
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#3d241b]">
                    {preparingPrint ? "Preparing PDF…" : "Print Form"}
                  </p>
                  <p className="hindi mt-0.5 text-xs font-semibold text-[#7f5343]">
                    {preparingPrint ? "प्रिंट तैयार हो रहा है…" : "सीधे खाली फ़ॉर्म प्रिंट करें"}
                  </p>
                </div>
              </button>

              {/* Option 2: Fill Form (opens existing fill workflow) */}
              <button
                type="button"
                disabled={preparingPrint}
                onClick={() => handleOpenFillForm(selectedForm)}
                className="clay-stat-sage group flex flex-col items-center justify-center gap-3 p-5 text-center transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer disabled:opacity-65"
              >
                <div className="clay-icon-3d grid h-14 w-14 place-items-center bg-gradient-to-br from-[#70a999] to-[#467d6e] text-white group-hover:scale-110">
                  <FileEdit size={26} />
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#243831]">Fill Form</p>
                  <p className="hindi mt-0.5 text-xs font-semibold text-[#47665b]">
                    ऑनलाइन टाइप करके भरें व प्रिंट करें
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offscreen Print-Only PDF Canvas Renderer (renders exact pages & triggers print with 0 blank pages) */}
      {printJob && (
        <div
          className="print-only-root fixed -left-[9999px] top-0 pointer-events-none opacity-0"
          aria-hidden="true"
        >
          <PdfPreview
            key={`${printJob.form.code}-${printJob.nonce}`}
            src={printJob.pdfUrl}
            placements={[]}
            values={{}}
            width={760}
            interactive={false}
            renderAllPages={true}
            onAllPagesRendered={() => {
              setTimeout(() => {
                window.print();
                setPreparingPrint(false);
              }, 120);
            }}
          />
        </div>
      )}
    </>
  );
}
