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

// Exact coordinate placements on Mool Niwas Form (A4 size: 595.01 x 841.97 pt)
export const MOOL_NIWAS_PLACEMENTS: Placement[] = [
  // ================= PAGE 1: Main Application Form =================
  // Top Table: Aadhaar & Jan Aadhaar
  p({ key: "aadhaar_no", label: "Aadhaar No", labelHi: "आवेदक का आधार नंबर", x: 265, y: 55, w: 182, h: 14, page: 1, language: "en" }),
  p({ key: "bhamashah_no", label: "Jan Aadhaar / Bhamashah", labelHi: "भामाशाह / जन आधार संख्या", x: 265, y: 69, w: 182, h: 14, page: 1, language: "en" }),

  // 1 to 8: General Details
  p({ key: "applicant_name", label: "Applicant Name", labelHi: "1. प्रार्थी का नाम", x: 198, y: 94, w: 162, h: 18, page: 1, language: "hi", required: true }),
  p({ key: "father_husband_name", label: "Father / Husband Name", labelHi: "2. पिता/पति का नाम", x: 198, y: 116, w: 162, h: 18, page: 1, language: "hi", required: true }),
  p({ key: "present_address_1", label: "Present Address Line 1", labelHi: "3. वर्तमान स्थायी पता (पंक्ति 1)", x: 198, y: 136, w: 174, h: 18, page: 1, language: "hi" }),
  p({ key: "present_address_2", label: "Present Address Line 2", labelHi: "3. वर्तमान स्थायी पता (पंक्ति 2)", x: 198, y: 156, w: 150, h: 18, page: 1, language: "hi" }),
  p({ key: "native_place", label: "Father Native Place", labelHi: "4. पिता/पति का मूल स्थान", x: 198, y: 176, w: 155, h: 18, page: 1, language: "hi" }),
  p({ key: "occupation", label: "Occupation", labelHi: "5. पिता/पति का व्यवसाय", x: 198, y: 196, w: 162, h: 18, page: 1, language: "hi" }),
  p({ key: "occupation_address_1", label: "Occupation Address Line 1", labelHi: "6. व्यवसाय का पता (पंक्ति 1)", x: 198, y: 216, w: 164, h: 18, page: 1, language: "hi" }),
  p({ key: "occupation_address_2", label: "Occupation Address Line 2", labelHi: "6. व्यवसाय का पता (पंक्ति 2)", x: 198, y: 230, w: 164, h: 18, page: 1, language: "hi" }),
  p({ key: "birth_place", label: "Birth Place", labelHi: "7. जन्म स्थान", x: 198, y: 243, w: 164, h: 18, page: 1, language: "hi" }),
  p({ key: "dob", label: "Date of Birth", labelHi: "8. जन्म दिनांक", x: 198, y: 257, w: 160, h: 18, page: 1, language: "en" }),

  // 9: Education Table
  p({ key: "edu_1to9_school", label: "Class 1-9 School", labelHi: "कक्षा 1 से 9 संस्थान", x: 161, y: 297, w: 147, h: 18, page: 1, language: "hi" }),
  p({ key: "edu_1to9_place", label: "Class 1-9 Place", labelHi: "कक्षा 1 से 9 स्थान", x: 323, y: 297, w: 47, h: 18, page: 1, language: "hi" }),
  p({ key: "edu_10th_school", label: "10th School", labelHi: "10वीं संस्थान", x: 161, y: 311, w: 147, h: 18, page: 1, language: "hi" }),
  p({ key: "edu_10th_place", label: "10th Place", labelHi: "10वीं स्थान", x: 323, y: 311, w: 47, h: 18, page: 1, language: "hi" }),
  p({ key: "edu_12th_school", label: "12th School", labelHi: "12वीं संस्थान", x: 161, y: 324, w: 147, h: 18, page: 1, language: "hi" }),
  p({ key: "edu_12th_place", label: "12th Place", labelHi: "12वीं स्थान", x: 323, y: 324, w: 47, h: 18, page: 1, language: "hi" }),
  p({ key: "edu_grad_school", label: "Graduation College", labelHi: "स्नातक संस्थान", x: 161, y: 338, w: 147, h: 18, page: 1, language: "hi" }),
  p({ key: "edu_grad_place", label: "Graduation Place", labelHi: "स्नातक स्थान", x: 323, y: 338, w: 47, h: 18, page: 1, language: "hi" }),
  p({ key: "edu_other", label: "Other Education", labelHi: "अन्य शिक्षा", x: 156, y: 365, w: 140, h: 18, page: 1, language: "hi" }),

  // 10: Property
  p({ key: "property_line_1", label: "Property Line 1", labelHi: "10. अचल संपत्ति विवरण (पंक्ति 1)", x: 58, y: 404, w: 316, h: 18, page: 1, language: "hi" }),
  p({ key: "property_line_2", label: "Property Line 2", labelHi: "10. अचल संपत्ति विवरण (पंक्ति 2)", x: 58, y: 417, w: 316, h: 18, page: 1, language: "hi" }),

  // 11 to 13: Voter, Residence duration, Mobile
  p({ key: "voter_yes", type: "checkbox", label: "Voter Yes", labelHi: "11. मतदाता सूची में नाम (हाँ)", x: 305, y: 432, w: 20, h: 16, page: 1 }),
  p({ key: "voter_no", type: "checkbox", label: "Voter No", labelHi: "11. मतदाता सूची में नाम (नहीं)", x: 345, y: 432, w: 20, h: 16, page: 1 }),
  p({ key: "family_years_in_state", label: "Years in Rajasthan", labelHi: "12. परिवार कितने वर्षों से रह रहा है", x: 257, y: 490, w: 115, h: 18, page: 1, language: "hi" }),
  p({ key: "mobile_no", label: "Mobile No", labelHi: "13. मोबाइल नंबर", x: 257, y: 516, w: 115, h: 18, page: 1, language: "en" }),

  // Right Column Evidence Checkboxes
  p({ key: "evidence_birth", type: "checkbox", label: "Evidence: Born in Rajasthan", labelHi: "साक्ष्य: राजस्थान में जन्म", x: 486, y: 139, w: 16, h: 16, page: 1 }),
  p({ key: "evidence_house", type: "checkbox", label: "Evidence: 10 Yrs Residence", labelHi: "साक्ष्य: 10 वर्ष से निवास", x: 486, y: 273, w: 16, h: 16, page: 1 }),

  // Declaration
  p({ key: "declaration_date", label: "Declaration Date", labelHi: "दिनांक", x: 83, y: 760, w: 60, h: 18, page: 1, language: "en" }),
  p({ key: "declaration_place", label: "Declaration Place", labelHi: "स्थान", x: 82, y: 773, w: 60, h: 18, page: 1, language: "hi" }),

  // ================= PAGE 2: Responsible Persons & Patwari Report =================
  // Witness 1
  p({ key: "w1_name", label: "Witness 1 Name", labelHi: "गवाह 1: नाम", x: 82, y: 62, w: 135, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_father", label: "Witness 1 Father", labelHi: "गवाह 1: पिता का नाम", x: 293, y: 62, w: 112, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_address", label: "Witness 1 Address", labelHi: "गवाह 1: निवासी पता", x: 434, y: 62, w: 135, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_dept", label: "Witness 1 Dept", labelHi: "गवाह 1: राजकीय सेवा/विभाग", x: 133, y: 80, w: 105, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_post", label: "Witness 1 Post", labelHi: "गवाह 1: पद", x: 262, y: 80, w: 87, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_app_name", label: "Witness 1: Applicant Name", labelHi: "गवाह 1: प्रार्थी का नाम", x: 195, y: 99, w: 167, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_app_father", label: "Witness 1: Applicant Father", labelHi: "गवाह 1: प्रार्थी के पिता", x: 418, y: 99, w: 151, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_app_address", label: "Witness 1: Applicant Address", labelHi: "गवाह 1: प्रार्थी निवासी", x: 105, y: 117, w: 162, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_years_known", label: "Witness 1: Years Known", labelHi: "गवाह 1: वर्षों से जानते हैं", x: 395, y: 117, w: 37, h: 18, page: 2, language: "en" }),
  p({ key: "w1_district", label: "Witness 1: District", labelHi: "गवाह 1: जिला", x: 555, y: 117, w: 30, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_date_place", label: "Witness 1 Date & Place", labelHi: "गवाह 1: दिनांक व स्थान", x: 70, y: 136, w: 98, h: 18, page: 2, language: "hi" }),

  // Witness 2
  p({ key: "w2_name", label: "Witness 2 Name", labelHi: "गवाह 2: नाम", x: 82, y: 190, w: 135, h: 18, page: 2, language: "hi" }),
  p({ key: "w2_father", label: "Witness 2 Father", labelHi: "गवाह 2: पिता का नाम", x: 293, y: 190, w: 112, h: 18, page: 2, language: "hi" }),
  p({ key: "w2_address", label: "Witness 2 Address", labelHi: "गवाह 2: निवासी पता", x: 434, y: 190, w: 135, h: 18, page: 2, language: "hi" }),
  p({ key: "w2_dept", label: "Witness 2 Dept", labelHi: "गवाह 2: राजकीय सेवा/विभाग", x: 133, y: 208, w: 105, h: 18, page: 2, language: "hi" }),
  p({ key: "w2_post", label: "Witness 2 Post", labelHi: "गवाह 2: पद", x: 262, y: 208, w: 87, h: 18, page: 2, language: "hi" }),
  p({ key: "w2_app_name", label: "Witness 2: Applicant Name", labelHi: "गवाह 2: प्रार्थी का नाम", x: 189, y: 227, w: 167, h: 18, page: 2, language: "hi" }),
  p({ key: "w2_app_father", label: "Witness 2: Applicant Father", labelHi: "गवाह 2: प्रार्थी के पिता", x: 407, y: 227, w: 162, h: 18, page: 2, language: "hi" }),
  p({ key: "w2_app_address", label: "Witness 2: Applicant Address", labelHi: "गवाह 2: प्रार्थी निवासी", x: 106, y: 245, w: 82, h: 18, page: 2, language: "hi" }),
  p({ key: "w2_years_known", label: "Witness 2: Years Known", labelHi: "गवाह 2: वर्षों से जानते हैं", x: 329, y: 245, w: 37, h: 18, page: 2, language: "en" }),
  p({ key: "w2_district", label: "Witness 2: District", labelHi: "गवाह 2: जिला", x: 496, y: 245, w: 73, h: 18, page: 2, language: "hi" }),

  // Patwari Report
  p({ key: "patwari_applicant", label: "Patwari: Applicant Details", labelHi: "पटवारी रिपोर्ट: प्रार्थी विवरण", x: 105, y: 504, w: 462, h: 18, page: 2, language: "hi" }),
  p({ key: "patwari_residence_years", label: "Patwari: Years Resident", labelHi: "पटवारी रिपोर्ट: वर्षों से निवास", x: 105, y: 522, w: 427, h: 18, page: 2, language: "hi" }),
  p({ key: "patwari_date", label: "Patwari Date", labelHi: "पटवारी दिनांक", x: 105, y: 677, w: 198, h: 18, page: 2, language: "en" }),

  // ================= PAGE 3: Affidavits =================
  // Adult Affidavit
  p({ key: "shapath_name", label: "Adult Affidavit: Name", labelHi: "शपथ पत्र: नाम", x: 83, y: 94, w: 174, h: 18, page: 3, language: "hi" }),
  p({ key: "shapath_father", label: "Adult Affidavit: Father", labelHi: "शपथ पत्र: पिता का नाम", x: 319, y: 94, w: 170, h: 18, page: 3, language: "hi" }),
  p({ key: "shapath_resident", label: "Adult Affidavit: Resident", labelHi: "शपथ पत्र: निवासी", x: 521, y: 94, w: 47, h: 18, page: 3, language: "hi" }),
  p({ key: "shapath_address", label: "Adult Affidavit: Full Address", labelHi: "शपथ पत्र: पूर्ण पता", x: 70, y: 111, w: 263, h: 18, page: 3, language: "hi" }),
  p({ key: "shapath_native_village", label: "Adult Affidavit: Native Village", labelHi: "मूल निवासी ग्राम/शहर", x: 159, y: 128, w: 140, h: 18, page: 3, language: "hi" }),
  p({ key: "shapath_education", label: "Adult Affidavit: Education", labelHi: "समस्त शिक्षा", x: 220, y: 151, w: 130, h: 18, page: 3, language: "hi" }),

  // Minor Affidavit
  p({ key: "minor_parent_name", label: "Minor Affidavit: Parent Name", labelHi: "नाबालिग शपथ: पालक का नाम", x: 83, y: 290, w: 174, h: 18, page: 3, language: "hi" }),
  p({ key: "minor_parent_father", label: "Minor Affidavit: Parent Father", labelHi: "पालक के पिता", x: 319, y: 290, w: 170, h: 18, page: 3, language: "hi" }),
  p({ key: "minor_address", label: "Minor Affidavit: Address", labelHi: "नाबालिग शपथ: पता", x: 70, y: 307, w: 263, h: 18, page: 3, language: "hi" }),
  p({ key: "minor_child_name", label: "Minor Affidavit: Child Name", labelHi: "नाबालिग बालक का नाम", x: 148, y: 339, w: 93, h: 18, page: 3, language: "hi" }),
  p({ key: "minor_child_age", label: "Minor Affidavit: Child Age", labelHi: "बालक की उम्र", x: 288, y: 350, w: 55, h: 18, page: 3, language: "en" }),
];

export default function BonafideCertificatePage() {
  const router = useRouter();
  const [typingLang, setTypingLang] = useState<"hi" | "en">("hi");
  const [values, setValues] = useState<Record<string, string>>({
    voter_yes: "true",
    voter_no: "false",
    evidence_birth: "true",
    evidence_house: "true",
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
    if (key === "voter_yes" && val === "true") {
      setValues((p) => ({ ...p, voter_yes: "true", voter_no: "false" }));
      return;
    }
    if (key === "voter_no" && val === "true") {
      setValues((p) => ({ ...p, voter_yes: "false", voter_no: "true" }));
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
      // Page 1
      aadhaar_no: "982912345678",
      bhamashah_no: "1098765432",
      applicant_name: "दिनेश कुमार शर्मा",
      father_husband_name: "श्री मोहनलाल शर्मा",
      present_address_1: "मकान नं. 45, ब्राह्मण मोहल्ला, ग्राम रामपुरा",
      present_address_2: "तहसील बस्सी, जिला जयपुर (राजस्थान) - 303301",
      native_place: "ग्राम रामपुरा, बस्सी, जयपुर",
      occupation: "कृषि एवं व्यापार",
      occupation_address_1: "ग्राम रामपुरा, तहसील बस्सी",
      occupation_address_2: "जिला जयपुर (राजस्थान)",
      birth_place: "जयपुर (राजस्थान)",
      dob: "15/07/1998",

      // Education Table
      edu_1to9_school: "रा.उ.मा.वि. रामपुरा",
      edu_1to9_place: "रामपुरा",
      edu_10th_school: "रा.उ.मा.वि. बस्सी",
      edu_10th_place: "बस्सी",
      edu_12th_school: "रा.उ.मा.वि. बस्सी",
      edu_12th_place: "बस्सी",
      edu_grad_school: "राजस्थान विश्वविद्यालय",
      edu_grad_place: "जयपुर",
      edu_other: "आरएससीआईटी (RS-CIT), बस्सी",

      // Property & Residence
      property_line_1: "कृषि भूमि खसरा नं. 142 व आवासीय मकान",
      property_line_2: "ग्राम रामपुरा, तहसील बस्सी, जिला जयपुर",
      voter_yes: "true",
      voter_no: "false",
      family_years_in_state: "जन्म से (पीढ़ियों से)",
      mobile_no: "9829123456",
      evidence_birth: "true",
      evidence_house: "true",
      declaration_date: "30/11/2026",
      declaration_place: "बस्सी, जयपुर",

      // Page 2: Witness 1
      w1_name: "सुरेश चंद शर्मा",
      w1_father: "श्री राधेश्याम शर्मा",
      w1_address: "ग्राम रामपुरा, बस्सी, जयपुर",
      w1_dept: "शिक्षा विभाग (रा.उ.मा.वि.)",
      w1_post: "प्रधानाचार्य",
      w1_app_name: "दिनेश कुमार शर्मा",
      w1_app_father: "श्री मोहनलाल शर्मा",
      w1_app_address: "ग्राम रामपुरा, बस्सी",
      w1_years_known: "25",
      w1_district: "जयपुर",
      w1_date_place: "30/11/2026, बस्सी",

      // Witness 2
      w2_name: "कैलाश नारायण वर्मा",
      w2_father: "श्री बद्री प्रसाद वर्मा",
      w2_address: "ग्राम पंचायत रामपुरा, बस्सी",
      w2_dept: "पंचायती राज विभाग",
      w2_post: "सरपंच",
      w2_app_name: "दिनेश कुमार शर्मा",
      w2_app_father: "श्री मोहनलाल शर्मा",
      w2_app_address: "ग्राम रामपुरा, बस्सी",
      w2_years_known: "28",
      w2_district: "जयपुर",

      // Patwari Report
      patwari_applicant: "दिनेश कुमार शर्मा सुपुत्र श्री मोहनलाल शर्मा निवासी रामपुरा",
      patwari_residence_years: "प्रार्थी व प्रार्थी का परिवार यहाँ पीढ़ियों से (25+ वर्ष) निवासरत है",
      patwari_date: "30/11/2026",

      // Page 3: Adult Affidavit
      shapath_name: "दिनेश कुमार शर्मा",
      shapath_father: "श्री मोहनलाल शर्मा",
      shapath_resident: "रामपुरा",
      shapath_address: "मकान नं. 45, ग्राम रामपुरा, तहसील बस्सी, जिला जयपुर",
      shapath_native_village: "ग्राम रामपुरा, तहसील बस्सी",
      shapath_education: "राजस्थान राज्य (जयपुर)",
    });
    setToast("मूल निवास प्रमाण पत्र का नमूना भर दिया गया है (Sample data filled)");
  }

  function handleClear() {
    setValues({
      voter_yes: "true",
      voter_no: "false",
      evidence_birth: "true",
      evidence_house: "true",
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
          formCode: "2-b",
          values,
          customerName: values.applicant_name || "दिनेश कुमार शर्मा",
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
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[color:var(--color-line)] bg-white text-gray-700 hover:bg-gray-100 transition"
            title="वापस फ़ॉर्म सूची पर जाएँ"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Badge tone="saffron">2-b</Badge>
              <Badge tone="gray">पहचान</Badge>
              <span className="text-xs text-gray-500 font-medium hidden sm:inline">3-Page Official Rajasthan Form</span>
            </div>
            <h1 className="text-base font-bold text-gray-900 mt-0.5">
              मूल निवास प्रमाण-पत्र हेतु आवेदन-पत्र (Bonafide Resident Certificate)
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Hindi / English Typing Mode Switch */}
          <div className="flex items-center rounded-lg border border-[color:var(--color-line)] bg-gray-50 p-0.5">
            <button
              type="button"
              onClick={() => setTypingLang("hi")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition ${
                typingLang === "hi"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-200/60"
              }`}
              title="हिंदी टाइपिंग मोड: अंग्रेज़ी में टाइप करें, स्पेस दबाते ही स्वतः शुद्ध देवनागरी बनेगी"
            >
              <Keyboard size={13} />
              <span>IN हिंदी टाइपिंग</span>
              {typingLang === "hi" && <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />}
            </button>
            <button
              type="button"
              onClick={() => setTypingLang("en")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition ${
                typingLang === "en"
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-200/60"
              }`}
              title="English mode: Direct English text"
            >
              <span>GB English</span>
              {typingLang === "en" && <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />}
            </button>
          </div>

          {/* Zoom controls */}
          <div className="hidden sm:flex items-center rounded-lg border border-[color:var(--color-line)] bg-white px-2 py-1 text-xs text-gray-600 gap-1.5">
            <button
              type="button"
              onClick={() => setDocWidth((w) => Math.max(600, w - 60))}
              className="hover:text-black p-0.5"
              title="Zoom out"
            >
              <ZoomOut size={14} />
            </button>
            <span className="font-mono text-[11px] font-semibold">{Math.round((docWidth / 612) * 100)}%</span>
            <button
              type="button"
              onClick={() => setDocWidth((w) => Math.min(950, w + 60))}
              className="hover:text-black p-0.5"
              title="Zoom in"
            >
              <ZoomIn size={14} />
            </button>
          </div>

          {/* Fill Sample */}
          <button
            type="button"
            onClick={handleFillSample}
            className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 transition"
            title="3-पेज का पूरा वास्तविक राजस्थान नमूना भरें"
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
          ✍️ <strong>सीधे दस्तावेज़ पर भरें:</strong> दस्तावेज़ में बने खाली खानों या डॉटेड लाइनों पर क्लिक करके टाइप करें। (3 पेज: 1-मुख्य आवेदन, 2-उत्तरदायी गवाह व पटवारी रिपोर्ट, 3-शपथ पत्र)
        </span>
        <span className="font-medium text-amber-950">
          {typingLang === "hi" ? "🔤 हिंदी मोड सक्रिय: अंग्रेज़ी में लिखें, Space दबाते ही देवनागरी होगा (Ctrl+G)" : "🔤 English Mode: Direct English text (Ctrl+G)"}
        </span>
      </div>

      {/* The Authentic 3-Page Government PDF Document with Interactive Field Overlay */}
      <div className="flex flex-col items-center">
        <PdfPreview
          src="/mool-niwas-form.pdf"
          placements={MOOL_NIWAS_PLACEMENTS}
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
