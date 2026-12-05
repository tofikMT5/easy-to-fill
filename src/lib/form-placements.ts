import type { Placement } from "./types";

function makeHelper(defaultFontSize: number) {
  return function p(item: Partial<Placement> & { key: string; label: string; labelHi: string; x: number; y: number; w: number; h: number; page: number }): Placement {
    return {
      type: "text",
      fontSize: defaultFontSize,
      language: "hi",
      group: "general",
      required: false,
      uppercase: false,
      align: "left",
      ...item,
    };
  };
}

const p12 = makeHelper(12);
const p115 = makeHelper(11.5);
const p11 = makeHelper(11);

export const INCOME_PLACEMENTS: Placement[] = [
  // --- Page 1 ---
  // 1. Service Type checkboxes (ग्रामीण / नगरीय)
  p12({ key: "service_type_gramin", type: "checkbox", label: "Rural", labelHi: "ग्रामीण", x: 270, y: 64, w: 72, h: 22, page: 1 }),
  p12({ key: "service_type_nagariya", type: "checkbox", label: "Urban", labelHi: "नगरीय", x: 344, y: 64, w: 72, h: 22, page: 1 }),

  // 2. Applicant Name (label ends at 140.0, dots start at 146.2, input at 152)
  p12({ key: "applicant_name", type: "text", label: "Applicant Name", labelHi: "प्रार्थी का नाम", x: 152, y: 88, w: 412, h: 20, page: 1, language: "hi", required: true }),

  // 3. Father / Husband / Guardian Name (label ends at 193.7, dots start at 200.2, input at 208)
  p12({ key: "guardian_name", type: "text", label: "Father/Husband/Guardian Name", labelHi: "पिता/पति/संरक्षक का नाम", x: 208, y: 117, w: 356, h: 20, page: 1, language: "hi", required: true }),

  // 4. Mother Name (label ends at 140.0, dots start at 146.5, input at 152)
  p12({ key: "mother_name", type: "text", label: "Mother Name", labelHi: "माता का नाम", x: 152, y: 152, w: 412, h: 20, page: 1, language: "hi" }),

  // 5(क) House No & Mobile
  p12({ key: "house_no", type: "text", label: "House No.", labelHi: "मकान नम्बर", x: 148, y: 208, w: 120, h: 20, page: 1, language: "en" }),
  p12({ key: "mobile_no", type: "text", label: "Mobile No.", labelHi: "मोबाईल नम्बर", x: 355, y: 208, w: 207, h: 20, page: 1, language: "en" }),

  // 5(ख) Mohalla / Post (label ends at 142.6, input at 156)
  p12({ key: "mohalla_post", type: "text", label: "Mohalla / Post", labelHi: "मौहल्ला/पोस्ट", x: 156, y: 238, w: 406, h: 20, page: 1, language: "hi" }),

  // 5(ग) District & 5(घ) Tehsil
  p12({ key: "janpad", type: "text", label: "District / Janpad", labelHi: "जनपद", x: 122, y: 269, w: 185, h: 20, page: 1, language: "hi" }),
  p12({ key: "tehsil", type: "text", label: "Tehsil", labelHi: "तहसील", x: 378, y: 269, w: 184, h: 20, page: 1, language: "hi" }),

  // 5(ङ) Village Name (label ends at 180.4, input at 196)
  p12({ key: "village_name", type: "text", label: "Village Name (Hindi)", labelHi: "ग्राम का नाम (हिंदी में)", x: 196, y: 297, w: 366, h: 20, page: 1, language: "hi" }),

  // 6. Permanent Address (Line 1 & Line 2)
  p12({ key: "permanent_address_1", type: "text", label: "Permanent Address (Line 1)", labelHi: "स्थाई पता (पंक्ति 1)", x: 138, y: 325, w: 424, h: 20, page: 1, language: "hi" }),
  p12({ key: "permanent_address_2", type: "text", label: "Permanent Address (Line 2)", labelHi: "स्थाई पता (पंक्ति 2)", x: 88, y: 346, w: 474, h: 20, page: 1, language: "hi" }),

  // 7. Occupation (label ends at 118.1, input at 130)
  p12({ key: "occupation", type: "text", label: "Occupation", labelHi: "व्यवसाय", x: 130, y: 376, w: 432, h: 20, page: 1, language: "hi" }),

  // 8. Family Members Table (5 rows x 3 input columns)
  // Row 1 (top 477, h 25.5)
  p12({ key: "member_1_name", type: "text", label: "Member 1 Name", labelHi: "सदस्य 1 का नाम", x: 112, y: 477, w: 163, h: 25.5, page: 1, language: "hi" }),
  p12({ key: "member_1_occ", type: "text", label: "Member 1 Occupation", labelHi: "सदस्य 1 व्यवसाय", x: 277, y: 477, w: 137, h: 25.5, page: 1, language: "hi" }),
  p12({ key: "member_1_inc", type: "text", label: "Member 1 Income", labelHi: "सदस्य 1 आय (वार्षिक)", x: 416, y: 477, w: 136, h: 25.5, page: 1, language: "en" }),

  // Row 2 (top 503, h 25.5)
  p12({ key: "member_2_name", type: "text", label: "Member 2 Name", labelHi: "सदस्य 2 का नाम", x: 112, y: 503, w: 163, h: 25.5, page: 1, language: "hi" }),
  p12({ key: "member_2_occ", type: "text", label: "Member 2 Occupation", labelHi: "सदस्य 2 व्यवसाय", x: 277, y: 503, w: 137, h: 25.5, page: 1, language: "hi" }),
  p12({ key: "member_2_inc", type: "text", label: "Member 2 Income", labelHi: "सदस्य 2 आय (वार्षिक)", x: 416, y: 503, w: 136, h: 25.5, page: 1, language: "en" }),

  // Row 3 (top 529, h 25.5)
  p12({ key: "member_3_name", type: "text", label: "Member 3 Name", labelHi: "सदस्य 3 का नाम", x: 112, y: 529, w: 163, h: 25.5, page: 1, language: "hi" }),
  p12({ key: "member_3_occ", type: "text", label: "Member 3 Occupation", labelHi: "सदस्य 3 व्यवसाय", x: 277, y: 529, w: 137, h: 25.5, page: 1, language: "hi" }),
  p12({ key: "member_3_inc", type: "text", label: "Member 3 Income", labelHi: "सदस्य 3 आय (वार्षिक)", x: 416, y: 529, w: 136, h: 25.5, page: 1, language: "en" }),

  // Row 4 (top 555, h 25.5)
  p12({ key: "member_4_name", type: "text", label: "Member 4 Name", labelHi: "सदस्य 4 का नाम", x: 112, y: 555, w: 163, h: 25.5, page: 1, language: "hi" }),
  p12({ key: "member_4_occ", type: "text", label: "Member 4 Occupation", labelHi: "सदस्य 4 व्यवसाय", x: 277, y: 555, w: 137, h: 25.5, page: 1, language: "hi" }),
  p12({ key: "member_4_inc", type: "text", label: "Member 4 Income", labelHi: "सदस्य 4 आय (वार्षिक)", x: 416, y: 555, w: 136, h: 25.5, page: 1, language: "en" }),

  // Row 5 (top 581, h 26.5)
  p12({ key: "member_5_name", type: "text", label: "Member 5 Name", labelHi: "सदस्य 5 का नाम", x: 112, y: 581, w: 163, h: 26.5, page: 1, language: "hi" }),
  p12({ key: "member_5_occ", type: "text", label: "Member 5 Occupation", labelHi: "सदस्य 5 व्यवसाय", x: 277, y: 581, w: 137, h: 26.5, page: 1, language: "hi" }),
  p12({ key: "member_5_inc", type: "text", label: "Member 5 Income", labelHi: "सदस्य 5 आय (वार्षिक)", x: 416, y: 581, w: 136, h: 26.5, page: 1, language: "en" }),

  // 9. Categories
  p12({ key: "unskilled_income", type: "text", label: "Unskilled Labour Income", labelHi: "9.1 अकुशल भूमिहीन मजदूर आय रु.", x: 315, y: 649, w: 247, h: 20, page: 1, language: "en" }),
  p12({ key: "skilled_income", type: "text", label: "Skilled Labour Income", labelHi: "9.2 कुशल मजदूर आय रु.", x: 295, y: 678, w: 267, h: 20, page: 1, language: "en" }),
  p12({ key: "agri_village", type: "text", label: "Agri Village", labelHi: "9.3 ग्राम", x: 212, y: 706, w: 82, h: 20, page: 1, language: "hi" }),
  p12({ key: "agri_area", type: "text", label: "Agri Area (Hectares)", labelHi: "क्षेत्रफल (हे०)", x: 372, y: 706, w: 80, h: 20, page: 1, language: "en" }),
  p12({ key: "agri_income", type: "text", label: "Agri Income", labelHi: "आय रु.", x: 504, y: 706, w: 62, h: 20, page: 1, language: "en" }),

  // --- Page 2 ---
  p12({ key: "pension_income", type: "text", label: "Pension Income", labelHi: "9.4 पेंशन से आय रु.", x: 158, y: 38, w: 220, h: 20, page: 2, language: "en" }),
  p12({ key: "service_income", type: "text", label: "Service Income", labelHi: "9.5 सेवायोजन से आय रु.", x: 358, y: 67, w: 204, h: 20, page: 2, language: "en" }),
  p12({ key: "business_income", type: "text", label: "Business Income", labelHi: "9.6 निजी व्यवसाय से आय रु.", x: 335, y: 115, w: 227, h: 20, page: 2, language: "en" }),
  p12({ key: "other_income", type: "text", label: "Other Sources Income", labelHi: "9.7 अन्य स्रोतों से आय रु.", x: 172, y: 144, w: 208, h: 20, page: 2, language: "en" }),
  p12({ key: "total_income", type: "text", label: "Total Annual Family Income", labelHi: "10. परिवार की कुल वार्षिक आय रु.", x: 228, y: 172, w: 212, h: 20, page: 2, language: "en" }),
  p12({ key: "purpose", type: "text", label: "Purpose of Certificate", labelHi: "11. प्रमाण पत्र बनवाने का कारण", x: 208, y: 200, w: 354, h: 20, page: 2, language: "hi" }),
];

export const CASTE_PLACEMENTS: Placement[] = [
  // --- Page 1: Main Application & Patwar Report ---
  // Top Table
  p115({ key: "aadhaar_no", label: "Aadhaar No.", labelHi: "आधार नम्बर", x: 302, y: 126, w: 134, h: 18, page: 1, language: "en" }),
  p115({ key: "bhamashah_no", label: "Bhamashah / Jan Aadhaar No.", labelHi: "भामाशाह / जन आधार संख्या", x: 302, y: 146, w: 134, h: 18, page: 1, language: "en" }),

  // 1 & 2. Applicant & Guardian Name
  p115({ key: "applicant_name", label: "Applicant Name", labelHi: "प्रार्थी का नाम", x: 226, y: 168, w: 211, h: 19, page: 1, language: "hi", required: true }),
  p115({ key: "guardian_name", label: "Father Name", labelHi: "पिता का नाम", x: 226, y: 197, w: 211, h: 19, page: 1, language: "hi", required: true }),

  // 3. Addresses
  p115({ key: "present_address", label: "Present Address", labelHi: "वर्तमान पता", x: 226, y: 225, w: 329, h: 25, page: 1, language: "hi" }),
  p115({ key: "permanent_address", label: "Permanent Address", labelHi: "स्थाई पता", x: 226, y: 265, w: 330, h: 26, page: 1, language: "hi" }),

  // 4. Village, Tehsil, District
  p115({ key: "village_city", label: "Village / City", labelHi: "गाँव / शहर", x: 149, y: 298, w: 99, h: 19, page: 1, language: "hi" }),
  p115({ key: "tehsil", label: "Tehsil", labelHi: "तहसील", x: 305, y: 298, w: 99, h: 19, page: 1, language: "hi" }),
  p115({ key: "district", label: "District", labelHi: "जिला", x: 456, y: 298, w: 99, h: 19, page: 1, language: "hi" }),

  // 5. DOB, Birth Place, Age
  p115({ key: "dob", label: "Date of Birth", labelHi: "जन्म दिनांक", x: 150, y: 329, w: 132, h: 19, page: 1, language: "en" }),
  p115({ key: "birth_place", label: "Birth Place", labelHi: "जन्म स्थान", x: 356, y: 329, w: 136, h: 19, page: 1, language: "hi" }),
  p115({ key: "age", label: "Age", labelHi: "उम्र", x: 522, y: 329, w: 33, h: 19, page: 1, language: "en" }),

  // 6. Gender & Marital Status Checkboxes
  p115({ key: "gender_male", type: "checkbox", label: "Male", labelHi: "पुरूष", x: 148, y: 362, w: 23, h: 19, page: 1 }),
  p115({ key: "gender_female", type: "checkbox", label: "Female", labelHi: "महिला", x: 218, y: 362, w: 23, h: 19, page: 1 }),
  p115({ key: "marital_married", type: "checkbox", label: "Married", labelHi: "विवाहित", x: 394, y: 362, w: 23, h: 19, page: 1 }),
  p115({ key: "marital_unmarried", type: "checkbox", label: "Unmarried", labelHi: "अविवाहित", x: 478, y: 362, w: 23, h: 19, page: 1 }),

  // 7. Religion, Caste, Subcaste (Applicant)
  p115({ key: "religion_applicant", label: "Applicant Religion", labelHi: "धर्म (आवेदक)", x: 149, y: 395, w: 93, h: 19, page: 1, language: "hi" }),
  p115({ key: "caste_category", label: "Caste Category", labelHi: "जाति (SC/ST)", x: 286, y: 395, w: 112, h: 19, page: 1, language: "hi" }),
  p115({ key: "subcaste_applicant", label: "Applicant Subcaste", labelHi: "उपजाति (आवेदक)", x: 456, y: 395, w: 99, h: 19, page: 1, language: "hi" }),

  // 8. Religion, Caste, Subcaste (Father)
  p115({ key: "religion_father", label: "Father Religion", labelHi: "धर्म (पिता का)", x: 149, y: 424, w: 93, h: 19, page: 1, language: "hi" }),
  p115({ key: "caste_father", label: "Father Caste", labelHi: "जाति (पिता की)", x: 286, y: 424, w: 112, h: 19, page: 1, language: "hi" }),
  p115({ key: "subcaste_father", label: "Father Subcaste", labelHi: "उपजाति (पिता की)", x: 456, y: 424, w: 99, h: 19, page: 1, language: "hi" }),

  // 9. Caste mentioned in education
  p115({ key: "education_caste", label: "Caste/Religion in Education", labelHi: "शिक्षा/व्यवसाय में जाति-धर्म", x: 414, y: 448, w: 140, h: 19, page: 1, language: "hi" }),

  // 10. Bonafide Resident Checkboxes
  p115({ key: "resident_yes", type: "checkbox", label: "Resident: Yes", labelHi: "मूल निवासी: हाँ", x: 374, y: 470, w: 23, h: 19, page: 1 }),
  p115({ key: "resident_no", type: "checkbox", label: "Resident: No", labelHi: "मूल निवासी: नहीं", x: 440, y: 473, w: 23, h: 19, page: 1 }),

  // 11. Mobile Number
  p115({ key: "mobile_no", label: "Mobile No.", labelHi: "मोबाईल नम्बर", x: 153, y: 492, w: 148, h: 19, page: 1, language: "en" }),

  // Declaration
  p115({ key: "declaration_date", label: "Declaration Date", labelHi: "दिनांक", x: 85, y: 568, w: 133, h: 19, page: 1, language: "en" }),
  p115({ key: "declaration_place", label: "Declaration Place", labelHi: "स्थान", x: 85, y: 595, w: 133, h: 18, page: 1, language: "hi" }),

  // Patwar Report (हलका पटवार जाँच रिपोर्ट)
  p115({ key: "patwar_applicant", label: "Patwar Report: Applicant", labelHi: "पटवारी रिपोर्ट: आवेदक का नाम", x: 428, y: 647, w: 124, h: 19, page: 1, language: "hi" }),
  p115({ key: "patwar_father", label: "Patwar Report: Father", labelHi: "पटवारी रिपोर्ट: पिता का नाम", x: 103, y: 676, w: 153, h: 19, page: 1, language: "hi" }),
  p115({ key: "patwar_resident", label: "Patwar Report: Resident", labelHi: "पटवारी रिपोर्ट: निवासी", x: 298, y: 676, w: 253, h: 19, page: 1, language: "hi" }),
  p115({ key: "patwar_subcaste", label: "Patwar Report: Subcaste", labelHi: "पटवारी रिपोर्ट: उपजाति", x: 298, y: 706, w: 150, h: 19, page: 1, language: "hi" }),
  p115({ key: "patwar_ration_card", label: "Patwar Report: Ration Card No.", labelHi: "राशन कार्ड नम्बर", x: 162, y: 734, w: 213, h: 19, page: 1, language: "en" }),
  p115({ key: "patwar_date", label: "Patwar Report: Date", labelHi: "पटवारी रिपोर्ट: दिनांक", x: 420, y: 734, w: 133, h: 19, page: 1, language: "en" }),

  // --- Page 2: Gawah (Witness) Statements ---
  // Gawah 1
  p115({ key: "gawah1_name", label: "Witness 1 Name", labelHi: "गवाह 1: नाम", x: 56, y: 90, w: 212, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah1_father", label: "Witness 1 Father", labelHi: "गवाह 1: पिता का नाम", x: 344, y: 90, w: 211, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah1_resident", label: "Witness 1 Resident", labelHi: "गवाह 1: निवासी", x: 77, y: 120, w: 478, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah1_dept", label: "Witness 1 Department", labelHi: "गवाह 1: विभाग का नाम", x: 109, y: 149, w: 175, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah1_post", label: "Witness 1 Designation", labelHi: "गवाह 1: पद", x: 320, y: 149, w: 175, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah1_app_name", label: "Witness 1: Applicant Name", labelHi: "गवाह 1: प्रार्थी का नाम", x: 109, y: 209, w: 184, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah1_app_father", label: "Witness 1: Applicant Father", labelHi: "गवाह 1: प्रार्थी के पिता", x: 367, y: 208, w: 188, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah1_app_resident", label: "Witness 1: Applicant Resident", labelHi: "गवाह 1: प्रार्थी निवासी", x: 77, y: 237, w: 478, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah1_subcaste", label: "Witness 1: Applicant Subcaste", labelHi: "गवाह 1: प्रार्थी उपजाति", x: 372, y: 268, w: 131, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah1_date", label: "Witness 1 Date", labelHi: "गवाह 1 दिनांक", x: 95, y: 395, w: 130, h: 19, page: 2, language: "en" }),

  // Gawah 2
  p115({ key: "gawah2_name", label: "Witness 2 Name", labelHi: "गवाह 2: नाम", x: 56, y: 384, w: 212, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah2_father", label: "Witness 2 Father", labelHi: "गवाह 2: पिता का नाम", x: 344, y: 384, w: 211, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah2_resident", label: "Witness 2 Resident", labelHi: "गवाह 2: निवासी", x: 77, y: 413, w: 478, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah2_dept", label: "Witness 2 Department", labelHi: "गवाह 2: विभाग का नाम", x: 109, y: 442, w: 175, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah2_post", label: "Witness 2 Designation", labelHi: "गवाह 2: पद", x: 320, y: 442, w: 175, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah2_app_name", label: "Witness 2: Applicant Name", labelHi: "गवाह 2: प्रार्थी का नाम", x: 109, y: 502, w: 184, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah2_app_father", label: "Witness 2: Applicant Father", labelHi: "गवाह 2: प्रार्थी के पिता", x: 367, y: 501, w: 188, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah2_app_resident", label: "Witness 2: Applicant Resident", labelHi: "गवाह 2: प्रार्थी निवासी", x: 77, y: 530, w: 478, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah2_subcaste", label: "Witness 2: Applicant Subcaste", labelHi: "गवाह 2: प्रार्थी उपजाति", x: 371, y: 560, w: 134, h: 19, page: 2, language: "hi" }),
  p115({ key: "gawah2_date", label: "Witness 2 Date", labelHi: "गवाह 2 दिनांक", x: 95, y: 745, w: 130, h: 19, page: 2, language: "en" }),

  // --- Page 3: Applicant Affidavit (शपथ-पत्र) ---
  p115({ key: "shapath_name", label: "Affidavit Name", labelHi: "शपथकर्ता: नाम", x: 55, y: 80, w: 212, h: 19, page: 3, language: "hi" }),
  p115({ key: "shapath_father", label: "Affidavit Father", labelHi: "शपथकर्ता: पिता का नाम", x: 344, y: 80, w: 212, h: 19, page: 3, language: "hi" }),
  p115({ key: "shapath_resident", label: "Affidavit Resident", labelHi: "शपथकर्ता: निवासी", x: 78, y: 110, w: 478, h: 19, page: 3, language: "hi" }),
  p115({ key: "shapath_village", label: "Affidavit Village / City", labelHi: "शपथकर्ता: गाँव / शहर", x: 98, y: 138, w: 125, h: 19, page: 3, language: "hi" }),
  p115({ key: "shapath_tehsil", label: "Affidavit Tehsil", labelHi: "शपथकर्ता: तहसील", x: 270, y: 139, w: 126, h: 19, page: 3, language: "hi" }),
  p115({ key: "shapath_district", label: "Affidavit District", labelHi: "शपथकर्ता: जिला", x: 431, y: 139, w: 125, h: 19, page: 3, language: "hi" }),
  p115({ key: "shapath_caste", label: "Affidavit Caste / Subcaste", labelHi: "शपथकर्ता: जाति / उपजाति", x: 438, y: 188, w: 118, h: 19, page: 3, language: "hi" }),
  p115({ key: "shapath_date", label: "Affidavit Date", labelHi: "शपथपत्र: दिनांक", x: 95, y: 700, w: 130, h: 19, page: 3, language: "en" }),
];

export const MOOL_NIWAS_PLACEMENTS: Placement[] = [
  // ================= PAGE 1: Main Application Form =================
  // Top Table: Aadhaar & Jan Aadhaar
  p11({ key: "aadhaar_no", label: "Aadhaar No", labelHi: "आवेदक का आधार नंबर", x: 265, y: 55, w: 182, h: 14, page: 1, language: "en" }),
  p11({ key: "bhamashah_no", label: "Jan Aadhaar / Bhamashah", labelHi: "भामाशाह / जन आधार संख्या", x: 265, y: 69, w: 182, h: 14, page: 1, language: "en" }),

  // 1 to 8: General Details
  p11({ key: "applicant_name", label: "Applicant Name", labelHi: "1. प्रार्थी का नाम", x: 198, y: 94, w: 162, h: 18, page: 1, language: "hi", required: true }),
  p11({ key: "father_husband_name", label: "Father / Husband Name", labelHi: "2. पिता/पति का नाम", x: 198, y: 116, w: 162, h: 18, page: 1, language: "hi", required: true }),
  p11({ key: "present_address_1", label: "Present Address Line 1", labelHi: "3. वर्तमान स्थायी पता (पंक्ति 1)", x: 198, y: 136, w: 174, h: 18, page: 1, language: "hi" }),
  p11({ key: "present_address_2", label: "Present Address Line 2", labelHi: "3. वर्तमान स्थायी पता (पंक्ति 2)", x: 198, y: 156, w: 150, h: 18, page: 1, language: "hi" }),
  p11({ key: "native_place", label: "Father Native Place", labelHi: "4. पिता/पति का मूल स्थान", x: 198, y: 176, w: 155, h: 18, page: 1, language: "hi" }),
  p11({ key: "occupation", label: "Occupation", labelHi: "5. पिता/पति का व्यवसाय", x: 198, y: 196, w: 162, h: 18, page: 1, language: "hi" }),
  p11({ key: "occupation_address_1", label: "Occupation Address Line 1", labelHi: "6. व्यवसाय का पता (पंक्ति 1)", x: 198, y: 216, w: 164, h: 18, page: 1, language: "hi" }),
  p11({ key: "occupation_address_2", label: "Occupation Address Line 2", labelHi: "6. व्यवसाय का पता (पंक्ति 2)", x: 198, y: 230, w: 164, h: 18, page: 1, language: "hi" }),
  p11({ key: "birth_place", label: "Birth Place", labelHi: "7. जन्म स्थान", x: 198, y: 243, w: 164, h: 18, page: 1, language: "hi" }),
  p11({ key: "dob", label: "Date of Birth", labelHi: "8. जन्म दिनांक", x: 198, y: 257, w: 160, h: 18, page: 1, language: "en" }),

  // 9: Education Table
  p11({ key: "edu_1to9_school", label: "Class 1-9 School", labelHi: "कक्षा 1 से 9 संस्थान", x: 161, y: 297, w: 147, h: 18, page: 1, language: "hi" }),
  p11({ key: "edu_1to9_place", label: "Class 1-9 Place", labelHi: "कक्षा 1 से 9 स्थान", x: 323, y: 297, w: 47, h: 18, page: 1, language: "hi" }),
  p11({ key: "edu_10th_school", label: "10th School", labelHi: "10वीं संस्थान", x: 161, y: 311, w: 147, h: 18, page: 1, language: "hi" }),
  p11({ key: "edu_10th_place", label: "10th Place", labelHi: "10वीं स्थान", x: 323, y: 311, w: 47, h: 18, page: 1, language: "hi" }),
  p11({ key: "edu_12th_school", label: "12th School", labelHi: "12वीं संस्थान", x: 161, y: 324, w: 147, h: 18, page: 1, language: "hi" }),
  p11({ key: "edu_12th_place", label: "12th Place", labelHi: "12वीं स्थान", x: 323, y: 324, w: 47, h: 18, page: 1, language: "hi" }),
  p11({ key: "edu_grad_school", label: "Graduation College", labelHi: "स्नातक संस्थान", x: 161, y: 338, w: 147, h: 18, page: 1, language: "hi" }),
  p11({ key: "edu_grad_place", label: "Graduation Place", labelHi: "स्नातक स्थान", x: 323, y: 338, w: 47, h: 18, page: 1, language: "hi" }),
  p11({ key: "edu_other", label: "Other Education", labelHi: "अन्य शिक्षा", x: 156, y: 365, w: 140, h: 18, page: 1, language: "hi" }),

  // 10: Property
  p11({ key: "property_line_1", label: "Property Line 1", labelHi: "10. अचल संपत्ति विवरण (पंक्ति 1)", x: 58, y: 404, w: 316, h: 18, page: 1, language: "hi" }),
  p11({ key: "property_line_2", label: "Property Line 2", labelHi: "10. अचल संपत्ति विवरण (पंक्ति 2)", x: 58, y: 417, w: 316, h: 18, page: 1, language: "hi" }),

  // 11 to 13: Voter, Residence duration, Mobile
  p11({ key: "voter_yes", type: "checkbox", label: "Voter Yes", labelHi: "11. मतदाता सूची में नाम (हाँ)", x: 305, y: 432, w: 20, h: 16, page: 1 }),
  p11({ key: "voter_no", type: "checkbox", label: "Voter No", labelHi: "11. मतदाता सूची में नाम (नहीं)", x: 345, y: 432, w: 20, h: 16, page: 1 }),
  p11({ key: "family_years_in_state", label: "Years in Rajasthan", labelHi: "12. परिवार कितने वर्षों से रह रहा है", x: 257, y: 490, w: 115, h: 18, page: 1, language: "hi" }),
  p11({ key: "mobile_no", label: "Mobile No", labelHi: "13. मोबाइल नंबर", x: 257, y: 516, w: 115, h: 18, page: 1, language: "en" }),

  // Right Column Evidence Checkboxes
  p11({ key: "evidence_birth", type: "checkbox", label: "Evidence: Born in Rajasthan", labelHi: "साक्ष्य: राजस्थान में जन्म", x: 486, y: 139, w: 16, h: 16, page: 1 }),
  p11({ key: "evidence_house", type: "checkbox", label: "Evidence: 10 Yrs Residence", labelHi: "साक्ष्य: 10 वर्ष से निवास", x: 486, y: 273, w: 16, h: 16, page: 1 }),

  // Declaration
  p11({ key: "declaration_date", label: "Declaration Date", labelHi: "दिनांक", x: 83, y: 760, w: 60, h: 18, page: 1, language: "en" }),
  p11({ key: "declaration_place", label: "Declaration Place", labelHi: "स्थान", x: 82, y: 773, w: 60, h: 18, page: 1, language: "hi" }),

  // ================= PAGE 2: Responsible Persons & Patwari Report =================
  // Witness 1
  p11({ key: "w1_name", label: "Witness 1 Name", labelHi: "गवाह 1: नाम", x: 82, y: 62, w: 135, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_father", label: "Witness 1 Father", labelHi: "गवाह 1: पिता का नाम", x: 293, y: 62, w: 112, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_address", label: "Witness 1 Address", labelHi: "गवाह 1: निवासी पता", x: 434, y: 62, w: 135, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_dept", label: "Witness 1 Dept", labelHi: "गवाह 1: राजकीय सेवा/विभाग", x: 133, y: 80, w: 105, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_post", label: "Witness 1 Post", labelHi: "गवाह 1: पद", x: 262, y: 80, w: 87, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_app_name", label: "Witness 1: Applicant Name", labelHi: "गवाह 1: प्रार्थी का नाम", x: 195, y: 99, w: 167, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_app_father", label: "Witness 1: Applicant Father", labelHi: "गवाह 1: प्रार्थी के पिता", x: 418, y: 99, w: 151, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_app_address", label: "Witness 1: Applicant Address", labelHi: "गवाह 1: प्रार्थी निवासी", x: 105, y: 117, w: 162, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_years_known", label: "Witness 1: Years Known", labelHi: "गवाह 1: वर्षों से जानते हैं", x: 395, y: 117, w: 37, h: 18, page: 2, language: "en" }),
  p11({ key: "w1_district", label: "Witness 1: District", labelHi: "गवाह 1: जिला", x: 555, y: 117, w: 30, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_date_place", label: "Witness 1 Date & Place", labelHi: "गवाह 1: दिनांक व स्थान", x: 70, y: 136, w: 98, h: 18, page: 2, language: "hi" }),

  // Witness 2
  p11({ key: "w2_name", label: "Witness 2 Name", labelHi: "गवाह 2: नाम", x: 82, y: 190, w: 135, h: 18, page: 2, language: "hi" }),
  p11({ key: "w2_father", label: "Witness 2 Father", labelHi: "गवाह 2: पिता का नाम", x: 293, y: 190, w: 112, h: 18, page: 2, language: "hi" }),
  p11({ key: "w2_address", label: "Witness 2 Address", labelHi: "गवाह 2: निवासी पता", x: 434, y: 190, w: 135, h: 18, page: 2, language: "hi" }),
  p11({ key: "w2_dept", label: "Witness 2 Dept", labelHi: "गवाह 2: राजकीय सेवा/विभाग", x: 133, y: 208, w: 105, h: 18, page: 2, language: "hi" }),
  p11({ key: "w2_post", label: "Witness 2 Post", labelHi: "गवाह 2: पद", x: 262, y: 208, w: 87, h: 18, page: 2, language: "hi" }),
  p11({ key: "w2_app_name", label: "Witness 2: Applicant Name", labelHi: "गवाह 2: प्रार्थी का नाम", x: 189, y: 227, w: 167, h: 18, page: 2, language: "hi" }),
  p11({ key: "w2_app_father", label: "Witness 2: Applicant Father", labelHi: "गवाह 2: प्रार्थी के पिता", x: 407, y: 227, w: 162, h: 18, page: 2, language: "hi" }),
  p11({ key: "w2_app_address", label: "Witness 2: Applicant Address", labelHi: "गवाह 2: प्रार्थी निवासी", x: 106, y: 245, w: 82, h: 18, page: 2, language: "hi" }),
  p11({ key: "w2_years_known", label: "Witness 2: Years Known", labelHi: "गवाह 2: वर्षों से जानते हैं", x: 329, y: 245, w: 37, h: 18, page: 2, language: "en" }),
  p11({ key: "w2_district", label: "Witness 2: District", labelHi: "गवाह 2: जिला", x: 496, y: 245, w: 73, h: 18, page: 2, language: "hi" }),

  // Patwari Report
  p11({ key: "patwari_applicant", label: "Patwari: Applicant Details", labelHi: "पटवारी रिपोर्ट: प्रार्थी विवरण", x: 105, y: 504, w: 462, h: 18, page: 2, language: "hi" }),
  p11({ key: "patwari_residence_years", label: "Patwari: Years Resident", labelHi: "पटवारी रिपोर्ट: वर्षों से निवास", x: 105, y: 522, w: 427, h: 18, page: 2, language: "hi" }),
  p11({ key: "patwari_date", label: "Patwari Date", labelHi: "पटवारी दिनांक", x: 105, y: 677, w: 198, h: 18, page: 2, language: "en" }),

  // ================= PAGE 3: Affidavits =================
  // Adult Affidavit
  p11({ key: "shapath_name", label: "Adult Affidavit: Name", labelHi: "शपथ पत्र: नाम", x: 83, y: 94, w: 174, h: 18, page: 3, language: "hi" }),
  p11({ key: "shapath_father", label: "Adult Affidavit: Father", labelHi: "शपथ पत्र: पिता का नाम", x: 319, y: 94, w: 170, h: 18, page: 3, language: "hi" }),
  p11({ key: "shapath_resident", label: "Adult Affidavit: Resident", labelHi: "शपथ पत्र: निवासी", x: 521, y: 94, w: 47, h: 18, page: 3, language: "hi" }),
  p11({ key: "shapath_address", label: "Adult Affidavit: Full Address", labelHi: "शपथ पत्र: पूर्ण पता", x: 70, y: 111, w: 263, h: 18, page: 3, language: "hi" }),
  p11({ key: "shapath_native_village", label: "Adult Affidavit: Native Village", labelHi: "मूल निवासी ग्राम/शहर", x: 159, y: 128, w: 140, h: 18, page: 3, language: "hi" }),
  p11({ key: "shapath_education", label: "Adult Affidavit: Education", labelHi: "समस्त शिक्षा", x: 220, y: 151, w: 130, h: 18, page: 3, language: "hi" }),

  // Minor Affidavit
  p11({ key: "minor_parent_name", label: "Minor Affidavit: Parent Name", labelHi: "नाबालिग शपथ: पालक का नाम", x: 83, y: 290, w: 174, h: 18, page: 3, language: "hi" }),
  p11({ key: "minor_parent_father", label: "Minor Affidavit: Parent Father", labelHi: "पालक के पिता", x: 319, y: 290, w: 170, h: 18, page: 3, language: "hi" }),
  p11({ key: "minor_address", label: "Minor Affidavit: Address", labelHi: "नाबालिग शपथ: पता", x: 70, y: 307, w: 263, h: 18, page: 3, language: "hi" }),
  p11({ key: "minor_child_name", label: "Minor Affidavit: Child Name", labelHi: "नाबालिग बालक का नाम", x: 148, y: 339, w: 93, h: 18, page: 3, language: "hi" }),
  p11({ key: "minor_child_age", label: "Minor Affidavit: Child Age", labelHi: "बालक की उम्र", x: 288, y: 350, w: 55, h: 18, page: 3, language: "en" }),
];

export const PENSION_PLACEMENTS: Placement[] = [
  // ================= PAGE 1: Main Application Form =================
  // Pension Scheme Name
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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
  p11({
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

export const DEATH_PLACEMENTS: Placement[] = [
  // ================= PAGE 1: Application to Tehsildar =================
  p11({ key: "tehsil_district", label: "Tehsil and District", labelHi: "तहसील व जिला", x: 160, y: 92, w: 220, h: 18, page: 1, language: "hi" }),
  p11({ key: "deceased_name", label: "Deceased Name", labelHi: "मृतक का नाम", x: 140, y: 231, w: 85, h: 18, fontSize: 10, page: 1, language: "hi", required: true }),
  p11({ key: "cause_of_death", label: "Cause of Death", labelHi: "देहावसान का कारण (बीमारी/वृद्धावस्था)", x: 335, y: 231, w: 90, h: 18, fontSize: 10, page: 1, language: "hi" }),
  p11({ key: "date_of_death", label: "Date of Death", labelHi: "मृत्यु दिनांक", x: 65, y: 262, w: 85, h: 18, fontSize: 10, page: 1, language: "en" }),
  p11({ key: "application_date", label: "Application Date", labelHi: "आवेदन दिनांक", x: 106, y: 437, w: 160, h: 18, page: 1, language: "en" }),

  // Applicant Signature Block
  p11({ key: "applicant_name", label: "Applicant Name", labelHi: "प्रार्थी का नाम", x: 328, y: 559, w: 212, h: 18, page: 1, language: "hi", required: true }),
  p11({ key: "applicant_father", label: "Applicant Father", labelHi: "पिता का नाम", x: 388, y: 588, w: 152, h: 18, page: 1, language: "hi" }),
  p11({ key: "applicant_address_1", label: "Applicant Address Line 1", labelHi: "प्रार्थी का पता (पंक्ति 1)", x: 324, y: 618, w: 216, h: 18, page: 1, language: "hi" }),
  p11({ key: "applicant_address_2", label: "Applicant Address Line 2", labelHi: "प्रार्थी का पता (पंक्ति 2)", x: 324, y: 645, w: 216, h: 18, page: 1, language: "hi" }),
  p11({ key: "applicant_mobile", label: "Mobile No.", labelHi: "मोबाइल नं.", x: 324, y: 672, w: 216, h: 18, page: 1, language: "en" }),

  // ================= PAGE 2: Witness 1 Affidavit =================
  p11({ key: "w1_name", label: "Witness 1 Name", labelHi: "गवाह 1 का नाम", x: 63, y: 118, w: 188, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_father", label: "Witness 1 Father", labelHi: "गवाह 1 के पिता", x: 314, y: 118, w: 145, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_age", label: "Witness 1 Age", labelHi: "उम्र", x: 487, y: 118, w: 32, h: 18, page: 2, language: "en" }),
  p11({ key: "w1_caste", label: "Witness 1 Caste", labelHi: "जाति", x: 82, y: 150, w: 42, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_address", label: "Witness 1 Address", labelHi: "निवासी पता", x: 174, y: 150, w: 196, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_tehsil", label: "Witness 1 Tehsil", labelHi: "तहसील", x: 442, y: 150, w: 100, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_district", label: "Witness 1 District", labelHi: "जिला", x: 90, y: 182, w: 104, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_item1_app", label: "Applicant Name", labelHi: "1. प्रार्थी का नाम", x: 250, y: 215, w: 196, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_item2_app", label: "Applicant Name", labelHi: "2. प्रार्थी का नाम", x: 332, y: 281, w: 182, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_item2_deceased", label: "Deceased Name", labelHi: "2. मृतक का नाम", x: 178, y: 313, w: 110, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_item2_date", label: "Date of Death", labelHi: "2. मृत्यु दिनांक", x: 378, y: 313, w: 52, h: 18, page: 2, language: "en" }),
  p11({ key: "w1_item3_app", label: "Applicant Name", labelHi: "3. प्रार्थी का नाम", x: 299, y: 346, w: 107, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_item3_deceased", label: "Deceased Name", labelHi: "3. मृतक का नाम", x: 206, y: 378, w: 136, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_item4_deceased", label: "Deceased Name", labelHi: "4. मृतक का नाम", x: 242, y: 411, w: 152, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_ver_name", label: "Verification: Name", labelHi: "सत्यापन: गवाह नाम", x: 63, y: 526, w: 114, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_ver_father", label: "Verification: Father", labelHi: "पिता का नाम", x: 218, y: 526, w: 129, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_ver_age", label: "Age", labelHi: "उम्र", x: 371, y: 526, w: 38, h: 18, page: 2, language: "en" }),
  p11({ key: "w1_ver_caste", label: "Caste", labelHi: "जाति", x: 455, y: 526, w: 54, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_ver_address", label: "Address", labelHi: "निवासी", x: 58, y: 550, w: 100, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_ver_tehsil", label: "Tehsil", labelHi: "तहसील", x: 212, y: 550, w: 95, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_ver_district", label: "District", labelHi: "जिला", x: 351, y: 550, w: 82, h: 18, page: 2, language: "hi" }),
  p11({ key: "w1_date", label: "Date", labelHi: "दिनांक", x: 105, y: 660, w: 120, h: 18, page: 2, language: "en" }),

  // ================= PAGE 3: Witness 2 Affidavit =================
  p11({ key: "w2_name", label: "Witness 2 Name", labelHi: "गवाह 2 का नाम", x: 63, y: 118, w: 188, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_father", label: "Witness 2 Father", labelHi: "गवाह 2 के पिता", x: 314, y: 118, w: 145, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_age", label: "Witness 2 Age", labelHi: "उम्र", x: 487, y: 118, w: 32, h: 18, page: 3, language: "en" }),
  p11({ key: "w2_caste", label: "Witness 2 Caste", labelHi: "जाति", x: 82, y: 150, w: 42, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_address", label: "Witness 2 Address", labelHi: "निवासी पता", x: 174, y: 150, w: 196, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_tehsil", label: "Witness 2 Tehsil", labelHi: "तहसील", x: 442, y: 150, w: 100, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_district", label: "Witness 2 District", labelHi: "जिला", x: 90, y: 182, w: 104, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_item1_app", label: "Applicant Name", labelHi: "1. प्रार्थी का नाम", x: 250, y: 215, w: 196, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_item2_app", label: "Applicant Name", labelHi: "2. प्रार्थी का नाम", x: 332, y: 281, w: 182, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_item2_deceased", label: "Deceased Name", labelHi: "2. मृतक का नाम", x: 178, y: 313, w: 110, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_item2_date", label: "Date of Death", labelHi: "2. मृत्यु दिनांक", x: 378, y: 313, w: 52, h: 18, page: 3, language: "en" }),
  p11({ key: "w2_item3_app", label: "Applicant Name", labelHi: "3. प्रार्थी का नाम", x: 299, y: 346, w: 107, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_item3_deceased", label: "Deceased Name", labelHi: "3. मृतक का नाम", x: 206, y: 378, w: 136, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_item4_deceased", label: "Deceased Name", labelHi: "4. मृतक का नाम", x: 242, y: 411, w: 152, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_ver_name", label: "Verification: Name", labelHi: "सत्यापन: गवाह नाम", x: 63, y: 526, w: 114, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_ver_father", label: "Verification: Father", labelHi: "पिता का नाम", x: 218, y: 526, w: 129, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_ver_age", label: "Age", labelHi: "उम्र", x: 371, y: 526, w: 38, h: 18, page: 3, language: "en" }),
  p11({ key: "w2_ver_caste", label: "Caste", labelHi: "जाति", x: 455, y: 526, w: 54, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_ver_address", label: "Address", labelHi: "निवासी", x: 58, y: 550, w: 100, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_ver_tehsil", label: "Tehsil", labelHi: "तहसील", x: 212, y: 550, w: 95, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_ver_district", label: "District", labelHi: "जिला", x: 351, y: 550, w: 82, h: 18, page: 3, language: "hi" }),
  p11({ key: "w2_date", label: "Date", labelHi: "दिनांक", x: 105, y: 660, w: 120, h: 18, page: 3, language: "en" }),

  // ================= PAGE 4: Applicant Notary Affidavit =================
  p11({ key: "p4_app_name", label: "Applicant Name", labelHi: "आवेदक का नाम", x: 148, y: 128, w: 105, h: 17, fontSize: 9.5, page: 4, language: "hi", required: true }),
  p11({ key: "p4_app_father", label: "Father / Husband", labelHi: "पुत्र/पत्नी श्री", x: 350, y: 128, w: 55, h: 17, fontSize: 8.5, page: 4, language: "hi" }),
  p11({ key: "p4_app_age", label: "Age", labelHi: "आयु", x: 465, y: 128, w: 40, h: 17, fontSize: 10, page: 4, language: "en" }),
  p11({ key: "p4_app_address", label: "Address", labelHi: "वर्तमान पूर्ण पता", x: 132, y: 148, w: 96, h: 17, fontSize: 8.5, page: 4, language: "hi" }),
  p11({ key: "p4_relation", label: "Relation with Deceased", labelHi: "मृतक से सम्बन्ध (पुत्र/पुत्री)", x: 336, y: 148, w: 54, h: 17, fontSize: 10, page: 4, language: "hi" }),
  p11({ key: "p4_deceased_name", label: "Deceased Name", labelHi: "1. मृतक का नाम", x: 166, y: 188, w: 50, h: 17, fontSize: 8.5, page: 4, language: "hi" }),
  p11({ key: "p4_deceased_gender", label: "Gender", labelHi: "लिंग (पु./म.)", x: 282, y: 188, w: 45, h: 17, fontSize: 9.5, page: 4, language: "hi" }),
  p11({ key: "p4_death_date", label: "Death Date", labelHi: "मृत्यु की दिनांक", x: 400, y: 188, w: 48, h: 17, fontSize: 8.5, page: 4, language: "en" }),
  p11({ key: "p4_death_place", label: "Death Place", labelHi: "मृत्यु के स्थान का पूर्ण पता", x: 112, y: 208, w: 96, h: 17, fontSize: 8, page: 4, language: "hi" }),
  p11({ key: "p4_death_ward", label: "Death Ward No", labelHi: "मृत्यु स्थान का वार्ड नं.", x: 298, y: 208, w: 60, h: 17, fontSize: 10, page: 4, language: "en" }),
  p11({ key: "p4_deceased_mother", label: "Deceased Mother", labelHi: "मृतक की माता का नाम", x: 468, y: 208, w: 72, h: 17, fontSize: 9.5, page: 4, language: "hi" }),
  p11({ key: "p4_deceased_father", label: "Deceased Father/Husband", labelHi: "मृतक के पिता/पति का नाम", x: 228, y: 228, w: 95, h: 17, fontSize: 9, page: 4, language: "hi" }),
  p11({ key: "p4_death_time_address", label: "Address at Death", labelHi: "मृत्यु के समय का पता (शहर/गांव)", x: 462, y: 228, w: 56, h: 17, fontSize: 8.5, page: 4, language: "hi" }),
  p11({ key: "p4_cutoff_date", label: "Cutoff Date", labelHi: "आज दिनांक", x: 283, y: 308, w: 68, h: 17, fontSize: 10, page: 4, language: "en" }),
  p11({ key: "p4_deponent_name", label: "Deponent Name", labelHi: "शपथग्रहीता नाम", x: 105, y: 429, w: 60, h: 17, fontSize: 8.5, page: 4, language: "hi" }),
  p11({ key: "p4_order_date", label: "Order Date", labelHi: "आदेश दिनांक", x: 244, y: 647, w: 110, h: 17, fontSize: 10, page: 4, language: "en" }),

  // ================= PAGE 5: Applicant Notary Affidavit (Duplicate Copy) =================
  p11({ key: "p5_app_name", label: "Applicant Name", labelHi: "शपथ पत्र (प्रति 2): आवेदक का नाम", x: 148, y: 128, w: 105, h: 17, fontSize: 9.5, page: 5, language: "hi" }),
  p11({ key: "p5_app_father", label: "Father / Husband", labelHi: "पुत्र/पत्नी श्री", x: 350, y: 128, w: 55, h: 17, fontSize: 8.5, page: 5, language: "hi" }),
  p11({ key: "p5_app_age", label: "Age", labelHi: "आयु", x: 465, y: 128, w: 40, h: 17, fontSize: 10, page: 5, language: "en" }),
  p11({ key: "p5_app_address", label: "Address", labelHi: "वर्तमान पूर्ण पता", x: 132, y: 148, w: 96, h: 17, fontSize: 8.5, page: 5, language: "hi" }),
  p11({ key: "p5_relation", label: "Relation with Deceased", labelHi: "मृतक से सम्बन्ध (पुत्र/पुत्री)", x: 336, y: 148, w: 54, h: 17, fontSize: 10, page: 5, language: "hi" }),
  p11({ key: "p5_deceased_name", label: "Deceased Name", labelHi: "1. मृतक का नाम", x: 166, y: 188, w: 50, h: 17, fontSize: 8.5, page: 5, language: "hi" }),
  p11({ key: "p5_deceased_gender", label: "Gender", labelHi: "लिंग (पु./म.)", x: 282, y: 188, w: 45, h: 17, fontSize: 9.5, page: 5, language: "hi" }),
  p11({ key: "p5_death_date", label: "Death Date", labelHi: "मृत्यु की दिनांक", x: 400, y: 188, w: 48, h: 17, fontSize: 8.5, page: 5, language: "en" }),
  p11({ key: "p5_death_place", label: "Death Place", labelHi: "मृत्यु के स्थान का पूर्ण पता", x: 112, y: 208, w: 96, h: 17, fontSize: 8, page: 5, language: "hi" }),
  p11({ key: "p5_death_ward", label: "Death Ward No", labelHi: "मृत्यु स्थान का वार्ड नं.", x: 298, y: 208, w: 60, h: 17, fontSize: 10, page: 5, language: "en" }),
  p11({ key: "p5_deceased_mother", label: "Deceased Mother", labelHi: "मृतक की माता का नाम", x: 468, y: 208, w: 72, h: 17, fontSize: 9.5, page: 5, language: "hi" }),
  p11({ key: "p5_deceased_father", label: "Deceased Father/Husband", labelHi: "मृतक के पिता/पति का नाम", x: 228, y: 228, w: 95, h: 17, fontSize: 9, page: 5, language: "hi" }),
  p11({ key: "p5_death_time_address", label: "Address at Death", labelHi: "मृत्यु के समय का पता (शहर/गांव)", x: 462, y: 228, w: 56, h: 17, fontSize: 8.5, page: 5, language: "hi" }),
  p11({ key: "p5_cutoff_date", label: "Cutoff Date", labelHi: "आज दिनांक", x: 283, y: 308, w: 68, h: 17, fontSize: 10, page: 5, language: "en" }),
  p11({ key: "p5_deponent_name", label: "Deponent Name", labelHi: "शपथग्रहीता नाम", x: 105, y: 429, w: 60, h: 17, fontSize: 8.5, page: 5, language: "hi" }),
  p11({ key: "p5_order_date", label: "Order Date", labelHi: "आदेश दिनांक", x: 244, y: 647, w: 110, h: 17, fontSize: 10, page: 5, language: "en" }),
];

export const BIRTH_PLACEMENTS: Placement[] = [
  // ================= PAGE 1: Application to Tehsildar =================
  p11({ key: "p1_tehsil", label: "Tehsil", labelHi: "तहसील", x: 154, y: 92, w: 94, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_district", label: "District", labelHi: "जिला", x: 285, y: 92, w: 96, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_applicant_name", label: "Applicant Name", labelHi: "प्रार्थी/प्रार्थिया का नाम", x: 389, y: 183, w: 124, h: 18, page: 1, language: "hi", required: true }),
  p11({ key: "p1_child_relation", label: "Relation with Child", labelHi: "बच्चे से संबंध (पुत्र/पुत्री)", x: 98, y: 200, w: 114, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_mother_name", label: "1. Mother Name", labelHi: "1. माता का नाम", x: 238, y: 242, w: 288, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_father_name", label: "2. Father Name", labelHi: "2. पिता का नाम", x: 238, y: 263, w: 288, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_caste", label: "3. Caste", labelHi: "3. जाति", x: 238, y: 284, w: 288, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_resident", label: "4. Resident", labelHi: "4. निवासी पता", x: 238, y: 306, w: 288, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_child_name", label: "5. Child Name", labelHi: "5. जन्मे बच्चे का नाम", x: 238, y: 327, w: 288, h: 18, page: 1, language: "hi", required: true }),
  p11({ key: "p1_child_dob", label: "6. Child DOB", labelHi: "6. जन्म दिनांक", x: 238, y: 348, w: 288, h: 18, page: 1, language: "en" }),
  p11({ key: "p1_witness1", label: "7. Witness 1", labelHi: "7. 1- गवाह का नाम (पड़ोसी/रिश्तेदार/अस्पताल विवरण)", x: 233, y: 370, w: 293, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_witness2", label: "7. Witness 2", labelHi: "7. 2- गवाह का नाम (पड़ोसी/रिश्तेदार/अस्पताल विवरण)", x: 233, y: 412, w: 293, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_birth_place", label: "8. Birth Place", labelHi: "8. जन्मे बच्चे का स्थान (अस्पताल/घर का पता)", x: 354, y: 455, w: 172, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_relation_declare", label: "Relation Declare", labelHi: "संबंध (पुत्र/पुत्री)", x: 185, y: 501, w: 74, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_declare_date", label: "Declaration Date", labelHi: "आज दिनांक", x: 346, y: 501, w: 90, h: 18, page: 1, language: "en" }),
  p11({ key: "p1_applicant_sign_name", label: "Applicant Name", labelHi: "प्रार्थी का नाम", x: 360, y: 698, w: 185, h: 18, page: 1, language: "hi" }),
  p11({ key: "p1_applicant_sign_address", label: "Applicant Address", labelHi: "प्रार्थी का पता व फोन", x: 360, y: 720, w: 185, h: 18, page: 1, language: "hi" }),

  // ================= PAGE 2: Applicant Notary Affidavit 1 =================
  p11({ key: "p2_applicant_name", label: "Applicant Name", labelHi: "शपथ पत्र: आवेदक का नाम", x: 118, y: 145, w: 155, h: 18, page: 2, language: "hi", required: true }),
  p11({ key: "p2_father_husband", label: "Father/Husband", labelHi: "पुत्र/पत्नी श्री", x: 378, y: 145, w: 130, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_age", label: "Age", labelHi: "उम्र", x: 47, y: 162, w: 36, h: 18, page: 2, language: "en" }),
  p11({ key: "p2_present_address", label: "Present Address", labelHi: "वर्तमान पूर्ण पता", x: 213, y: 162, w: 358, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_relation", label: "Relation", labelHi: "लड़का/लड़की से संबंध", x: 201, y: 179, w: 76, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_mother_name", label: "Mother Name", labelHi: "माता का नाम", x: 195, y: 205, w: 180, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 64, y: 221, w: 175, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_gender", label: "Gender", labelHi: "लिंग (पु./म.)", x: 270, y: 221, w: 60, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_dob", label: "DOB", labelHi: "जन्म तिथि", x: 382, y: 221, w: 95, h: 18, page: 2, language: "en" }),
  p11({ key: "p2_birth_address", label: "Birth Place Address", labelHi: "जन्म स्थान का पूर्ण पता", x: 88, y: 237, w: 450, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_ward_no", label: "Ward No", labelHi: "वार्ड नं.", x: 123, y: 253, w: 34, h: 18, page: 2, language: "en" }),
  p11({ key: "p2_father_name", label: "Father Name", labelHi: "पिता का नाम", x: 232, y: 253, w: 166, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_address_at_birth", label: "Address at Birth", labelHi: "जन्म के समय माता/पिता का पता", x: 105, y: 269, w: 388, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_permanent_address", label: "Permanent Address", labelHi: "माता-पिता का स्थाई पता", x: 125, y: 285, w: 445, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_birth_town_village", label: "Town/Village", labelHi: "शहर/गाँव", x: 81, y: 301, w: 140, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_entry_date", label: "Cutoff Date", labelHi: "आज दिनांक", x: 266, y: 381, w: 60, h: 18, page: 2, language: "en" }),
  p11({ key: "p2_deponent_name", label: "Deponent Name", labelHi: "शपथग्रहीता नाम", x: 103, y: 495, w: 123, h: 18, page: 2, language: "hi" }),
  p11({ key: "p2_order_date", label: "Order Date", labelHi: "आदेश दिनांक", x: 217, y: 686, w: 60, h: 18, page: 2, language: "en" }),

  // ================= PAGE 3: Applicant Notary Affidavit 2 (Duplicate Copy) =================
  p11({ key: "p3_applicant_name", label: "Applicant Name", labelHi: "शपथ पत्र (प्रति 2): आवेदक का नाम", x: 118, y: 145, w: 155, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_father_husband", label: "Father/Husband", labelHi: "पुत्र/पत्नी श्री", x: 378, y: 145, w: 130, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_age", label: "Age", labelHi: "उम्र", x: 47, y: 162, w: 36, h: 18, page: 3, language: "en" }),
  p11({ key: "p3_present_address", label: "Present Address", labelHi: "वर्तमान पूर्ण पता", x: 213, y: 162, w: 358, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_relation", label: "Relation", labelHi: "लड़का/लड़की से संबंध", x: 201, y: 179, w: 76, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_mother_name", label: "Mother Name", labelHi: "माता का नाम", x: 195, y: 205, w: 180, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 64, y: 221, w: 175, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_gender", label: "Gender", labelHi: "लिंग (पु./म.)", x: 270, y: 221, w: 60, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_dob", label: "DOB", labelHi: "जन्म तिथि", x: 382, y: 221, w: 95, h: 18, page: 3, language: "en" }),
  p11({ key: "p3_birth_address", label: "Birth Place Address", labelHi: "जन्म स्थान का पूर्ण पता", x: 88, y: 237, w: 450, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_ward_no", label: "Ward No", labelHi: "वार्ड नं.", x: 123, y: 253, w: 34, h: 18, page: 3, language: "en" }),
  p11({ key: "p3_father_name", label: "Father Name", labelHi: "पिता का नाम", x: 232, y: 253, w: 166, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_address_at_birth", label: "Address at Birth", labelHi: "जन्म के समय माता/पिता का पता", x: 105, y: 269, w: 388, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_permanent_address", label: "Permanent Address", labelHi: "माता-पिता का स्थाई पता", x: 125, y: 285, w: 445, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_birth_town_village", label: "Town/Village", labelHi: "शहर/गाँव", x: 81, y: 301, w: 140, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_entry_date", label: "Cutoff Date", labelHi: "आज दिनांक", x: 266, y: 381, w: 60, h: 18, page: 3, language: "en" }),
  p11({ key: "p3_deponent_name", label: "Deponent Name", labelHi: "शपथग्रहीता नाम", x: 103, y: 495, w: 123, h: 18, page: 3, language: "hi" }),
  p11({ key: "p3_order_date", label: "Order Date", labelHi: "आदेश दिनांक", x: 217, y: 686, w: 60, h: 18, page: 3, language: "en" }),

  // ================= PAGE 4: Witness 1 Affidavit =================
  p11({ key: "p4_witness_name", label: "Witness 1 Name", labelHi: "गवाह 1 का नाम", x: 83, y: 133, w: 168, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_witness_father", label: "Witness 1 Father", labelHi: "गवाह 1 के पिता", x: 328, y: 133, w: 158, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_witness_age", label: "Witness 1 Age", labelHi: "उम्र", x: 510, y: 133, w: 38, h: 18, page: 4, language: "en" }),
  p11({ key: "p4_witness_caste", label: "Witness 1 Caste", labelHi: "जाति", x: 99, y: 151, w: 96, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_witness_address", label: "Witness 1 Address", labelHi: "निवासी पता", x: 227, y: 151, w: 332, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_witness_tehsil", label: "Witness 1 Tehsil", labelHi: "तहसील", x: 111, y: 170, w: 136, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_witness_district", label: "Witness 1 District", labelHi: "जिला", x: 272, y: 170, w: 133, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_native_village", label: "Native Village", labelHi: "मूल निवासी ग्राम", x: 284, y: 211, w: 133, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_family_village", label: "Family Village", labelHi: "सपरिवार निवास ग्राम", x: 185, y: 229, w: 116, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 229, y: 265, w: 126, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_child_parent", label: "Child Parent", labelHi: "पुत्र/पुत्री श्री", x: 432, y: 265, w: 128, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_child_caste", label: "Child Caste", labelHi: "जाति", x: 116, y: 283, w: 110, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_child_address", label: "Child Address", labelHi: "निवासी", x: 265, y: 283, w: 294, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_child_tehsil", label: "Child Tehsil", labelHi: "तहसील", x: 134, y: 301, w: 116, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_child_district", label: "Child District", labelHi: "जिला", x: 274, y: 301, w: 124, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_child_dob", label: "Child DOB", labelHi: "जन्म दिनांक", x: 452, y: 301, w: 96, h: 18, page: 4, language: "en" }),
  p11({ key: "p4_child_birth_place", label: "Birth Place", labelHi: "जन्म स्थान (ग्राम/शहर)", x: 149, y: 320, w: 126, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_witness_date", label: "Date", labelHi: "दिनांक", x: 144, y: 390, w: 91, h: 18, page: 4, language: "en" }),
  p11({ key: "p4_witness_place", label: "Place", labelHi: "स्थान", x: 114, y: 408, w: 121, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_witness_mobile", label: "Mobile No.", labelHi: "मोबाइल नं.", x: 458, y: 452, w: 102, h: 18, page: 4, language: "en" }),
  p11({ key: "p4_verify_name", label: "Verification Deponent", labelHi: "सत्यापनकर्ता नाम", x: 109, y: 514, w: 174, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_verify_date", label: "Verify Date", labelHi: "सत्यापन दिनांक", x: 144, y: 589, w: 91, h: 18, page: 4, language: "en" }),
  p11({ key: "p4_verify_place", label: "Verify Place", labelHi: "सत्यापन स्थान", x: 115, y: 607, w: 121, h: 18, page: 4, language: "hi" }),
  p11({ key: "p4_verify_mobile", label: "Verify Mobile", labelHi: "मोबाइल नं.", x: 457, y: 662, w: 96, h: 18, page: 4, language: "en" }),

  // ================= PAGE 5: Witness 2 Affidavit =================
  p11({ key: "p5_witness_name", label: "Witness 2 Name", labelHi: "गवाह 2 का नाम", x: 83, y: 133, w: 168, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_witness_father", label: "Witness 2 Father", labelHi: "गवाह 2 के पिता", x: 328, y: 133, w: 158, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_witness_age", label: "Witness 2 Age", labelHi: "उम्र", x: 510, y: 133, w: 38, h: 18, page: 5, language: "en" }),
  p11({ key: "p5_witness_caste", label: "Witness 2 Caste", labelHi: "जाति", x: 99, y: 151, w: 96, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_witness_address", label: "Witness 2 Address", labelHi: "निवासी पता", x: 227, y: 151, w: 332, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_witness_tehsil", label: "Witness 2 Tehsil", labelHi: "तहसील", x: 111, y: 170, w: 136, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_witness_district", label: "Witness 2 District", labelHi: "जिला", x: 272, y: 170, w: 133, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_native_village", label: "Native Village", labelHi: "मूल निवासी ग्राम", x: 284, y: 211, w: 133, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_family_village", label: "Family Village", labelHi: "सपरिवार निवास ग्राम", x: 185, y: 229, w: 116, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 229, y: 265, w: 126, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_child_parent", label: "Child Parent", labelHi: "पुत्र/पुत्री श्री", x: 432, y: 265, w: 128, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_child_caste", label: "Child Caste", labelHi: "जाति", x: 116, y: 283, w: 110, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_child_address", label: "Child Address", labelHi: "निवासी", x: 265, y: 283, w: 294, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_child_tehsil", label: "Child Tehsil", labelHi: "तहसील", x: 134, y: 301, w: 116, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_child_district", label: "Child District", labelHi: "जिला", x: 274, y: 301, w: 124, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_child_dob", label: "Child DOB", labelHi: "जन्म दिनांक", x: 452, y: 301, w: 96, h: 18, page: 5, language: "en" }),
  p11({ key: "p5_child_birth_place", label: "Birth Place", labelHi: "जन्म स्थान (ग्राम/शहर)", x: 149, y: 320, w: 126, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_witness_date", label: "Date", labelHi: "दिनांक", x: 144, y: 390, w: 91, h: 18, page: 5, language: "en" }),
  p11({ key: "p5_witness_place", label: "Place", labelHi: "स्थान", x: 114, y: 408, w: 121, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_witness_mobile", label: "Mobile No.", labelHi: "मोबाइल नं.", x: 458, y: 452, w: 102, h: 18, page: 5, language: "en" }),
  p11({ key: "p5_verify_name", label: "Verification Deponent", labelHi: "सत्यापनकर्ता नाम", x: 109, y: 514, w: 174, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_verify_date", label: "Verify Date", labelHi: "सत्यापन दिनांक", x: 144, y: 589, w: 91, h: 18, page: 5, language: "en" }),
  p11({ key: "p5_verify_place", label: "Verify Place", labelHi: "सत्यापन स्थान", x: 115, y: 607, w: 121, h: 18, page: 5, language: "hi" }),
  p11({ key: "p5_verify_mobile", label: "Verify Mobile", labelHi: "मोबाइल नं.", x: 457, y: 662, w: 96, h: 18, page: 5, language: "en" }),

  // ================= PAGE 6: VDO / Executive Officer & Sarpanch Report =================
  // Part A: VDO Report
  p11({ key: "p6_vdo_village", label: "Village/Town", labelHi: "ग्राम/कस्बा", x: 313, y: 111, w: 116, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_vdo_panchayat", label: "Panchayat", labelHi: "ग्राम पंचायत/नगरपालिका", x: 106, y: 129, w: 113, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_vdo_tehsil", label: "Tehsil", labelHi: "तहसील", x: 265, y: 129, w: 96, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_vdo_district", label: "District", labelHi: "जिला", x: 398, y: 129, w: 96, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_vdo_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 158, y: 147, w: 144, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_vdo_parent_name", label: "Parent Name", labelHi: "पुत्र/पुत्री/पत्नी", x: 390, y: 147, w: 164, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_vdo_birth_village", label: "Birth Village", labelHi: "जन्म ग्राम/कस्बा", x: 146, y: 165, w: 121, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_vdo_birth_tehsil", label: "Birth Tehsil", labelHi: "तहसील", x: 313, y: 165, w: 93, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_vdo_birth_district", label: "Birth District", labelHi: "जिला", x: 443, y: 165, w: 111, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_vdo_birth_date", label: "Birth Date", labelHi: "जन्म दिनांक", x: 142, y: 183, w: 114, h: 18, page: 6, language: "en" }),
  p11({ key: "p6_vdo_date", label: "Date", labelHi: "रिपोर्ट दिनांक", x: 103, y: 238, w: 101, h: 18, page: 6, language: "en" }),
  p11({ key: "p6_vdo_office_panchayat", label: "Office Panchayat", labelHi: "कार्यालय पंचायत", x: 455, y: 310, w: 89, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_vdo_mobile", label: "Officer Mobile", labelHi: "मोबाइल नं.", x: 438, y: 328, w: 106, h: 18, page: 6, language: "en" }),

  // Part B: Sarpanch Report
  p11({ key: "p6_sarpanch_village", label: "Village", labelHi: "ग्राम", x: 276, y: 408, w: 118, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_sarpanch_patwar", label: "Patwar Circle", labelHi: "पटवार हल्का", x: 466, y: 408, w: 88, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_sarpanch_tehsil", label: "Tehsil", labelHi: "तहसील", x: 108, y: 426, w: 131, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_sarpanch_district", label: "District", labelHi: "जिला", x: 275, y: 426, w: 116, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_sarpanch_child_name", label: "Child Name", labelHi: "बच्चे का नाम", x: 67, y: 444, w: 194, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_sarpanch_parent_name", label: "Parent Name", labelHi: "पुत्र/पुत्री/पत्नी", x: 349, y: 444, w: 186, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_sarpanch_birth_village", label: "Birth Village", labelHi: "जन्म ग्राम/कस्बा", x: 128, y: 462, w: 118, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_sarpanch_birth_tehsil", label: "Birth Tehsil", labelHi: "तहसील", x: 292, y: 462, w: 121, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_sarpanch_birth_district", label: "Birth District", labelHi: "जिला", x: 449, y: 462, w: 91, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_sarpanch_birth_date", label: "Birth Date", labelHi: "जन्म दिनांक", x: 130, y: 480, w: 93, h: 18, page: 6, language: "en" }),
  p11({ key: "p6_sarpanch_date", label: "Date", labelHi: "रिपोर्ट दिनांक", x: 104, y: 517, w: 101, h: 18, page: 6, language: "en" }),
  p11({ key: "p6_sarpanch_office_panchayat", label: "Office Panchayat", labelHi: "कार्यालय पंचायत", x: 455, y: 615, w: 89, h: 18, page: 6, language: "hi" }),
  p11({ key: "p6_sarpanch_mobile", label: "Sarpanch Mobile", labelHi: "सरपंच मोबाइल नं.", x: 438, y: 633, w: 106, h: 18, page: 6, language: "en" }),
];

export function getFormPlacements(code: string): Placement[] | null {
  switch (code) {
    case "1-a": return INCOME_PLACEMENTS;
    case "2-a": return CASTE_PLACEMENTS;
    case "2-b": return MOOL_NIWAS_PLACEMENTS;
    case "7-c": return PENSION_PLACEMENTS;
    case "8-a": return DEATH_PLACEMENTS;
    case "8-b": return BIRTH_PLACEMENTS;
    default: return null;
  }
}
