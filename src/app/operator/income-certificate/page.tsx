"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Printer, Save, CheckCircle2, RotateCcw, ZoomIn, ZoomOut, Languages, Keyboard } from "lucide-react";
import PdfPreview from "@/components/PdfPreview";
import { transliterate } from "@/lib/transliterate";
import { api } from "@/lib/api";
import { Toast, Badge, Button } from "@/components/ui";
import type { Placement } from "@/lib/types";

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
    fontSize: 12,
    language: "hi",
    group: "general",
    required: false,
    uppercase: false,
    align: "left",
    ...item,
  };
}

// Exact baseline-aligned placements on Aay Praman Patra (Letter size: 612 x 792 pt)
const INCOME_PLACEMENTS: Placement[] = [
  // --- Page 1 ---
  // 1. Service Type checkboxes (ग्रामीण / नगरीय)
  p({ key: "service_type_gramin", type: "checkbox", label: "Rural", labelHi: "ग्रामीण", x: 270, y: 64, w: 72, h: 22, page: 1 }),
  p({ key: "service_type_nagariya", type: "checkbox", label: "Urban", labelHi: "नगरीय", x: 344, y: 64, w: 72, h: 22, page: 1 }),

  // 2. Applicant Name (label ends at 140.0, dots start at 146.2, input at 152)
  p({ key: "applicant_name", type: "text", label: "Applicant Name", labelHi: "प्रार्थी का नाम", x: 152, y: 88, w: 412, h: 20, page: 1, language: "hi", required: true }),

  // 3. Father / Husband / Guardian Name (label ends at 193.7, dots start at 200.2, input at 208)
  p({ key: "guardian_name", type: "text", label: "Father/Husband/Guardian Name", labelHi: "पिता/पति/संरक्षक का नाम", x: 208, y: 117, w: 356, h: 20, page: 1, language: "hi", required: true }),

  // 4. Mother Name (label ends at 140.0, dots start at 146.5, input at 152)
  p({ key: "mother_name", type: "text", label: "Mother Name", labelHi: "माता का नाम", x: 152, y: 152, w: 412, h: 20, page: 1, language: "hi" }),

  // 5(क) House No & Mobile
  p({ key: "house_no", type: "text", label: "House No.", labelHi: "मकान नम्बर", x: 148, y: 208, w: 120, h: 20, page: 1, language: "en" }),
  p({ key: "mobile_no", type: "text", label: "Mobile No.", labelHi: "मोबाईल नम्बर", x: 355, y: 208, w: 207, h: 20, page: 1, language: "en" }),

  // 5(ख) Mohalla / Post (label ends at 142.6, input at 156)
  p({ key: "mohalla_post", type: "text", label: "Mohalla / Post", labelHi: "मौहल्ला/पोस्ट", x: 156, y: 238, w: 406, h: 20, page: 1, language: "hi" }),

  // 5(ग) District & 5(घ) Tehsil
  p({ key: "janpad", type: "text", label: "District / Janpad", labelHi: "जनपद", x: 122, y: 269, w: 185, h: 20, page: 1, language: "hi" }),
  p({ key: "tehsil", type: "text", label: "Tehsil", labelHi: "तहसील", x: 378, y: 269, w: 184, h: 20, page: 1, language: "hi" }),

  // 5(ङ) Village Name (label ends at 180.4, input at 196)
  p({ key: "village_name", type: "text", label: "Village Name (Hindi)", labelHi: "ग्राम का नाम (हिंदी में)", x: 196, y: 297, w: 366, h: 20, page: 1, language: "hi" }),

  // 6. Permanent Address (Line 1 & Line 2)
  p({ key: "permanent_address_1", type: "text", label: "Permanent Address (Line 1)", labelHi: "स्थाई पता (पंक्ति 1)", x: 138, y: 325, w: 424, h: 20, page: 1, language: "hi" }),
  p({ key: "permanent_address_2", type: "text", label: "Permanent Address (Line 2)", labelHi: "स्थाई पता (पंक्ति 2)", x: 88, y: 346, w: 474, h: 20, page: 1, language: "hi" }),

  // 7. Occupation (label ends at 118.1, input at 130)
  p({ key: "occupation", type: "text", label: "Occupation", labelHi: "व्यवसाय", x: 130, y: 376, w: 432, h: 20, page: 1, language: "hi" }),

  // 8. Family Members Table (5 rows x 3 input columns)
  // Row 1 (top 477, h 25.5)
  p({ key: "member_1_name", type: "text", label: "Member 1 Name", labelHi: "सदस्य 1 का नाम", x: 112, y: 477, w: 163, h: 25.5, page: 1, language: "hi" }),
  p({ key: "member_1_occ", type: "text", label: "Member 1 Occupation", labelHi: "सदस्य 1 व्यवसाय", x: 277, y: 477, w: 137, h: 25.5, page: 1, language: "hi" }),
  p({ key: "member_1_inc", type: "text", label: "Member 1 Income", labelHi: "सदस्य 1 आय (वार्षिक)", x: 416, y: 477, w: 136, h: 25.5, page: 1, language: "en" }),

  // Row 2 (top 503, h 25.5)
  p({ key: "member_2_name", type: "text", label: "Member 2 Name", labelHi: "सदस्य 2 का नाम", x: 112, y: 503, w: 163, h: 25.5, page: 1, language: "hi" }),
  p({ key: "member_2_occ", type: "text", label: "Member 2 Occupation", labelHi: "सदस्य 2 व्यवसाय", x: 277, y: 503, w: 137, h: 25.5, page: 1, language: "hi" }),
  p({ key: "member_2_inc", type: "text", label: "Member 2 Income", labelHi: "सदस्य 2 आय (वार्षिक)", x: 416, y: 503, w: 136, h: 25.5, page: 1, language: "en" }),

  // Row 3 (top 529, h 25.5)
  p({ key: "member_3_name", type: "text", label: "Member 3 Name", labelHi: "सदस्य 3 का नाम", x: 112, y: 529, w: 163, h: 25.5, page: 1, language: "hi" }),
  p({ key: "member_3_occ", type: "text", label: "Member 3 Occupation", labelHi: "सदस्य 3 व्यवसाय", x: 277, y: 529, w: 137, h: 25.5, page: 1, language: "hi" }),
  p({ key: "member_3_inc", type: "text", label: "Member 3 Income", labelHi: "सदस्य 3 आय (वार्षिक)", x: 416, y: 529, w: 136, h: 25.5, page: 1, language: "en" }),

  // Row 4 (top 555, h 25.5)
  p({ key: "member_4_name", type: "text", label: "Member 4 Name", labelHi: "सदस्य 4 का नाम", x: 112, y: 555, w: 163, h: 25.5, page: 1, language: "hi" }),
  p({ key: "member_4_occ", type: "text", label: "Member 4 Occupation", labelHi: "सदस्य 4 व्यवसाय", x: 277, y: 555, w: 137, h: 25.5, page: 1, language: "hi" }),
  p({ key: "member_4_inc", type: "text", label: "Member 4 Income", labelHi: "सदस्य 4 आय (वार्षिक)", x: 416, y: 555, w: 136, h: 25.5, page: 1, language: "en" }),

  // Row 5 (top 581, h 26.5)
  p({ key: "member_5_name", type: "text", label: "Member 5 Name", labelHi: "सदस्य 5 का नाम", x: 112, y: 581, w: 163, h: 26.5, page: 1, language: "hi" }),
  p({ key: "member_5_occ", type: "text", label: "Member 5 Occupation", labelHi: "सदस्य 5 व्यवसाय", x: 277, y: 581, w: 137, h: 26.5, page: 1, language: "hi" }),
  p({ key: "member_5_inc", type: "text", label: "Member 5 Income", labelHi: "सदस्य 5 आय (वार्षिक)", x: 416, y: 581, w: 136, h: 26.5, page: 1, language: "en" }),

  // 9. Categories
  p({ key: "unskilled_income", type: "text", label: "Unskilled Labour Income", labelHi: "9.1 अकुशल भूमिहीन मजदूर आय रु.", x: 315, y: 649, w: 247, h: 20, page: 1, language: "en" }),
  p({ key: "skilled_income", type: "text", label: "Skilled Labour Income", labelHi: "9.2 कुशल मजदूर आय रु.", x: 295, y: 678, w: 267, h: 20, page: 1, language: "en" }),
  p({ key: "agri_village", type: "text", label: "Agri Village", labelHi: "9.3 ग्राम", x: 212, y: 706, w: 82, h: 20, page: 1, language: "hi" }),
  p({ key: "agri_area", type: "text", label: "Agri Area (Hectares)", labelHi: "क्षेत्रफल (हे०)", x: 372, y: 706, w: 80, h: 20, page: 1, language: "en" }),
  p({ key: "agri_income", type: "text", label: "Agri Income", labelHi: "आय रु.", x: 504, y: 706, w: 62, h: 20, page: 1, language: "en" }),

  // --- Page 2 ---
  p({ key: "pension_income", type: "text", label: "Pension Income", labelHi: "9.4 पेंशन से आय रु.", x: 158, y: 38, w: 220, h: 20, page: 2, language: "en" }),
  p({ key: "service_income", type: "text", label: "Service Income", labelHi: "9.5 सेवायोजन से आय रु.", x: 358, y: 67, w: 204, h: 20, page: 2, language: "en" }),
  p({ key: "business_income", type: "text", label: "Business Income", labelHi: "9.6 निजी व्यवसाय से आय रु.", x: 335, y: 115, w: 227, h: 20, page: 2, language: "en" }),
  p({ key: "other_income", type: "text", label: "Other Sources Income", labelHi: "9.7 अन्य स्रोतों से आय रु.", x: 172, y: 144, w: 208, h: 20, page: 2, language: "en" }),
  p({ key: "total_income", type: "text", label: "Total Annual Family Income", labelHi: "10. परिवार की कुल वार्षिक आय रु.", x: 228, y: 172, w: 212, h: 20, page: 2, language: "en" }),
  p({ key: "purpose", type: "text", label: "Purpose of Certificate", labelHi: "11. प्रमाण पत्र बनवाने का कारण", x: 208, y: 200, w: 354, h: 20, page: 2, language: "hi" }),
];

export default function AayPramanPatraPage() {
  const router = useRouter();
  const [typingLang, setTypingLang] = useState<"hi" | "en">("hi");
  const [values, setValues] = useState<Record<string, string>>({
    service_type_gramin: "true",
    service_type_nagariya: "false",
  });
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
    if (key === "service_type_gramin" && val === "true") {
      setValues((p) => ({ ...p, service_type_gramin: "true", service_type_nagariya: "false" }));
      return;
    }
    if (key === "service_type_nagariya" && val === "true") {
      setValues((p) => ({ ...p, service_type_gramin: "false", service_type_nagariya: "true" }));
      return;
    }
    setValues((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function handleFillSample() {
    setValues({
      service_type_gramin: "true",
      service_type_nagariya: "false",
      applicant_name: "रमेश कुमार शर्मा",
      guardian_name: "श्री रामलाल शर्मा",
      mother_name: "श्रीमती कमला देवी",
      house_no: "45-B",
      mobile_no: "9829012345",
      mohalla_post: "पोस्ट-बस्सी",
      janpad: "जयपुर",
      tehsil: "बस्सी",
      village_name: "रामपुरा",
      permanent_address_1: "मकान नं. 45-B, मुख्य बाजार, ग्राम रामपुरा",
      permanent_address_2: "तहसील बस्सी, जिला जयपुर (राजस्थान) - 303301",
      occupation: "खेती एवं मजदूरी",
      member_1_name: "रमेश कुमार शर्मा",
      member_1_occ: "खेती",
      member_1_inc: "35,000",
      member_2_name: "श्रीमती सुनीता देवी",
      member_2_occ: "गृहिणी",
      member_2_inc: "0",
      member_3_name: "अमित शर्मा",
      member_3_occ: "छात्र",
      member_3_inc: "0",
      member_4_name: "",
      member_4_occ: "",
      member_4_inc: "",
      member_5_name: "",
      member_5_occ: "",
      member_5_inc: "",
      unskilled_income: "25,000",
      skilled_income: "",
      agri_village: "रामपुरा",
      agri_area: "1.5",
      agri_income: "35,000",
      pension_income: "",
      service_income: "",
      business_income: "",
      other_income: "",
      total_income: "60,000",
      purpose: "छात्रवृत्ति एवं सरकारी योजना आवेदन हेतु",
    });
    setToast("नमूना डेटा भर दिया गया है (Sample data filled)");
  }

  function handleClear() {
    setValues({
      service_type_gramin: "false",
      service_type_nagariya: "false",
    });
    setErrors({});
    setToast("फ़ॉर्म साफ़ कर दिया गया है");
  }

  async function handleSave() {
    if (!values.applicant_name) {
      setErrors({ applicant_name: "प्रार्थी का नाम आवश्यक है" });
      setToast("कृपया प्रार्थी का नाम दर्ज करें");
      return;
    }
    setBusy(true);
    try {
      const res = await api<{ id: string }>("/api/submissions", {
        body: {
          formCode: "1-a",
          values,
          customerName: values.applicant_name || "रमेश कुमार",
        },
      });
      setSavedId(res.id);
      setToast("फ़ॉर्म सफलतापूर्वक सहेज लिया गया (Saved to Kiosk)");
    } catch (e: any) {
      setToast(e?.message ?? "फ़ॉर्म सहेजने में त्रुटि");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 pb-16">
      {/* Top sticky action toolbar (Hidden when printing) */}
      <div className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[color:var(--color-line)] bg-white/95 p-3.5 shadow-sm backdrop-blur">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/operator/forms")}
            className="rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-card)] p-2 text-[color:var(--color-ink-soft)] hover:bg-[color:var(--color-cream)] transition cursor-pointer"
            title="Back to Form Library"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="badge badge-saffron font-mono">1-a</span>
              <Badge tone="pine">आय और जाति</Badge>
              {savedId && <Badge tone="pine">Saved</Badge>}
            </div>
            <h1 className="hindi text-base font-bold leading-tight">
              आय प्रमाण-पत्र हेतु आवेदन-पत्र (Aay Praman Patra)
            </h1>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Language Typing Mode Switch (Red box in user's screenshot) */}
          <div className="flex items-center rounded-lg border border-amber-300 bg-amber-50/90 p-0.5 shadow-xs">
            <button
              type="button"
              onClick={() => setTypingLang("hi")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                typingLang === "hi"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "text-amber-900 hover:bg-amber-200/50"
              }`}
              title="हिंदी टाइपिंग: अंग्रेजी में लिखें, स्पेस दबाते ही हिंदी हो जाएगा (Ctrl+G)"
            >
              <span>🇮🇳 हिंदी टाइपिंग</span>
              {typingLang === "hi" && <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />}
            </button>
            <button
              type="button"
              onClick={() => setTypingLang("en")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                typingLang === "en"
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-200/60"
              }`}
              title="English typing mode (Ctrl+G)"
            >
              <span>🇬🇧 English</span>
            </button>
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-xs">
            <button
              type="button"
              onClick={() => setDocWidth((w) => Math.max(580, w - 60))}
              className="p-1 hover:text-black text-gray-500 rounded cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut size={14} />
            </button>
            <span className="px-1 font-mono text-[11px] text-gray-600 font-medium">
              {Math.round((docWidth / 612) * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setDocWidth((w) => Math.min(960, w + 60))}
              className="p-1 hover:text-black text-gray-500 rounded cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleFillSample}
            className="btn btn-soft !py-1.5 !px-2.5 text-xs cursor-pointer"
            title="नमूना डेटा भरें"
          >
            <CheckCircle2 size={13} className="text-amber-600" /> नमूना भरें
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="btn btn-soft !py-1.5 !px-2 text-xs text-gray-600 cursor-pointer"
            title="साफ़ करें"
          >
            <RotateCcw size={13} />
          </button>

          <Button
            variant="pine"
            onClick={handleSave}
            disabled={busy}
            className="!py-1.5 !px-3.5 text-xs cursor-pointer"
          >
            <Save size={14} /> {busy ? "Saving…" : "Save"}
          </Button>

          <Button
            onClick={() => window.print()}
            className="!py-1.5 !px-4 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs cursor-pointer"
          >
            <Printer size={15} /> प्रिंट निकालें (Print)
          </Button>
        </div>
      </div>

      {/* Helper Banner on Screen */}
      <div className="no-print mx-auto max-w-3xl flex items-center justify-between gap-3 px-4 py-2 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950">
        <div>
          <span className="font-bold text-amber-900">✍️ सीधे दस्तावेज़ पर भरें:</span>{" "}
          दस्तावेज़ में बने खाली खानों या डॉटेड लाइनों पर क्लिक करके टाइप करें।
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-amber-800 font-medium shrink-0">
          <Keyboard size={13} />
          {typingLang === "hi" ? (
            <span>हिंदी मोड सक्रिय: अंग्रेजी में लिखें, <b>Space</b> दबाते ही देवनागरी होगा</span>
          ) : (
            <span>English Mode: Direct English text</span>
          )}
          <span className="opacity-60">(Ctrl+G)</span>
        </div>
      </div>

      {/* The Authentic 2-Page Government PDF Document with Interactive Field Overlay */}
      <div className="flex flex-col items-center">
        <PdfPreview
          src="/Aay%20Praman%20Patra%20(Income).pdf"
          placements={INCOME_PLACEMENTS}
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
