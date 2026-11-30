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

// Exact coordinate placements on Mrityu Praman Patra (Death Certificate) (A4 size: 595.32 x 841.92 pt)
export const DEATH_PLACEMENTS: Placement[] = [
  // ================= PAGE 1: Application to Tehsildar =================
  p({ key: "tehsil_district", label: "Tehsil and District", labelHi: "तहसील व जिला", x: 160, y: 92, w: 220, h: 18, page: 1, language: "hi" }),
  p({ key: "deceased_name", label: "Deceased Name", labelHi: "मृतक का नाम", x: 140, y: 231, w: 85, h: 18, fontSize: 10, page: 1, language: "hi", required: true }),
  p({ key: "cause_of_death", label: "Cause of Death", labelHi: "देहावसान का कारण (बीमारी/वृद्धावस्था)", x: 335, y: 231, w: 90, h: 18, fontSize: 10, page: 1, language: "hi" }),
  p({ key: "date_of_death", label: "Date of Death", labelHi: "मृत्यु दिनांक", x: 65, y: 262, w: 85, h: 18, fontSize: 10, page: 1, language: "en" }),
  p({ key: "application_date", label: "Application Date", labelHi: "आवेदन दिनांक", x: 106, y: 437, w: 160, h: 18, page: 1, language: "en" }),

  // Applicant Signature Block
  p({ key: "applicant_name", label: "Applicant Name", labelHi: "प्रार्थी का नाम", x: 328, y: 559, w: 212, h: 18, page: 1, language: "hi", required: true }),
  p({ key: "applicant_father", label: "Applicant Father", labelHi: "पिता का नाम", x: 388, y: 588, w: 152, h: 18, page: 1, language: "hi" }),
  p({ key: "applicant_address_1", label: "Applicant Address Line 1", labelHi: "प्रार्थी का पता (पंक्ति 1)", x: 324, y: 618, w: 216, h: 18, page: 1, language: "hi" }),
  p({ key: "applicant_address_2", label: "Applicant Address Line 2", labelHi: "प्रार्थी का पता (पंक्ति 2)", x: 324, y: 645, w: 216, h: 18, page: 1, language: "hi" }),
  p({ key: "applicant_mobile", label: "Mobile No.", labelHi: "मोबाइल नं.", x: 324, y: 672, w: 216, h: 18, page: 1, language: "en" }),

  // ================= PAGE 2: Witness 1 Affidavit =================
  p({ key: "w1_name", label: "Witness 1 Name", labelHi: "गवाह 1 का नाम", x: 63, y: 118, w: 188, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_father", label: "Witness 1 Father", labelHi: "गवाह 1 के पिता", x: 314, y: 118, w: 145, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_age", label: "Witness 1 Age", labelHi: "उम्र", x: 487, y: 118, w: 32, h: 18, page: 2, language: "en" }),
  p({ key: "w1_caste", label: "Witness 1 Caste", labelHi: "जाति", x: 82, y: 150, w: 42, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_address", label: "Witness 1 Address", labelHi: "निवासी पता", x: 174, y: 150, w: 196, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_tehsil", label: "Witness 1 Tehsil", labelHi: "तहसील", x: 442, y: 150, w: 100, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_district", label: "Witness 1 District", labelHi: "जिला", x: 90, y: 182, w: 104, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_item1_app", label: "Applicant Name", labelHi: "1. प्रार्थी का नाम", x: 250, y: 215, w: 196, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_item2_app", label: "Applicant Name", labelHi: "2. प्रार्थी का नाम", x: 332, y: 281, w: 182, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_item2_deceased", label: "Deceased Name", labelHi: "2. मृतक का नाम", x: 178, y: 313, w: 110, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_item2_date", label: "Date of Death", labelHi: "2. मृत्यु दिनांक", x: 378, y: 313, w: 52, h: 18, page: 2, language: "en" }),
  p({ key: "w1_item3_app", label: "Applicant Name", labelHi: "3. प्रार्थी का नाम", x: 299, y: 346, w: 107, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_item3_deceased", label: "Deceased Name", labelHi: "3. मृतक का नाम", x: 206, y: 378, w: 136, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_item4_deceased", label: "Deceased Name", labelHi: "4. मृतक का नाम", x: 242, y: 411, w: 152, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_ver_name", label: "Verification: Name", labelHi: "सत्यापन: गवाह नाम", x: 63, y: 526, w: 114, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_ver_father", label: "Verification: Father", labelHi: "पिता का नाम", x: 218, y: 526, w: 129, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_ver_age", label: "Age", labelHi: "उम्र", x: 371, y: 526, w: 38, h: 18, page: 2, language: "en" }),
  p({ key: "w1_ver_caste", label: "Caste", labelHi: "जाति", x: 455, y: 526, w: 54, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_ver_address", label: "Address", labelHi: "निवासी", x: 58, y: 550, w: 100, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_ver_tehsil", label: "Tehsil", labelHi: "तहसील", x: 212, y: 550, w: 95, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_ver_district", label: "District", labelHi: "जिला", x: 351, y: 550, w: 82, h: 18, page: 2, language: "hi" }),
  p({ key: "w1_date", label: "Date", labelHi: "दिनांक", x: 105, y: 660, w: 120, h: 18, page: 2, language: "en" }),

  // ================= PAGE 3: Witness 2 Affidavit =================
  p({ key: "w2_name", label: "Witness 2 Name", labelHi: "गवाह 2 का नाम", x: 63, y: 118, w: 188, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_father", label: "Witness 2 Father", labelHi: "गवाह 2 के पिता", x: 314, y: 118, w: 145, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_age", label: "Witness 2 Age", labelHi: "उम्र", x: 487, y: 118, w: 32, h: 18, page: 3, language: "en" }),
  p({ key: "w2_caste", label: "Witness 2 Caste", labelHi: "जाति", x: 82, y: 150, w: 42, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_address", label: "Witness 2 Address", labelHi: "निवासी पता", x: 174, y: 150, w: 196, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_tehsil", label: "Witness 2 Tehsil", labelHi: "तहसील", x: 442, y: 150, w: 100, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_district", label: "Witness 2 District", labelHi: "जिला", x: 90, y: 182, w: 104, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_item1_app", label: "Applicant Name", labelHi: "1. प्रार्थी का नाम", x: 250, y: 215, w: 196, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_item2_app", label: "Applicant Name", labelHi: "2. प्रार्थी का नाम", x: 332, y: 281, w: 182, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_item2_deceased", label: "Deceased Name", labelHi: "2. मृतक का नाम", x: 178, y: 313, w: 110, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_item2_date", label: "Date of Death", labelHi: "2. मृत्यु दिनांक", x: 378, y: 313, w: 52, h: 18, page: 3, language: "en" }),
  p({ key: "w2_item3_app", label: "Applicant Name", labelHi: "3. प्रार्थी का नाम", x: 299, y: 346, w: 107, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_item3_deceased", label: "Deceased Name", labelHi: "3. मृतक का नाम", x: 206, y: 378, w: 136, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_item4_deceased", label: "Deceased Name", labelHi: "4. मृतक का नाम", x: 242, y: 411, w: 152, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_ver_name", label: "Verification: Name", labelHi: "सत्यापन: गवाह नाम", x: 63, y: 526, w: 114, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_ver_father", label: "Verification: Father", labelHi: "पिता का नाम", x: 218, y: 526, w: 129, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_ver_age", label: "Age", labelHi: "उम्र", x: 371, y: 526, w: 38, h: 18, page: 3, language: "en" }),
  p({ key: "w2_ver_caste", label: "Caste", labelHi: "जाति", x: 455, y: 526, w: 54, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_ver_address", label: "Address", labelHi: "निवासी", x: 58, y: 550, w: 100, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_ver_tehsil", label: "Tehsil", labelHi: "तहसील", x: 212, y: 550, w: 95, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_ver_district", label: "District", labelHi: "जिला", x: 351, y: 550, w: 82, h: 18, page: 3, language: "hi" }),
  p({ key: "w2_date", label: "Date", labelHi: "दिनांक", x: 105, y: 660, w: 120, h: 18, page: 3, language: "en" }),

  // ================= PAGE 4: Applicant Notary Affidavit =================
  p({ key: "p4_app_name", label: "Applicant Name", labelHi: "आवेदक का नाम", x: 148, y: 128, w: 105, h: 17, fontSize: 9.5, page: 4, language: "hi", required: true }),
  p({ key: "p4_app_father", label: "Father / Husband", labelHi: "पुत्र/पत्नी श्री", x: 350, y: 128, w: 55, h: 17, fontSize: 8.5, page: 4, language: "hi" }),
  p({ key: "p4_app_age", label: "Age", labelHi: "आयु", x: 465, y: 128, w: 40, h: 17, fontSize: 10, page: 4, language: "en" }),
  p({ key: "p4_app_address", label: "Address", labelHi: "वर्तमान पूर्ण पता", x: 132, y: 148, w: 96, h: 17, fontSize: 8.5, page: 4, language: "hi" }),
  p({ key: "p4_relation", label: "Relation with Deceased", labelHi: "मृतक से सम्बन्ध (पुत्र/पुत्री)", x: 336, y: 148, w: 54, h: 17, fontSize: 10, page: 4, language: "hi" }),
  p({ key: "p4_deceased_name", label: "Deceased Name", labelHi: "1. मृतक का नाम", x: 166, y: 188, w: 50, h: 17, fontSize: 8.5, page: 4, language: "hi" }),
  p({ key: "p4_deceased_gender", label: "Gender", labelHi: "लिंग (पु./म.)", x: 282, y: 188, w: 45, h: 17, fontSize: 9.5, page: 4, language: "hi" }),
  p({ key: "p4_death_date", label: "Death Date", labelHi: "मृत्यु की दिनांक", x: 400, y: 188, w: 48, h: 17, fontSize: 8.5, page: 4, language: "en" }),
  p({ key: "p4_death_place", label: "Death Place", labelHi: "मृत्यु के स्थान का पूर्ण पता", x: 112, y: 208, w: 96, h: 17, fontSize: 8, page: 4, language: "hi" }),
  p({ key: "p4_death_ward", label: "Death Ward No", labelHi: "मृत्यु स्थान का वार्ड नं.", x: 298, y: 208, w: 60, h: 17, fontSize: 10, page: 4, language: "en" }),
  p({ key: "p4_deceased_mother", label: "Deceased Mother", labelHi: "मृतक की माता का नाम", x: 468, y: 208, w: 72, h: 17, fontSize: 9.5, page: 4, language: "hi" }),
  p({ key: "p4_deceased_father", label: "Deceased Father/Husband", labelHi: "मृतक के पिता/पति का नाम", x: 228, y: 228, w: 95, h: 17, fontSize: 9, page: 4, language: "hi" }),
  p({ key: "p4_death_time_address", label: "Address at Death", labelHi: "मृत्यु के समय का पता (शहर/गांव)", x: 462, y: 228, w: 56, h: 17, fontSize: 8.5, page: 4, language: "hi" }),
  p({ key: "p4_cutoff_date", label: "Cutoff Date", labelHi: "आज दिनांक", x: 283, y: 308, w: 68, h: 17, fontSize: 10, page: 4, language: "en" }),
  p({ key: "p4_deponent_name", label: "Deponent Name", labelHi: "शपथग्रहीता नाम", x: 105, y: 429, w: 60, h: 17, fontSize: 8.5, page: 4, language: "hi" }),
  p({ key: "p4_order_date", label: "Order Date", labelHi: "आदेश दिनांक", x: 244, y: 647, w: 110, h: 17, fontSize: 10, page: 4, language: "en" }),

  // ================= PAGE 5: Applicant Notary Affidavit (Duplicate Copy) =================
  p({ key: "p5_app_name", label: "Applicant Name", labelHi: "शपथ पत्र (प्रति 2): आवेदक का नाम", x: 148, y: 128, w: 105, h: 17, fontSize: 9.5, page: 5, language: "hi" }),
  p({ key: "p5_app_father", label: "Father / Husband", labelHi: "पुत्र/पत्नी श्री", x: 350, y: 128, w: 55, h: 17, fontSize: 8.5, page: 5, language: "hi" }),
  p({ key: "p5_app_age", label: "Age", labelHi: "आयु", x: 465, y: 128, w: 40, h: 17, fontSize: 10, page: 5, language: "en" }),
  p({ key: "p5_app_address", label: "Address", labelHi: "वर्तमान पूर्ण पता", x: 132, y: 148, w: 96, h: 17, fontSize: 8.5, page: 5, language: "hi" }),
  p({ key: "p5_relation", label: "Relation with Deceased", labelHi: "मृतक से सम्बन्ध (पुत्र/पुत्री)", x: 336, y: 148, w: 54, h: 17, fontSize: 10, page: 5, language: "hi" }),
  p({ key: "p5_deceased_name", label: "Deceased Name", labelHi: "1. मृतक का नाम", x: 166, y: 188, w: 50, h: 17, fontSize: 8.5, page: 5, language: "hi" }),
  p({ key: "p5_deceased_gender", label: "Gender", labelHi: "लिंग (पु./म.)", x: 282, y: 188, w: 45, h: 17, fontSize: 9.5, page: 5, language: "hi" }),
  p({ key: "p5_death_date", label: "Death Date", labelHi: "मृत्यु की दिनांक", x: 400, y: 188, w: 48, h: 17, fontSize: 8.5, page: 5, language: "en" }),
  p({ key: "p5_death_place", label: "Death Place", labelHi: "मृत्यु के स्थान का पूर्ण पता", x: 112, y: 208, w: 96, h: 17, fontSize: 8, page: 5, language: "hi" }),
  p({ key: "p5_death_ward", label: "Death Ward No", labelHi: "मृत्यु स्थान का वार्ड नं.", x: 298, y: 208, w: 60, h: 17, fontSize: 10, page: 5, language: "en" }),
  p({ key: "p5_deceased_mother", label: "Deceased Mother", labelHi: "मृतक की माता का नाम", x: 468, y: 208, w: 72, h: 17, fontSize: 9.5, page: 5, language: "hi" }),
  p({ key: "p5_deceased_father", label: "Deceased Father/Husband", labelHi: "मृतक के पिता/पति का नाम", x: 228, y: 228, w: 95, h: 17, fontSize: 9, page: 5, language: "hi" }),
  p({ key: "p5_death_time_address", label: "Address at Death", labelHi: "मृत्यु के समय का पता (शहर/गांव)", x: 462, y: 228, w: 56, h: 17, fontSize: 8.5, page: 5, language: "hi" }),
  p({ key: "p5_cutoff_date", label: "Cutoff Date", labelHi: "आज दिनांक", x: 283, y: 308, w: 68, h: 17, fontSize: 10, page: 5, language: "en" }),
  p({ key: "p5_deponent_name", label: "Deponent Name", labelHi: "शपथग्रहीता नाम", x: 105, y: 429, w: 60, h: 17, fontSize: 8.5, page: 5, language: "hi" }),
  p({ key: "p5_order_date", label: "Order Date", labelHi: "आदेश दिनांक", x: 244, y: 647, w: 110, h: 17, fontSize: 10, page: 5, language: "en" }),
];

export default function DeathCertificatePage() {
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
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function handleFillSample() {
    setValues({
      // Page 1: Application
      tehsil_district: "बस्सी, जिला जयपुर (राजस्थान)",
      deceased_name: "मोहनलाल शर्मा",
      cause_of_death: "हृदय गति रुकने",
      date_of_death: "10/05/2023",
      application_date: "30/11/2026",
      applicant_name: "दिनेश कुमार शर्मा",
      applicant_father: "स्व. श्री मोहनलाल शर्मा",
      applicant_address_1: "मकान नं. 45, ब्राह्मण मोहल्ला, ग्राम रामपुरा",
      applicant_address_2: "तहसील बस्सी, जिला जयपुर (राज.) - 303301",
      applicant_mobile: "9829123456",

      // Page 2: Witness 1
      w1_name: "सुरेश चंद शर्मा",
      w1_father: "श्री राधेश्याम शर्मा",
      w1_age: "48",
      w1_caste: "ब्राह्मण",
      w1_address: "ग्राम रामपुरा",
      w1_tehsil: "बस्सी",
      w1_district: "जयपुर",
      w1_item1_app: "दिनेश कुमार शर्मा",
      w1_item2_app: "दिनेश कुमार शर्मा",
      w1_item2_deceased: "श्री मोहनलाल शर्मा",
      w1_item2_date: "10/05/2023",
      w1_item3_app: "दिनेश कुमार शर्मा",
      w1_item3_deceased: "श्री मोहनलाल शर्मा",
      w1_item4_deceased: "श्री मोहनलाल शर्मा",
      w1_ver_name: "सुरेश चंद शर्मा",
      w1_ver_father: "श्री राधेश्याम शर्मा",
      w1_ver_age: "48",
      w1_ver_caste: "ब्राह्मण",
      w1_ver_address: "ग्राम रामपुरा",
      w1_ver_tehsil: "बस्सी",
      w1_ver_district: "जयपुर",
      w1_date: "30/11/2026",

      // Page 3: Witness 2
      w2_name: "कैलाश नारायण वर्मा",
      w2_father: "श्री बद्री प्रसाद वर्मा",
      w2_age: "52",
      w2_caste: "वर्मा",
      w2_address: "ग्राम पंचायत रामपुरा",
      w2_tehsil: "बस्सी",
      w2_district: "जयपुर",
      w2_item1_app: "दिनेश कुमार शर्मा",
      w2_item2_app: "दिनेश कुमार शर्मा",
      w2_item2_deceased: "श्री मोहनलाल शर्मा",
      w2_item2_date: "10/05/2023",
      w2_item3_app: "दिनेश कुमार शर्मा",
      w2_item3_deceased: "श्री मोहनलाल शर्मा",
      w2_item4_deceased: "श्री मोहनलाल शर्मा",
      w2_ver_name: "कैलाश नारायण वर्मा",
      w2_ver_father: "श्री बद्री प्रसाद वर्मा",
      w2_ver_age: "52",
      w2_ver_caste: "वर्मा",
      w2_ver_address: "ग्राम रामपुरा",
      w2_ver_tehsil: "बस्सी",
      w2_ver_district: "जयपुर",
      w2_date: "30/11/2026",

      // Page 4 & 5: Applicant Notary Affidavit
      p4_app_name: "दिनेश कुमार शर्मा",
      p4_app_father: "श्री मोहनलाल",
      p4_app_age: "32",
      p4_app_address: "मकान नं. 45, ग्राम रामपुरा",
      p4_relation: "पुत्र",
      p4_deceased_name: "मोहनलाल",
      p4_deceased_gender: "पुरुष",
      p4_death_date: "10/05/2023",
      p4_death_place: "ग्राम रामपुरा, बस्सी",
      p4_death_ward: "04",
      p4_deceased_mother: "श्रीमती गीता देवी",
      p4_deceased_father: "स्व. श्री रामरतन",
      p4_death_time_address: "ग्राम रामपुरा, जयपुर",
      p4_cutoff_date: "30/11/2026",
      p4_deponent_name: "दिनेश कुमार",
      p4_order_date: "30/11/2026",

      p5_app_name: "दिनेश कुमार शर्मा",
      p5_app_father: "श्री मोहनलाल",
      p5_app_age: "32",
      p5_app_address: "मकान नं. 45, ग्राम रामपुरा",
      p5_relation: "पुत्र",
      p5_deceased_name: "मोहनलाल",
      p5_deceased_gender: "पुरुष",
      p5_death_date: "10/05/2023",
      p5_death_place: "ग्राम रामपुरा, बस्सी",
      p5_death_ward: "04",
      p5_deceased_mother: "श्रीमती गीता देवी",
      p5_deceased_father: "स्व. श्री रामरतन",
      p5_death_time_address: "ग्राम रामपुरा, जयपुर",
      p5_cutoff_date: "30/11/2026",
      p5_deponent_name: "दिनेश कुमार",
      p5_order_date: "30/11/2026",
    });
    setToast("मृत्यु प्रमाण पत्र का नमूना भर दिया गया है (Sample data filled for all 5 pages)");
  }

  function handleClear() {
    setValues({});
    setErrors({});
    setToast("फ़ॉर्म साफ़ कर दिया गया है");
  }

  async function handleSave() {
    const applicantName = values.applicant_name || values.p4_app_name || values.deceased_name;
    if (!applicantName) {
      setErrors({ applicant_name: "प्रार्थी का नाम आवश्यक है" });
      setToast("कृपया प्रार्थी का नाम दर्ज करें");
      return;
    }
    setBusy(true);
    try {
      const res = await api<{ id: string }>("/api/submissions", {
        body: {
          formCode: "8-a",
          values,
          customerName: applicantName || "दिनेश कुमार शर्मा",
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
              <Badge tone="saffron">8-a</Badge>
              <Badge tone="gray">जन्म और मृत्यु</Badge>
              <span className="text-xs text-gray-500 font-medium hidden sm:inline">5-Page Authentic Rajasthan Form</span>
            </div>
            <h1 className="text-base font-bold text-gray-900 mt-0.5">
              मृत्यु प्रमाण-पत्र हेतु आवेदन-पत्र (Death Certificate Application)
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
            title="5-पेज का पूरा वास्तविक राजस्थान नमूना भरें"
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
          ✍️ <strong>सीधे दस्तावेज़ पर भरें:</strong> दस्तावेज़ में बने खाली खानों या डॉटेड लाइनों पर क्लिक करके टाइप करें। (5 पेज: 1-तहसीलदार प्रार्थना पत्र, 2-गवाह 1 शपथ पत्र, 3-गवाह 2 शपथ पत्र, 4-आवेदक शपथ पत्र, 5-शपथ पत्र प्रति 2)
        </span>
        <span className="font-medium text-amber-950">
          {typingLang === "hi" ? "🔤 हिंदी मोड सक्रिय: अंग्रेज़ी में लिखें, Space दबाते ही देवनागरी होगा (Ctrl+G)" : "🔤 English Mode: Direct English text (Ctrl+G)"}
        </span>
      </div>

      {/* The Authentic 5-Page Government PDF Document with Interactive Field Overlay */}
      <div className="flex flex-col items-center">
        <PdfPreview
          src="/Mrityu%20Praman%20Patra.pdf"
          placements={DEATH_PLACEMENTS}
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
