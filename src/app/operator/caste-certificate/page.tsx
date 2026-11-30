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
    fontSize: 11.5,
    language: "hi",
    group: "general",
    required: false,
    uppercase: false,
    align: "left",
    ...item,
  };
}

// Exact box placements on Jaati Praman Patra (SC/ST) (A4 size: 595.32 x 841.92 pt)
const CASTE_PLACEMENTS: Placement[] = [
  // --- Page 1: Main Application & Patwar Report ---
  // Top Table
  p({ key: "aadhaar_no", label: "Aadhaar No.", labelHi: "आधार नम्बर", x: 302, y: 126, w: 134, h: 18, page: 1, language: "en" }),
  p({ key: "bhamashah_no", label: "Bhamashah / Jan Aadhaar No.", labelHi: "भामाशाह / जन आधार संख्या", x: 302, y: 146, w: 134, h: 18, page: 1, language: "en" }),

  // 1 & 2. Applicant & Guardian Name
  p({ key: "applicant_name", label: "Applicant Name", labelHi: "प्रार्थी का नाम", x: 226, y: 168, w: 211, h: 19, page: 1, language: "hi", required: true }),
  p({ key: "guardian_name", label: "Father Name", labelHi: "पिता का नाम", x: 226, y: 197, w: 211, h: 19, page: 1, language: "hi", required: true }),

  // 3. Addresses
  p({ key: "present_address", label: "Present Address", labelHi: "वर्तमान पता", x: 226, y: 225, w: 329, h: 25, page: 1, language: "hi" }),
  p({ key: "permanent_address", label: "Permanent Address", labelHi: "स्थाई पता", x: 226, y: 265, w: 330, h: 26, page: 1, language: "hi" }),

  // 4. Village, Tehsil, District
  p({ key: "village_city", label: "Village / City", labelHi: "गाँव / शहर", x: 149, y: 298, w: 99, h: 19, page: 1, language: "hi" }),
  p({ key: "tehsil", label: "Tehsil", labelHi: "तहसील", x: 305, y: 298, w: 99, h: 19, page: 1, language: "hi" }),
  p({ key: "district", label: "District", labelHi: "जिला", x: 456, y: 298, w: 99, h: 19, page: 1, language: "hi" }),

  // 5. DOB, Birth Place, Age
  p({ key: "dob", label: "Date of Birth", labelHi: "जन्म दिनांक", x: 150, y: 329, w: 132, h: 19, page: 1, language: "en" }),
  p({ key: "birth_place", label: "Birth Place", labelHi: "जन्म स्थान", x: 356, y: 329, w: 136, h: 19, page: 1, language: "hi" }),
  p({ key: "age", label: "Age", labelHi: "उम्र", x: 522, y: 329, w: 33, h: 19, page: 1, language: "en" }),

  // 6. Gender & Marital Status Checkboxes
  p({ key: "gender_male", type: "checkbox", label: "Male", labelHi: "पुरूष", x: 148, y: 362, w: 23, h: 19, page: 1 }),
  p({ key: "gender_female", type: "checkbox", label: "Female", labelHi: "महिला", x: 218, y: 362, w: 23, h: 19, page: 1 }),
  p({ key: "marital_married", type: "checkbox", label: "Married", labelHi: "विवाहित", x: 394, y: 362, w: 23, h: 19, page: 1 }),
  p({ key: "marital_unmarried", type: "checkbox", label: "Unmarried", labelHi: "अविवाहित", x: 478, y: 362, w: 23, h: 19, page: 1 }),

  // 7. Religion, Caste, Subcaste (Applicant)
  p({ key: "religion_applicant", label: "Applicant Religion", labelHi: "धर्म (आवेदक)", x: 149, y: 395, w: 93, h: 19, page: 1, language: "hi" }),
  p({ key: "caste_category", label: "Caste Category", labelHi: "जाति (SC/ST)", x: 286, y: 395, w: 112, h: 19, page: 1, language: "hi" }),
  p({ key: "subcaste_applicant", label: "Applicant Subcaste", labelHi: "उपजाति (आवेदक)", x: 456, y: 395, w: 99, h: 19, page: 1, language: "hi" }),

  // 8. Religion, Caste, Subcaste (Father)
  p({ key: "religion_father", label: "Father Religion", labelHi: "धर्म (पिता का)", x: 149, y: 424, w: 93, h: 19, page: 1, language: "hi" }),
  p({ key: "caste_father", label: "Father Caste", labelHi: "जाति (पिता की)", x: 286, y: 424, w: 112, h: 19, page: 1, language: "hi" }),
  p({ key: "subcaste_father", label: "Father Subcaste", labelHi: "उपजाति (पिता की)", x: 456, y: 424, w: 99, h: 19, page: 1, language: "hi" }),

  // 9. Caste mentioned in education
  p({ key: "education_caste", label: "Caste/Religion in Education", labelHi: "शिक्षा/व्यवसाय में जाति-धर्म", x: 414, y: 448, w: 140, h: 19, page: 1, language: "hi" }),

  // 10. Bonafide Resident Checkboxes
  p({ key: "resident_yes", type: "checkbox", label: "Resident: Yes", labelHi: "मूल निवासी: हाँ", x: 374, y: 470, w: 23, h: 19, page: 1 }),
  p({ key: "resident_no", type: "checkbox", label: "Resident: No", labelHi: "मूल निवासी: नहीं", x: 440, y: 473, w: 23, h: 19, page: 1 }),

  // 11. Mobile Number
  p({ key: "mobile_no", label: "Mobile No.", labelHi: "मोबाईल नम्बर", x: 153, y: 492, w: 148, h: 19, page: 1, language: "en" }),

  // Declaration
  p({ key: "declaration_date", label: "Declaration Date", labelHi: "दिनांक", x: 85, y: 568, w: 133, h: 19, page: 1, language: "en" }),
  p({ key: "declaration_place", label: "Declaration Place", labelHi: "स्थान", x: 85, y: 595, w: 133, h: 18, page: 1, language: "hi" }),

  // Patwar Report (हलका पटवार जाँच रिपोर्ट)
  p({ key: "patwar_applicant", label: "Patwar Report: Applicant", labelHi: "पटवारी रिपोर्ट: आवेदक का नाम", x: 428, y: 647, w: 124, h: 19, page: 1, language: "hi" }),
  p({ key: "patwar_father", label: "Patwar Report: Father", labelHi: "पटवारी रिपोर्ट: पिता का नाम", x: 103, y: 676, w: 153, h: 19, page: 1, language: "hi" }),
  p({ key: "patwar_resident", label: "Patwar Report: Resident", labelHi: "पटवारी रिपोर्ट: निवासी", x: 298, y: 676, w: 253, h: 19, page: 1, language: "hi" }),
  p({ key: "patwar_subcaste", label: "Patwar Report: Subcaste", labelHi: "पटवारी रिपोर्ट: उपजाति", x: 298, y: 706, w: 150, h: 19, page: 1, language: "hi" }),
  p({ key: "patwar_ration_card", label: "Patwar Report: Ration Card No.", labelHi: "राशन कार्ड नम्बर", x: 162, y: 734, w: 213, h: 19, page: 1, language: "en" }),
  p({ key: "patwar_date", label: "Patwar Report: Date", labelHi: "पटवारी रिपोर्ट: दिनांक", x: 420, y: 734, w: 133, h: 19, page: 1, language: "en" }),

  // --- Page 2: Gawah (Witness) Statements ---
  // Gawah 1
  p({ key: "gawah1_name", label: "Witness 1 Name", labelHi: "गवाह 1: नाम", x: 56, y: 90, w: 212, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah1_father", label: "Witness 1 Father", labelHi: "गवाह 1: पिता का नाम", x: 344, y: 90, w: 211, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah1_resident", label: "Witness 1 Resident", labelHi: "गवाह 1: निवासी", x: 77, y: 120, w: 478, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah1_dept", label: "Witness 1 Department", labelHi: "गवाह 1: विभाग का नाम", x: 109, y: 149, w: 175, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah1_post", label: "Witness 1 Designation", labelHi: "गवाह 1: पद", x: 320, y: 149, w: 175, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah1_app_name", label: "Witness 1: Applicant Name", labelHi: "गवाह 1: प्रार्थी का नाम", x: 109, y: 209, w: 184, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah1_app_father", label: "Witness 1: Applicant Father", labelHi: "गवाह 1: प्रार्थी के पिता", x: 367, y: 208, w: 188, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah1_app_resident", label: "Witness 1: Applicant Resident", labelHi: "गवाह 1: प्रार्थी निवासी", x: 77, y: 237, w: 478, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah1_subcaste", label: "Witness 1: Applicant Subcaste", labelHi: "गवाह 1: प्रार्थी उपजाति", x: 372, y: 268, w: 131, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah1_date", label: "Witness 1 Date", labelHi: "गवाह 1 दिनांक", x: 95, y: 395, w: 130, h: 19, page: 2, language: "en" }),

  // Gawah 2
  p({ key: "gawah2_name", label: "Witness 2 Name", labelHi: "गवाह 2: नाम", x: 56, y: 384, w: 212, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah2_father", label: "Witness 2 Father", labelHi: "गवाह 2: पिता का नाम", x: 344, y: 384, w: 211, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah2_resident", label: "Witness 2 Resident", labelHi: "गवाह 2: निवासी", x: 77, y: 413, w: 478, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah2_dept", label: "Witness 2 Department", labelHi: "गवाह 2: विभाग का नाम", x: 109, y: 442, w: 175, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah2_post", label: "Witness 2 Designation", labelHi: "गवाह 2: पद", x: 320, y: 442, w: 175, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah2_app_name", label: "Witness 2: Applicant Name", labelHi: "गवाह 2: प्रार्थी का नाम", x: 109, y: 502, w: 184, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah2_app_father", label: "Witness 2: Applicant Father", labelHi: "गवाह 2: प्रार्थी के पिता", x: 367, y: 501, w: 188, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah2_app_resident", label: "Witness 2: Applicant Resident", labelHi: "गवाह 2: प्रार्थी निवासी", x: 77, y: 530, w: 478, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah2_subcaste", label: "Witness 2: Applicant Subcaste", labelHi: "गवाह 2: प्रार्थी उपजाति", x: 371, y: 560, w: 134, h: 19, page: 2, language: "hi" }),
  p({ key: "gawah2_date", label: "Witness 2 Date", labelHi: "गवाह 2 दिनांक", x: 95, y: 745, w: 130, h: 19, page: 2, language: "en" }),

  // --- Page 3: Applicant Affidavit (शपथ-पत्र) ---
  p({ key: "shapath_name", label: "Affidavit Name", labelHi: "शपथकर्ता: नाम", x: 55, y: 80, w: 212, h: 19, page: 3, language: "hi" }),
  p({ key: "shapath_father", label: "Affidavit Father", labelHi: "शपथकर्ता: पिता का नाम", x: 344, y: 80, w: 212, h: 19, page: 3, language: "hi" }),
  p({ key: "shapath_resident", label: "Affidavit Resident", labelHi: "शपथकर्ता: निवासी", x: 78, y: 110, w: 478, h: 19, page: 3, language: "hi" }),
  p({ key: "shapath_village", label: "Affidavit Village / City", labelHi: "शपथकर्ता: गाँव / शहर", x: 98, y: 138, w: 125, h: 19, page: 3, language: "hi" }),
  p({ key: "shapath_tehsil", label: "Affidavit Tehsil", labelHi: "शपथकर्ता: तहसील", x: 270, y: 139, w: 126, h: 19, page: 3, language: "hi" }),
  p({ key: "shapath_district", label: "Affidavit District", labelHi: "शपथकर्ता: जिला", x: 431, y: 139, w: 125, h: 19, page: 3, language: "hi" }),
  p({ key: "shapath_caste", label: "Affidavit Caste / Subcaste", labelHi: "शपथकर्ता: जाति / उपजाति", x: 438, y: 188, w: 118, h: 19, page: 3, language: "hi" }),
  p({ key: "shapath_date", label: "Affidavit Date", labelHi: "शपथपत्र: दिनांक", x: 95, y: 700, w: 130, h: 19, page: 3, language: "en" }),
];

export default function CasteCertificatePage() {
  const router = useRouter();
  const [typingLang, setTypingLang] = useState<"hi" | "en">("hi");
  const [values, setValues] = useState<Record<string, string>>({
    gender_male: "true",
    gender_female: "false",
    marital_married: "true",
    marital_unmarried: "false",
    resident_yes: "true",
    resident_no: "false",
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
    // Handle mutual exclusivity for checkboxes
    if (key === "gender_male" && val === "true") {
      setValues((p) => ({ ...p, gender_male: "true", gender_female: "false" }));
      return;
    }
    if (key === "gender_female" && val === "true") {
      setValues((p) => ({ ...p, gender_male: "false", gender_female: "true" }));
      return;
    }
    if (key === "marital_married" && val === "true") {
      setValues((p) => ({ ...p, marital_married: "true", marital_unmarried: "false" }));
      return;
    }
    if (key === "marital_unmarried" && val === "true") {
      setValues((p) => ({ ...p, marital_married: "false", marital_unmarried: "true" }));
      return;
    }
    if (key === "resident_yes" && val === "true") {
      setValues((p) => ({ ...p, resident_yes: "true", resident_no: "false" }));
      return;
    }
    if (key === "resident_no" && val === "true") {
      setValues((p) => ({ ...p, resident_yes: "false", resident_no: "true" }));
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
      aadhaar_no: "982912345678",
      bhamashah_no: "1098765432",
      applicant_name: "दिनेश कुमार मेघवाल",
      guardian_name: "श्री मोहनलाल मेघवाल",
      present_address: "मकान नं. 12, मेघवाल बस्ती, ग्राम रामपुरा",
      permanent_address: "तहसील बस्सी, जिला जयपुर (राजस्थान) - 303301",
      village_city: "रामपुरा",
      tehsil: "बस्सी",
      district: "जयपुर",
      dob: "15/07/1998",
      birth_place: "जयपुर",
      age: "26",
      gender_male: "true",
      gender_female: "false",
      marital_married: "true",
      marital_unmarried: "false",
      religion_applicant: "हिन्दू",
      caste_category: "अनुसूचित जाति",
      subcaste_applicant: "मेघवाल",
      religion_father: "हिन्दू",
      caste_father: "अनुसूचित जाति",
      subcaste_father: "मेघवाल",
      education_caste: "मेघवाल (अनुसूचित जाति)",
      resident_yes: "true",
      resident_no: "false",
      mobile_no: "9829123456",
      declaration_date: "30/11/2026",
      declaration_place: "बस्सी, जयपुर",
      patwar_applicant: "दिनेश कुमार मेघवाल",
      patwar_father: "श्री मोहनलाल मेघवाल",
      patwar_resident: "रामपुरा, बस्सी, जयपुर",
      patwar_subcaste: "मेघवाल",
      patwar_ration_card: "RJ-02-123456",
      patwar_date: "30/11/2026",
      // Gawah 1
      gawah1_name: "सुरेश चंद शर्मा",
      gawah1_father: "श्री राधेश्याम शर्मा",
      gawah1_resident: "ग्राम रामपुरा, तहसील बस्सी, जयपुर",
      gawah1_dept: "शिक्षा विभाग (रा.उ.मा.वि.)",
      gawah1_post: "प्रधानाचार्य",
      gawah1_app_name: "दिनेश कुमार मेघवाल",
      gawah1_app_father: "श्री मोहनलाल मेघवाल",
      gawah1_app_resident: "ग्राम रामपुरा, बस्सी, जयपुर",
      gawah1_subcaste: "मेघवाल",
      gawah1_date: "30/11/2026",
      // Gawah 2
      gawah2_name: "कैलाश नारायण वर्मा",
      gawah2_father: "श्री बद्री प्रसाद वर्मा",
      gawah2_resident: "ग्राम पंचायत रामपुरा, बस्सी, जयपुर",
      gawah2_dept: "पंचायती राज विभाग",
      gawah2_post: "सरपंच",
      gawah2_app_name: "दिनेश कुमार मेघवाल",
      gawah2_app_father: "श्री मोहनलाल मेघवाल",
      gawah2_app_resident: "ग्राम रामपुरा, बस्सी, जयपुर",
      gawah2_subcaste: "मेघवाल",
      gawah2_date: "30/11/2026",
      // Shapath
      shapath_name: "दिनेश कुमार मेघवाल",
      shapath_father: "श्री मोहनलाल मेघवाल",
      shapath_resident: "ग्राम रामपुरा, तहसील बस्सी, जयपुर",
      shapath_village: "रामपुरा",
      shapath_tehsil: "बस्सी",
      shapath_district: "जयपुर",
      shapath_caste: "मेघवाल",
      shapath_date: "30/11/2026",
    });
    setToast("जाति प्रमाण-पत्र का नमूना डेटा भर दिया गया है (Sample data filled)");
  }

  function handleClear() {
    setValues({
      gender_male: "true",
      gender_female: "false",
      marital_married: "true",
      marital_unmarried: "false",
      resident_yes: "true",
      resident_no: "false",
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
          formCode: "2-a",
          values,
          customerName: values.applicant_name || "दिनेश कुमार मेघवाल",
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
              <span className="badge badge-saffron font-mono">2-a</span>
              <Badge tone="pine">जाति प्रमाण पत्र</Badge>
              {savedId && <Badge tone="pine">Saved</Badge>}
            </div>
            <h1 className="hindi text-base font-bold leading-tight">
              जाति प्रमाण-पत्र हेतु आवेदन-पत्र (Jaati Praman Patra - SC/ST)
            </h1>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Language Typing Mode Switch */}
          <div className="flex items-center rounded-lg border border-amber-300 bg-amber-50/90 p-0.5 shadow-xs">
            <button
              type="button"
              onClick={() => setTypingLang("hi")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                typingLang === "hi"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "text-amber-900 hover:bg-amber-200/50"
              }`}
              title="हिंदी टाइपिंग: अंग्रेजी में लिखें, सुझाव चुनें या Space दबाएं (Ctrl+G)"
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
            <span className="font-mono text-[11px] text-gray-600 px-1">{Math.round((docWidth / 612) * 100)}%</span>
            <button
              type="button"
              onClick={() => setDocWidth((w) => Math.min(1000, w + 60))}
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
          दस्तावेज़ में बने खानों पर क्लिक करके टाइप करें।
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-amber-800 font-medium shrink-0">
          <Keyboard size={13} />
          {typingLang === "hi" ? (
            <span>हिंदी मोड सक्रिय: टाइप करने पर शुद्ध सुझाव ड्रॉपडाउन आएगा (Ctrl+G)</span>
          ) : (
            <span>English Mode: Direct English text (Ctrl+G)</span>
          )}
        </div>
      </div>

      {/* The Authentic 3-Page Government PDF Document with Interactive Field Overlay */}
      <div className="flex flex-col items-center">
        <PdfPreview
          src="/Jaati%20Praman%20Patra%20(Caste).pdf"
          placements={CASTE_PLACEMENTS}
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
