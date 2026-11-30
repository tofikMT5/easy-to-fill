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

// Exact coordinate placements on Janm Praman Patra (Birth Certificate) (A4: 595.28 x 841.89 pt)
export const BIRTH_PLACEMENTS: Placement[] = [
  // ================= PAGE 1: Application to Tehsildar =================
  p({ key: "p1_tehsil", label: "Tehsil", labelHi: "तहसील", x: 154, y: 92, w: 94, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_district", label: "District", labelHi: "जिला", x: 285, y: 92, w: 96, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_applicant_name", label: "Applicant Name", labelHi: "प्रार्थी/प्रार्थिया का नाम", x: 389, y: 183, w: 124, h: 18, page: 1, language: "hi", required: true }),
  p({ key: "p1_child_relation", label: "Relation with Child", labelHi: "बच्चे से संबंध (पुत्र/पुत्री)", x: 98, y: 200, w: 114, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_mother_name", label: "1. Mother Name", labelHi: "1. माता का नाम", x: 238, y: 242, w: 288, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_father_name", label: "2. Father Name", labelHi: "2. पिता का नाम", x: 238, y: 263, w: 288, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_caste", label: "3. Caste", labelHi: "3. जाति", x: 238, y: 284, w: 288, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_resident", label: "4. Resident", labelHi: "4. निवासी पता", x: 238, y: 306, w: 288, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_child_name", label: "5. Child Name", labelHi: "5. जन्मे बच्चे का नाम", x: 238, y: 327, w: 288, h: 18, page: 1, language: "hi", required: true }),
  p({ key: "p1_child_dob", label: "6. Child DOB", labelHi: "6. जन्म दिनांक", x: 238, y: 348, w: 288, h: 18, page: 1, language: "en" }),
  p({ key: "p1_witness1", label: "7. Witness 1", labelHi: "7. 1- गवाह का नाम (पड़ोसी/रिश्तेदार/अस्पताल विवरण)", x: 233, y: 370, w: 293, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_witness2", label: "7. Witness 2", labelHi: "7. 2- गवाह का नाम (पड़ोसी/रिश्तेदार/अस्पताल विवरण)", x: 233, y: 412, w: 293, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_birth_place", label: "8. Birth Place", labelHi: "8. जन्मे बच्चे का स्थान (अस्पताल/घर का पता)", x: 354, y: 455, w: 172, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_relation_declare", label: "Relation Declare", labelHi: "संबंध (पुत्र/पुत्री)", x: 185, y: 501, w: 74, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_declare_date", label: "Declaration Date", labelHi: "आज दिनांक", x: 346, y: 501, w: 90, h: 18, page: 1, language: "en" }),
  p({ key: "p1_applicant_sign_name", label: "Applicant Name", labelHi: "प्रार्थी का नाम", x: 360, y: 698, w: 185, h: 18, page: 1, language: "hi" }),
  p({ key: "p1_applicant_sign_address", label: "Applicant Address", labelHi: "प्रार्थी का पता व फोन", x: 360, y: 720, w: 185, h: 18, page: 1, language: "hi" }),

  // ================= PAGE 2: Applicant Notary Affidavit 1 =================
  p({ key: "p2_applicant_name", label: "Applicant Name", labelHi: "शपथ पत्र: आवेदक का नाम", x: 118, y: 145, w: 155, h: 18, page: 2, language: "hi", required: true }),
  p({ key: "p2_father_husband", label: "Father/Husband", labelHi: "पुत्र/पत्नी श्री", x: 378, y: 145, w: 130, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_age", label: "Age", labelHi: "उम्र", x: 47, y: 162, w: 36, h: 18, page: 2, language: "en" }),
  p({ key: "p2_present_address", label: "Present Address", labelHi: "वर्तमान पूर्ण पता", x: 213, y: 162, w: 358, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_relation", label: "Relation", labelHi: "लड़का/लड़की से संबंध", x: 201, y: 179, w: 76, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_mother_name", label: "Mother Name", labelHi: "माता का नाम", x: 195, y: 205, w: 180, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 64, y: 221, w: 175, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_gender", label: "Gender", labelHi: "लिंग (पु./म.)", x: 270, y: 221, w: 60, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_dob", label: "DOB", labelHi: "जन्म तिथि", x: 382, y: 221, w: 95, h: 18, page: 2, language: "en" }),
  p({ key: "p2_birth_address", label: "Birth Place Address", labelHi: "जन्म स्थान का पूर्ण पता", x: 88, y: 237, w: 450, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_ward_no", label: "Ward No", labelHi: "वार्ड नं.", x: 123, y: 253, w: 34, h: 18, page: 2, language: "en" }),
  p({ key: "p2_father_name", label: "Father Name", labelHi: "पिता का नाम", x: 232, y: 253, w: 166, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_address_at_birth", label: "Address at Birth", labelHi: "जन्म के समय माता/पिता का पता", x: 105, y: 269, w: 388, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_permanent_address", label: "Permanent Address", labelHi: "माता-पिता का स्थाई पता", x: 125, y: 285, w: 445, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_birth_town_village", label: "Town/Village", labelHi: "शहर/गाँव", x: 81, y: 301, w: 140, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_entry_date", label: "Cutoff Date", labelHi: "आज दिनांक", x: 266, y: 381, w: 60, h: 18, page: 2, language: "en" }),
  p({ key: "p2_deponent_name", label: "Deponent Name", labelHi: "शपथग्रहीता नाम", x: 103, y: 495, w: 123, h: 18, page: 2, language: "hi" }),
  p({ key: "p2_order_date", label: "Order Date", labelHi: "आदेश दिनांक", x: 217, y: 686, w: 60, h: 18, page: 2, language: "en" }),

  // ================= PAGE 3: Applicant Notary Affidavit 2 (Duplicate Copy) =================
  p({ key: "p3_applicant_name", label: "Applicant Name", labelHi: "शपथ पत्र (प्रति 2): आवेदक का नाम", x: 118, y: 145, w: 155, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_father_husband", label: "Father/Husband", labelHi: "पुत्र/पत्नी श्री", x: 378, y: 145, w: 130, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_age", label: "Age", labelHi: "उम्र", x: 47, y: 162, w: 36, h: 18, page: 3, language: "en" }),
  p({ key: "p3_present_address", label: "Present Address", labelHi: "वर्तमान पूर्ण पता", x: 213, y: 162, w: 358, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_relation", label: "Relation", labelHi: "लड़का/लड़की से संबंध", x: 201, y: 179, w: 76, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_mother_name", label: "Mother Name", labelHi: "माता का नाम", x: 195, y: 205, w: 180, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 64, y: 221, w: 175, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_gender", label: "Gender", labelHi: "लिंग (पु./म.)", x: 270, y: 221, w: 60, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_dob", label: "DOB", labelHi: "जन्म तिथि", x: 382, y: 221, w: 95, h: 18, page: 3, language: "en" }),
  p({ key: "p3_birth_address", label: "Birth Place Address", labelHi: "जन्म स्थान का पूर्ण पता", x: 88, y: 237, w: 450, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_ward_no", label: "Ward No", labelHi: "वार्ड नं.", x: 123, y: 253, w: 34, h: 18, page: 3, language: "en" }),
  p({ key: "p3_father_name", label: "Father Name", labelHi: "पिता का नाम", x: 232, y: 253, w: 166, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_address_at_birth", label: "Address at Birth", labelHi: "जन्म के समय माता/पिता का पता", x: 105, y: 269, w: 388, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_permanent_address", label: "Permanent Address", labelHi: "माता-पिता का स्थाई पता", x: 125, y: 285, w: 445, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_birth_town_village", label: "Town/Village", labelHi: "शहर/गाँव", x: 81, y: 301, w: 140, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_entry_date", label: "Cutoff Date", labelHi: "आज दिनांक", x: 266, y: 381, w: 60, h: 18, page: 3, language: "en" }),
  p({ key: "p3_deponent_name", label: "Deponent Name", labelHi: "शपथग्रहीता नाम", x: 103, y: 495, w: 123, h: 18, page: 3, language: "hi" }),
  p({ key: "p3_order_date", label: "Order Date", labelHi: "आदेश दिनांक", x: 217, y: 686, w: 60, h: 18, page: 3, language: "en" }),

  // ================= PAGE 4: Witness 1 Affidavit =================
  p({ key: "p4_witness_name", label: "Witness 1 Name", labelHi: "गवाह 1 का नाम", x: 83, y: 133, w: 168, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_witness_father", label: "Witness 1 Father", labelHi: "गवाह 1 के पिता", x: 328, y: 133, w: 158, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_witness_age", label: "Witness 1 Age", labelHi: "उम्र", x: 510, y: 133, w: 38, h: 18, page: 4, language: "en" }),
  p({ key: "p4_witness_caste", label: "Witness 1 Caste", labelHi: "जाति", x: 99, y: 151, w: 96, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_witness_address", label: "Witness 1 Address", labelHi: "निवासी पता", x: 227, y: 151, w: 332, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_witness_tehsil", label: "Witness 1 Tehsil", labelHi: "तहसील", x: 111, y: 170, w: 136, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_witness_district", label: "Witness 1 District", labelHi: "जिला", x: 272, y: 170, w: 133, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_native_village", label: "Native Village", labelHi: "मूल निवासी ग्राम", x: 284, y: 211, w: 133, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_family_village", label: "Family Village", labelHi: "सपरिवार निवास ग्राम", x: 185, y: 229, w: 116, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 229, y: 265, w: 126, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_child_parent", label: "Child Parent", labelHi: "पुत्र/पुत्री श्री", x: 432, y: 265, w: 128, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_child_caste", label: "Child Caste", labelHi: "जाति", x: 116, y: 283, w: 110, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_child_address", label: "Child Address", labelHi: "निवासी", x: 265, y: 283, w: 294, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_child_tehsil", label: "Child Tehsil", labelHi: "तहसील", x: 134, y: 301, w: 116, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_child_district", label: "Child District", labelHi: "जिला", x: 274, y: 301, w: 124, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_child_dob", label: "Child DOB", labelHi: "जन्म दिनांक", x: 452, y: 301, w: 96, h: 18, page: 4, language: "en" }),
  p({ key: "p4_child_birth_place", label: "Birth Place", labelHi: "जन्म स्थान (ग्राम/शहर)", x: 149, y: 320, w: 126, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_witness_date", label: "Date", labelHi: "दिनांक", x: 144, y: 390, w: 91, h: 18, page: 4, language: "en" }),
  p({ key: "p4_witness_place", label: "Place", labelHi: "स्थान", x: 114, y: 408, w: 121, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_witness_mobile", label: "Mobile No.", labelHi: "मोबाइल नं.", x: 458, y: 452, w: 102, h: 18, page: 4, language: "en" }),
  p({ key: "p4_verify_name", label: "Verification Deponent", labelHi: "सत्यापनकर्ता नाम", x: 109, y: 514, w: 174, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_verify_date", label: "Verify Date", labelHi: "सत्यापन दिनांक", x: 144, y: 589, w: 91, h: 18, page: 4, language: "en" }),
  p({ key: "p4_verify_place", label: "Verify Place", labelHi: "सत्यापन स्थान", x: 115, y: 607, w: 121, h: 18, page: 4, language: "hi" }),
  p({ key: "p4_verify_mobile", label: "Verify Mobile", labelHi: "मोबाइल नं.", x: 457, y: 662, w: 96, h: 18, page: 4, language: "en" }),

  // ================= PAGE 5: Witness 2 Affidavit =================
  p({ key: "p5_witness_name", label: "Witness 2 Name", labelHi: "गवाह 2 का नाम", x: 83, y: 133, w: 168, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_witness_father", label: "Witness 2 Father", labelHi: "गवाह 2 के पिता", x: 328, y: 133, w: 158, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_witness_age", label: "Witness 2 Age", labelHi: "उम्र", x: 510, y: 133, w: 38, h: 18, page: 5, language: "en" }),
  p({ key: "p5_witness_caste", label: "Witness 2 Caste", labelHi: "जाति", x: 99, y: 151, w: 96, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_witness_address", label: "Witness 2 Address", labelHi: "निवासी पता", x: 227, y: 151, w: 332, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_witness_tehsil", label: "Witness 2 Tehsil", labelHi: "तहसील", x: 111, y: 170, w: 136, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_witness_district", label: "Witness 2 District", labelHi: "जिला", x: 272, y: 170, w: 133, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_native_village", label: "Native Village", labelHi: "मूल निवासी ग्राम", x: 284, y: 211, w: 133, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_family_village", label: "Family Village", labelHi: "सपरिवार निवास ग्राम", x: 185, y: 229, w: 116, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 229, y: 265, w: 126, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_child_parent", label: "Child Parent", labelHi: "पुत्र/पुत्री श्री", x: 432, y: 265, w: 128, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_child_caste", label: "Child Caste", labelHi: "जाति", x: 116, y: 283, w: 110, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_child_address", label: "Child Address", labelHi: "निवासी", x: 265, y: 283, w: 294, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_child_tehsil", label: "Child Tehsil", labelHi: "तहसील", x: 134, y: 301, w: 116, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_child_district", label: "Child District", labelHi: "जिला", x: 274, y: 301, w: 124, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_child_dob", label: "Child DOB", labelHi: "जन्म दिनांक", x: 452, y: 301, w: 96, h: 18, page: 5, language: "en" }),
  p({ key: "p5_child_birth_place", label: "Birth Place", labelHi: "जन्म स्थान (ग्राम/शहर)", x: 149, y: 320, w: 126, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_witness_date", label: "Date", labelHi: "दिनांक", x: 144, y: 390, w: 91, h: 18, page: 5, language: "en" }),
  p({ key: "p5_witness_place", label: "Place", labelHi: "स्थान", x: 114, y: 408, w: 121, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_witness_mobile", label: "Mobile No.", labelHi: "मोबाइल नं.", x: 458, y: 452, w: 102, h: 18, page: 5, language: "en" }),
  p({ key: "p5_verify_name", label: "Verification Deponent", labelHi: "सत्यापनकर्ता नाम", x: 109, y: 514, w: 174, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_verify_date", label: "Verify Date", labelHi: "सत्यापन दिनांक", x: 144, y: 589, w: 91, h: 18, page: 5, language: "en" }),
  p({ key: "p5_verify_place", label: "Verify Place", labelHi: "सत्यापन स्थान", x: 115, y: 607, w: 121, h: 18, page: 5, language: "hi" }),
  p({ key: "p5_verify_mobile", label: "Verify Mobile", labelHi: "मोबाइल नं.", x: 457, y: 662, w: 96, h: 18, page: 5, language: "en" }),

  // ================= PAGE 6: VDO / Executive Officer & Sarpanch Report =================
  // Part A: VDO Report
  p({ key: "p6_vdo_village", label: "Village/Town", labelHi: "ग्राम/कस्बा", x: 313, y: 111, w: 116, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_vdo_panchayat", label: "Panchayat", labelHi: "ग्राम पंचायत/नगरपालिका", x: 106, y: 129, w: 113, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_vdo_tehsil", label: "Tehsil", labelHi: "तहसील", x: 265, y: 129, w: 96, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_vdo_district", label: "District", labelHi: "जिला", x: 398, y: 129, w: 96, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_vdo_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 158, y: 147, w: 144, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_vdo_parent_name", label: "Parent Name", labelHi: "पुत्र/पुत्री/पत्नी", x: 390, y: 147, w: 164, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_vdo_birth_village", label: "Birth Village", labelHi: "जन्म ग्राम/कस्बा", x: 146, y: 165, w: 121, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_vdo_birth_tehsil", label: "Birth Tehsil", labelHi: "तहसील", x: 313, y: 165, w: 93, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_vdo_birth_district", label: "Birth District", labelHi: "जिला", x: 443, y: 165, w: 111, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_vdo_birth_date", label: "Birth Date", labelHi: "जन्म दिनांक", x: 142, y: 183, w: 114, h: 18, page: 6, language: "en" }),
  p({ key: "p6_vdo_date", label: "Date", labelHi: "रिपोर्ट दिनांक", x: 103, y: 238, w: 101, h: 18, page: 6, language: "en" }),
  p({ key: "p6_vdo_office_panchayat", label: "Office Panchayat", labelHi: "कार्यालय पंचायत", x: 455, y: 310, w: 89, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_vdo_mobile", label: "Officer Mobile", labelHi: "मोबाइल नं.", x: 438, y: 328, w: 106, h: 18, page: 6, language: "en" }),

  // Part B: Sarpanch Report
  p({ key: "p6_sarpanch_village", label: "Village", labelHi: "ग्राम", x: 276, y: 408, w: 118, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_sarpanch_patwar", label: "Patwar Circle", labelHi: "पटवार हल्का", x: 466, y: 408, w: 88, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_sarpanch_tehsil", label: "Tehsil", labelHi: "तहसील", x: 108, y: 426, w: 131, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_sarpanch_district", label: "District", labelHi: "जिला", x: 275, y: 426, w: 116, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_sarpanch_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 67, y: 444, w: 194, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_sarpanch_parent_name", label: "Parent Name", labelHi: "पुत्र/पुत्री/पत्नी", x: 349, y: 444, w: 186, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_sarpanch_birth_village", label: "Birth Village", labelHi: "जन्म ग्राम/कस्बा", x: 128, y: 462, w: 118, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_sarpanch_birth_tehsil", label: "Birth Tehsil", labelHi: "तहसील", x: 292, y: 462, w: 121, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_sarpanch_birth_district", label: "Birth District", labelHi: "जिला", x: 449, y: 462, w: 91, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_sarpanch_birth_date", label: "Birth Date", labelHi: "जन्म दिनांक", x: 130, y: 480, w: 93, h: 18, page: 6, language: "en" }),
  p({ key: "p6_sarpanch_date", label: "Date", labelHi: "रिपोर्ट दिनांक", x: 104, y: 517, w: 101, h: 18, page: 6, language: "en" }),
  p({ key: "p6_sarpanch_office_panchayat", label: "Office Panchayat", labelHi: "कार्यालय पंचायत", x: 455, y: 615, w: 89, h: 18, page: 6, language: "hi" }),
  p({ key: "p6_sarpanch_mobile", label: "Sarpanch Mobile", labelHi: "सरपंच मोबाइल नं.", x: 438, y: 633, w: 106, h: 18, page: 6, language: "en" }),
];

export default function BirthCertificatePage() {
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
      // Page 1
      p1_tehsil: "बस्सी",
      p1_district: "जयपुर",
      p1_applicant_name: "दिनेश कुमार शर्मा",
      p1_child_relation: "पुत्र",
      p1_mother_name: "सुनीता शर्मा",
      p1_father_name: "दिनेश कुमार शर्मा",
      p1_caste: "ब्राह्मण",
      p1_resident: "ग्राम रामपुरा, तहसील बस्सी, जिला जयपुर (राज.)",
      p1_child_name: "आर्यन शर्मा",
      p1_child_dob: "15/08/2023",
      p1_witness1: "सुरेश चंद शर्मा (शिक्षक, रा.उ.मा.वि. रामपुरा)",
      p1_witness2: "कैलाश नारायण वर्मा (सरपंच, ग्रा.पं. रामपुरा)",
      p1_birth_place: "घर पर, ग्राम रामपुरा, तहसील बस्सी, जयपुर",
      p1_relation_declare: "पुत्र",
      p1_declare_date: "30/11/2026",
      p1_applicant_sign_name: "दिनेश कुमार शर्मा",
      p1_applicant_sign_address: "ग्राम रामपुरा, बस्सी, जयपुर, मो. 9829123456",

      // Page 2 & 3: Notary Affidavit
      p2_applicant_name: "दिनेश कुमार शर्मा",
      p2_father_husband: "श्री मोहनलाल शर्मा",
      p2_age: "32",
      p2_present_address: "मकान नं. 45, ब्राह्मण मोहल्ला, ग्राम रामपुरा, बस्सी, जयपुर",
      p2_relation: "पिता",
      p2_mother_name: "सुनीता शर्मा",
      p2_child_name: "आर्यन शर्मा",
      p2_gender: "पुत्र (पुरुष)",
      p2_dob: "15/08/2023",
      p2_birth_address: "घर पर, मकान नं. 45, ग्राम रामपुरा, तहसील बस्सी, जयपुर",
      p2_ward_no: "04",
      p2_father_name: "दिनेश कुमार शर्मा",
      p2_address_at_birth: "मकान नं. 45, ग्राम रामपुरा, तहसील बस्सी, जिला जयपुर",
      p2_permanent_address: "ग्राम रामपुरा, तहसील बस्सी, जिला जयपुर (राज.) - 303301",
      p2_birth_town_village: "रामपुरा",
      p2_entry_date: "30/11/2026",
      p2_deponent_name: "दिनेश कुमार शर्मा",
      p2_order_date: "30/11/2026",

      p3_applicant_name: "दिनेश कुमार शर्मा",
      p3_father_husband: "श्री मोहनलाल शर्मा",
      p3_age: "32",
      p3_present_address: "मकान नं. 45, ब्राह्मण मोहल्ला, ग्राम रामपुरा, बस्सी, जयपुर",
      p3_relation: "पिता",
      p3_mother_name: "सुनीता शर्मा",
      p3_child_name: "आर्यन शर्मा",
      p3_gender: "पुत्र (पुरुष)",
      p3_dob: "15/08/2023",
      p3_birth_address: "घर पर, मकान नं. 45, ग्राम रामपुरा, तहसील बस्सी, जयपुर",
      p3_ward_no: "04",
      p3_father_name: "दिनेश कुमार शर्मा",
      p3_address_at_birth: "मकान नं. 45, ग्राम रामपुरा, तहसील बस्सी, जिला जयपुर",
      p3_permanent_address: "ग्राम रामपुरा, तहसील बस्सी, जिला जयपुर (राज.) - 303301",
      p3_birth_town_village: "रामपुरा",
      p3_entry_date: "30/11/2026",
      p3_deponent_name: "दिनेश कुमार शर्मा",
      p3_order_date: "30/11/2026",

      // Page 4: Witness 1
      p4_witness_name: "सुरेश चंद शर्मा",
      p4_witness_father: "श्री राधेश्याम शर्मा",
      p4_witness_age: "48",
      p4_witness_caste: "ब्राह्मण",
      p4_witness_address: "ग्राम रामपुरा, तहसील बस्सी, जिला जयपुर",
      p4_witness_tehsil: "बस्सी",
      p4_witness_district: "जयपुर",
      p4_native_village: "रामपुरा",
      p4_family_village: "रामपुरा",
      p4_child_name: "आर्यन शर्मा",
      p4_child_parent: "श्री दिनेश कुमार शर्मा",
      p4_child_caste: "ब्राह्मण",
      p4_child_address: "ग्राम रामपुरा, तहसील बस्सी, जिला जयपुर",
      p4_child_tehsil: "बस्सी",
      p4_child_district: "जयपुर",
      p4_child_dob: "15/08/2023",
      p4_child_birth_place: "रामपुरा",
      p4_witness_date: "30/11/2026",
      p4_witness_place: "बस्सी, जयपुर",
      p4_witness_mobile: "9829123456",
      p4_verify_name: "सुरेश चंद शर्मा",
      p4_verify_date: "30/11/2026",
      p4_verify_place: "बस्सी, जयपुर",
      p4_verify_mobile: "9829123456",

      // Page 5: Witness 2
      p5_witness_name: "कैलाश नारायण वर्मा",
      p5_witness_father: "श्री बद्री प्रसाद वर्मा",
      p5_witness_age: "52",
      p5_witness_caste: "वर्मा",
      p5_witness_address: "ग्राम पंचायत रामपुरा, तहसील बस्सी, जयपुर",
      p5_witness_tehsil: "बस्सी",
      p5_witness_district: "जयपुर",
      p5_native_village: "रामपुरा",
      p5_family_village: "रामपुरा",
      p5_child_name: "आर्यन शर्मा",
      p5_child_parent: "श्री दिनेश कुमार शर्मा",
      p5_child_caste: "ब्राह्मण",
      p5_child_address: "ग्राम रामपुरा, तहसील बस्सी, जिला जयपुर",
      p5_child_tehsil: "बस्सी",
      p5_child_district: "जयपुर",
      p5_child_dob: "15/08/2023",
      p5_child_birth_place: "रामपुरा",
      p5_witness_date: "30/11/2026",
      p5_witness_place: "रामपुरा, बस्सी",
      p5_witness_mobile: "9414234567",
      p5_verify_name: "कैलाश नारायण वर्मा",
      p5_verify_date: "30/11/2026",
      p5_verify_place: "रामपुरा, बस्सी",
      p5_verify_mobile: "9414234567",

      // Page 6: Part A (VDO) & Part B (Sarpanch)
      p6_vdo_village: "रामपुरा",
      p6_vdo_panchayat: "रामपुरा",
      p6_vdo_tehsil: "बस्सी",
      p6_vdo_district: "जयपुर",
      p6_vdo_child_name: "आर्यन शर्मा",
      p6_vdo_parent_name: "दिनेश कुमार शर्मा",
      p6_vdo_birth_village: "रामपुरा",
      p6_vdo_birth_tehsil: "बस्सी",
      p6_vdo_birth_district: "जयपुर",
      p6_vdo_birth_date: "15/08/2023",
      p6_vdo_date: "30/11/2026",
      p6_vdo_office_panchayat: "ग्रा.पं. रामपुरा",
      p6_vdo_mobile: "9413012345",

      p6_sarpanch_village: "रामपुरा",
      p6_sarpanch_patwar: "रामपुरा",
      p6_sarpanch_tehsil: "बस्सी",
      p6_sarpanch_district: "जयपुर",
      p6_sarpanch_child_name: "आर्यन शर्मा",
      p6_sarpanch_parent_name: "दिनेश कुमार शर्मा",
      p6_sarpanch_birth_village: "रामपुरा",
      p6_sarpanch_birth_tehsil: "बस्सी",
      p6_sarpanch_birth_district: "जयपुर",
      p6_sarpanch_birth_date: "15/08/2023",
      p6_sarpanch_date: "30/11/2026",
      p6_sarpanch_office_panchayat: "ग्रा.पं. रामपुरा",
      p6_sarpanch_mobile: "9414234567",
    });
    setToast("जन्म प्रमाण पत्र का नमूना डेटा भर दिया गया है (Sample data filled for all 6 pages)");
  }

  function handleClear() {
    setValues({});
    setErrors({});
    setToast("फ़ॉर्म साफ़ कर दिया गया है");
  }

  async function handleSave() {
    const applicantName = values.p1_applicant_name || values.p2_applicant_name || values.p1_child_name;
    if (!applicantName) {
      setErrors({ p1_applicant_name: "प्रार्थी अथवा बच्चे का नाम आवश्यक है" });
      setToast("कृपया प्रार्थी अथवा बच्चे का नाम दर्ज करें");
      return;
    }
    setBusy(true);
    try {
      const res = await api<{ id: string }>("/api/submissions", {
        body: {
          formCode: "8-b",
          values,
          customerName: applicantName || "आर्यन शर्मा (दिनेश कुमार शर्मा)",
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
              <Badge tone="saffron">8-b</Badge>
              <Badge tone="gray">जन्म और मृत्यु</Badge>
              <span className="text-xs text-gray-500 font-medium hidden sm:inline">6-Page Authentic Rajasthan Form</span>
            </div>
            <h1 className="text-base font-bold text-gray-900 mt-0.5">
              जन्म प्रमाण-पत्र हेतु आवेदन-पत्र (Birth Certificate Application)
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
            title="6-पेज का पूरा वास्तविक राजस्थान नमूना भरें"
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
          ✍️ <strong>सीधे दस्तावेज़ पर भरें:</strong> दस्तावेज़ में बने खाली खानों या डॉटेड लाइनों पर क्लिक करके टाइप करें। (6 पेज: 1-तहसीलदार आवेदन, 2-शपथ पत्र, 3-प्रति, 4-गवाह 1, 5-गवाह 2, 6-VDO व सरपंच रिपोर्ट)
        </span>
        <span className="font-medium text-amber-950">
          {typingLang === "hi" ? "🔤 हिंदी मोड सक्रिय: अंग्रेज़ी में लिखें, Space दबाते ही देवनागरी होगा (Ctrl+G)" : "🔤 English Mode: Direct English text (Ctrl+G)"}
        </span>
      </div>

      {/* The Authentic 6-Page Government PDF Document with Interactive Field Overlay */}
      <div className="flex flex-col items-center">
        <PdfPreview
          src="/Janm%20Praman%20Patra.pdf"
          placements={BIRTH_PLACEMENTS}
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
