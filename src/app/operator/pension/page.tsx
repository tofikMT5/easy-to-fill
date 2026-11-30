"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Printer,
  RotateCcw,
  Save,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  ArrowLeft,
  Keyboard,
} from "lucide-react";
import PdfPreview from "@/components/PdfPreview";
import type { Placement } from "@/lib/types";
import { api } from "@/lib/api";
import { Badge, Button, Toast } from "@/components/ui";

function p(item: Partial<Placement> & {
  key: string;
  label: string;
  labelHi: string;
  x: number;
  y: number;
  w: number;
  h: number;
  page: number;
}): Placement {
  return {
    type: "text",
    fontSize: 11,
    language: "hi",
    group: "general",
    required: false,
    uppercase: false,
    align: "left",
    ...item,
  };
}

// Exact coordinate placements on Social Security Pension Application (A4 size: 595.32 x 841.92 pt)
export const PENSION_PLACEMENTS: Placement[] = [
  // ================= PAGE 1: Main Application Form =================
  // Pension Scheme Name
  p({
    key: "scheme_name",
    label: "Pension Scheme Name",
    labelHi: "पेंशन योजना का नाम",
    x: 195,
    y: 123,
    w: 310,
    h: 18,
    fontSize: 10,
    page: 1,
    language: "hi",
  }),

  // 1. Applicant Name & Gender
  p({
    key: "applicant_name",
    label: "Applicant Name",
    labelHi: "1. आवेदक का नाम",
    x: 176,
    y: 153,
    w: 185,
    h: 18,
    fontSize: 10.5,
    page: 1,
    language: "hi",
    required: true,
  }),
  p({
    key: "gender",
    label: "Gender (Male/Female)",
    labelHi: "लिंग (पुरुष/महिला)",
    x: 435,
    y: 153,
    w: 40,
    h: 18,
    fontSize: 10,
    page: 1,
    language: "hi",
  }),

  // 2. Father or Husband Name
  p({
    key: "father_husband_name",
    label: "Father / Husband Name",
    labelHi: "2. पिता या पति का नाम",
    x: 196,
    y: 175,
    w: 270,
    h: 18,
    fontSize: 10.5,
    page: 1,
    language: "hi",
    required: true,
  }),

  // 3. Address
  p({
    key: "address_village",
    label: "Village / Mohalla",
    labelHi: "3. पता: ग्राम/मुहल्ला",
    x: 195,
    y: 197,
    w: 95,
    h: 18,
    fontSize: 9.5,
    page: 1,
    language: "hi",
  }),
  p({
    key: "address_panchayat_ward",
    label: "Panchayat / Ward",
    labelHi: "पंचायत / नगर वार्ड",
    x: 385,
    y: 197,
    w: 140,
    h: 18,
    fontSize: 9.5,
    page: 1,
    language: "hi",
  }),
  p({
    key: "post_office",
    label: "Post Office",
    labelHi: "डाकघर",
    x: 142,
    y: 219,
    w: 75,
    h: 18,
    fontSize: 9.5,
    page: 1,
    language: "hi",
  }),
  p({
    key: "block_municipality",
    label: "Block / Municipality / Nigam",
    labelHi: "प्रखंड/नगर निगम/परिषद/पंचायत",
    x: 438,
    y: 219,
    w: 105,
    h: 18,
    fontSize: 9.5,
    page: 1,
    language: "hi",
  }),
  p({
    key: "police_station",
    label: "Police Station",
    labelHi: "थाना",
    x: 132,
    y: 241,
    w: 85,
    h: 18,
    fontSize: 9.5,
    page: 1,
    language: "hi",
  }),
  p({
    key: "sub_division",
    label: "Sub-Division",
    labelHi: "अनुमंडल",
    x: 285,
    y: 241,
    w: 110,
    h: 18,
    fontSize: 9.5,
    page: 1,
    language: "hi",
  }),
  p({
    key: "district",
    label: "District",
    labelHi: "जिला",
    x: 450,
    y: 241,
    w: 95,
    h: 18,
    fontSize: 9.5,
    page: 1,
    language: "hi",
  }),

  // 4. Caste Category
  p({
    key: "caste_category",
    label: "Category (SC/ST/OBC/EBC/Minority/General)",
    labelHi: "4. कोटि (अनु.जाति/जनजाति/पिछड़ी/अतिपिछड़ी/अल्पसंख्यक/सामान्य)",
    x: 485,
    y: 285,
    w: 80,
    h: 18,
    fontSize: 10,
    page: 1,
    language: "hi",
  }),

  // 5. Pension Eligibility Info
  p({
    key: "age",
    label: "Age on Application Date",
    labelHi: "5(क). आयु (आवेदन पत्र के दिन)",
    x: 278,
    y: 329,
    w: 85,
    h: 18,
    fontSize: 10.5,
    page: 1,
    language: "en",
  }),
  p({
    key: "bpl_number",
    label: "BPL Number",
    labelHi: "5(ख). बी.पी.एल. क्रमांक",
    x: 228,
    y: 351,
    w: 92,
    h: 18,
    fontSize: 10,
    page: 1,
    language: "en",
  }),
  p({
    key: "annual_income",
    label: "Annual Income if not BPL",
    labelHi: "यदि बी.पी.एल. नहीं तो वार्षिक आय",
    x: 428,
    y: 351,
    w: 95,
    h: 18,
    fontSize: 10,
    page: 1,
    language: "en",
  }),
  p({
    key: "disability_percent",
    label: "Disability % if applicable",
    labelHi: "5(ग). विकलांगता का प्रतिशत",
    x: 362,
    y: 373,
    w: 115,
    h: 18,
    fontSize: 10,
    page: 1,
    language: "en",
  }),
  p({
    key: "mobile_self",
    label: "Mobile No. (Self)",
    labelHi: "5(घ). मोबाइल न. (1) स्वयं",
    x: 226,
    y: 395,
    w: 56,
    h: 18,
    fontSize: 9,
    page: 1,
    language: "en",
  }),
  p({
    key: "mobile_other",
    label: "Mobile No. (Other with Name)",
    labelHi: "(2) अन्य मोबाइल (नाम सहित)",
    x: 405,
    y: 395,
    w: 135,
    h: 18,
    fontSize: 9.5,
    page: 1,
    language: "hi",
  }),

  // 6. Declaration
  p({
    key: "declaration_name",
    label: "Declaration: Name",
    labelHi: "6(III). मैं (नाम)",
    x: 215,
    y: 486,
    w: 85,
    h: 18,
    fontSize: 10,
    page: 1,
    language: "hi",
  }),
  p({
    key: "declaration_district",
    label: "Declaration: District",
    labelHi: "जिला",
    x: 340,
    y: 486,
    w: 80,
    h: 18,
    fontSize: 10,
    page: 1,
    language: "hi",
  }),

  // Place, Date & Signatures
  p({
    key: "place",
    label: "Place",
    labelHi: "स्थान",
    x: 122,
    y: 640,
    w: 120,
    h: 18,
    fontSize: 10,
    page: 1,
    language: "hi",
  }),
  p({
    key: "date",
    label: "Date",
    labelHi: "तिथि",
    x: 122,
    y: 655,
    w: 120,
    h: 18,
    fontSize: 10,
    page: 1,
    language: "en",
  }),
  p({
    key: "applicant_signature",
    label: "Applicant Signature / Thumb Name",
    labelHi: "आवेदक का हस्ताक्षर/अंगूठा",
    x: 330,
    y: 660,
    w: 170,
    h: 18,
    fontSize: 9.5,
    page: 1,
    language: "hi",
  }),
  p({
    key: "identifier_signature",
    label: "Identifier Signature Name",
    labelHi: "पहचान कर्त्ता का हस्ताक्षर",
    x: 330,
    y: 704,
    w: 170,
    h: 18,
    fontSize: 9.5,
    page: 1,
    language: "hi",
  }),
];

export default function PensionPage() {
  const router = useRouter();
  const [typingLang, setTypingLang] = useState<"hi" | "en">("hi");
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activePlacement, setActivePlacement] = useState<Placement | null>(null);
  const [docWidth, setDocWidth] = useState(760);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  // Shortcut Ctrl+G to switch Hindi / English typing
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

  function setVal(key: string, val: string) {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  }

  // Realistic sample data
  function handleFillSample() {
    setValues({
      scheme_name: "इन्दिरा गाँधी राष्ट्रीय वृद्धावस्था पेंशन",
      applicant_name: "रामप्रसाद शर्मा",
      gender: "पुरुष",
      father_husband_name: "स्व. कन्हैयालाल शर्मा",
      address_village: "वार्ड नं. 4, सांगानेर",
      address_panchayat_ward: "ग्राम पंचायत सांगानेर",
      post_office: "सांगानेर",
      block_municipality: "सांगानेर",
      police_station: "सांगानेर सदर",
      sub_division: "जयपुर प्रथम",
      district: "जयपुर",
      caste_category: "सामान्य",
      age: "65 वर्ष",
      bpl_number: "BPL-2024-88492",
      annual_income: "48,000/-",
      disability_percent: "लागू नहीं",
      mobile_self: "9829012345",
      mobile_other: "सुनील (पुत्र) 9414012345",
      declaration_name: "रामप्रसाद शर्मा",
      declaration_district: "जयपुर",
      place: "जयपुर",
      date: "30/11/2026",
      applicant_signature: "रामप्रसाद शर्मा",
      identifier_signature: "महेश कुमार पटवारी",
    });
    setToast("नमूना डेटा भर दिया गया है");
  }

  function handleClear() {
    setValues({});
    setErrors({});
    setToast("फ़ॉर्म खाली कर दिया गया है");
  }

  async function handleSave() {
    setBusy(true);
    try {
      const res = await api.saveDraft({
        code: "7-c",
        values,
        notes: `पेंशन आवेदन - ${values.applicant_name || "अज्ञात"}`,
      });
      if (res.ok) {
        setSavedId((res.data as any).id);
        setToast("कियोस्क में सुरक्षित कर लिया गया है");
      } else {
        setToast("सेव करने में समस्या आई");
      }
    } catch {
      setToast("सर्वर त्रुटि: सहेज नहीं सके");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      {/* Top action toolbar - hidden during print */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[color:var(--color-line)] bg-white p-3 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.push("/operator/forms")}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[color:var(--color-line)] text-gray-600 hover:bg-gray-100 transition"
            title="वापस फ़ॉर्म सूची"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-900">
                7-c
              </span>
              <Badge tone="saffron">सामाजिक</Badge>
            </div>
            <h1 className="text-sm font-bold text-gray-900">
              सामाजिक सुरक्षा पेंशन आवेदन-पत्र (Social Security Pension Form)
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Hindi / English Typing Mode Toggle */}
          <button
            type="button"
            onClick={() => setTypingLang((l) => (l === "hi" ? "en" : "hi"))}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              typingLang === "hi"
                ? "border-amber-500 bg-amber-50 text-amber-900 shadow-xs"
                : "border-emerald-600 bg-emerald-700 text-white"
            }`}
            title="टाइपिंग भाषा बदलें (Ctrl+G)"
          >
            <Keyboard size={14} />
            <span>{typingLang === "hi" ? "IN हिंदी टाइपिंग" : "GB English"}</span>
          </button>

          {/* Zoom controls */}
          <div className="flex items-center rounded-lg border border-[color:var(--color-line)] bg-white">
            <button
              type="button"
              onClick={() => setDocWidth((w) => Math.max(500, w - 80))}
              className="p-1.5 text-gray-600 hover:bg-gray-100 transition"
              title="ज़ूम आउट"
            >
              <ZoomOut size={14} />
            </button>
            <span className="px-2 text-[11px] font-medium text-gray-600">
              {Math.round((docWidth / 612) * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setDocWidth((w) => Math.min(1000, w + 80))}
              className="p-1.5 text-gray-600 hover:bg-gray-100 transition"
              title="ज़ूम इन"
            >
              <ZoomIn size={14} />
            </button>
          </div>

          {/* Fill Sample */}
          <button
            type="button"
            onClick={handleFillSample}
            className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 transition"
            title="2-पेज का पूरा वास्तविक राजस्थान नमूना भरें"
          >
            <CheckCircle2 size={14} className="text-amber-600" />
            <span>नमूना भरें</span>
          </button>

          {/* Clear */}
          <button
            type="button"
            onClick={handleClear}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[color:var(--color-line)] bg-white text-gray-600 hover:bg-gray-100 transition"
            title="फ़ॉर्म खाली करें"
          >
            <RotateCcw size={14} />
          </button>

          {/* Save to Kiosk */}
          <button
            type="button"
            onClick={handleSave}
            disabled={busy}
            className="flex items-center gap-1.5 rounded-lg bg-[color:var(--color-pine)] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-90 transition disabled:opacity-50"
          >
            <Save size={14} />
            <span>{busy ? "सहेज रहे हैं..." : "Save"}</span>
          </button>

          {/* Print Button */}
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg bg-[color:var(--color-saffron)] px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[color:var(--color-saffron-deep)] transition"
          >
            <Printer size={15} />
            <span>प्रिंट निकालें (Print)</span>
          </button>
        </div>
      </div>

      {/* Helpful Hint banner */}
      <div className="no-print rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-2 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
        <span>
          ✍️ <strong>सीधे दस्तावेज़ पर भरें:</strong> दस्तावेज़ में बने खाली खानों या डॉटेड लाइनों पर क्लिक करके टाइप करें। (2 पेज: 1-आवेदन प्रपत्र, 2-अर्हता व पात्रता सारणी)
        </span>
        <span className="font-medium text-amber-950">
          {typingLang === "hi" ? "🔤 हिंदी मोड सक्रिय: अंग्रेज़ी में लिखें, Space दबाते ही देवनागरी होगा (Ctrl+G)" : "🔤 English Mode: Direct English text (Ctrl+G)"}
        </span>
      </div>

      {/* The Authentic 2-Page Government PDF Document with Interactive Field Overlay */}
      <div className="flex flex-col items-center">
        <PdfPreview
          src="/Pension-Form.pdf"
          placements={PENSION_PLACEMENTS}
          values={values}
          width={docWidth}
          interactive={true}
          onChange={setVal}
          errors={errors}
          renderAllPages={true}
          onFocusPlacement={(p) => setActivePlacement(p)}
          typingLang={typingLang}
        />
      </div>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
