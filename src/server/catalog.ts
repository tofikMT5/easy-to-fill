import type { Placement, PlacementType } from "./forms";
import { newPlacement } from "./forms";
import { PAGE_W } from "./template-gen";

export const MARGIN = 40;
export const CONTENT_W = PAGE_W - 2 * MARGIN; // 515.28

export interface FieldSpec {
  key: string;
  type: PlacementType;
  labelHi: string;
  label: string;
  row?: string;
  x?: number;
  w?: number;
  h?: number;
  fontSize?: number;
  required?: boolean;
  language?: "hi" | "en" | "mixed";
  combCells?: number;
  cellWidth?: number;
  options?: { value: string; label: string }[];
  condition?: { key: string; equals: string } | null;
  value?: string;
  uppercase?: boolean;
  group?: string;
}

export interface FormSpec {
  code: string;
  title: string;
  titleHi: string;
  category: string; // slug
  categoryHi: string;
  categorySort: number; // 1..12
  sort: number;
  fillable: boolean;
  fields: FieldSpec[];
}

export interface CategoryDef {
  slug: string;
  hi: string;
  en: string;
  sort: number;
}

export const CATEGORIES: CategoryDef[] = [
  { slug: "identity", hi: "पहचान", en: "Identity", sort: 1 },
  { slug: "income", hi: "आय और जाति", en: "Income & Caste", sort: 2 },
  { slug: "birthdeath", hi: "जन्म और मृत्यु", en: "Birth & Death", sort: 3 },
  { slug: "labour", hi: "श्रम", en: "Labour", sort: 7 },
  { slug: "ration", hi: "राशन और खाद्य", en: "Ration & Food", sort: 5 },
  { slug: "education", hi: "शिक्षा", en: "Education", sort: 6 },
  { slug: "social", hi: "सामाजिक", en: "Social", sort: 3 },
  { slug: "land", hi: "भूमि और रिकॉर्ड", en: "Land & Records", sort: 9 },
  { slug: "municipal", hi: "नगरपालिका", en: "Municipal", sort: 4 },
  { slug: "health", hi: "स्वास्थ्य", en: "Health", sort: 10 },
  { slug: "agriculture", hi: "कृषि", en: "Agriculture", sort: 11 },
  { slug: "misc", hi: "अन्य", en: "Miscellaneous", sort: 12 },
];

const DEFAULT_BOX: Record<string, number> = {
  text: 36,
  date: 36,
  select: 32,
  comb: 40,
  textarea: 100,
  static: 30,
  checkbox: 18,
  tick: 16,
};

export function buildPlacements(fields: FieldSpec[], x = MARGIN, startY = 118): Placement[] {
  const out: Placement[] = [];
  let cursor = startY;
  const rowSeen = new Set<string>();

  for (const f of fields) {
    const boxH = f.h ?? DEFAULT_BOX[f.type] ?? 30;
    const hasLabel = f.type !== "checkbox" && f.type !== "tick";
    const labelH = hasLabel ? 16 : 0;
    const h = labelH + boxH;

    let y: number;
    if (f.row && rowSeen.has(f.row)) {
      y = out[out.length - 1].y;
    } else {
      y = cursor;
      if (f.row) rowSeen.add(f.row);
      cursor = y + h + 26;
    }

    const placement = newPlacement({
      key: f.key,
      type: f.type,
      label: f.label,
      labelHi: f.labelHi,
      x: f.x ?? x,
      y,
      w: f.w ?? CONTENT_W,
      h,
      fontSize: f.fontSize ?? (f.type === "textarea" ? 12 : f.type === "comb" ? 15 : 13.5),
      group: f.group ?? "main",
      required: f.required ?? false,
      language: f.language ?? "hi",
      combCells: f.combCells,
      cellWidth: f.cellWidth,
      options: f.options,
      condition: f.condition ?? null,
      value: f.value,
      uppercase: f.uppercase ?? false,
      page: 1,
      align: "center" as const,
    });
    out.push(placement);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/*  Per-form layouts                                                     */
/* ------------------------------------------------------------------ */

function sigFields(): FieldSpec[] {
  return [
    { key: "sigName", type: "static", labelHi: "हस्ताक्षर / Signature", label: "Applicant signature", row: "sig", x: MARGIN, w: 245, h: 26 },
    { key: "sigOfficer", type: "static", labelHi: "प्रमाणित / Verified", label: "Officer signature", row: "sig", x: MARGIN + 265, w: 245, h: 26 },
  ];
}

const inputFullWidth = (extra: Partial<FieldSpec>): FieldSpec => ({
  key: "x",
  type: "text",
  labelHi: "",
  label: "",
  ...extra,
} as FieldSpec);

/* ---- 8-b sample Birth Certificate ---- */
const b8b: FormSpec = {
  code: "8-b",
  title: "Birth Certificate Application",
  titleHi: "जन्म प्रमाण पत्र प्रारूप",
  category: "birthdeath",
  categoryHi: "जन्म और मृत्यु",
  categorySort: 3,
  sort: 30,
  fillable: true,
  fields: [
    inputFullWidth({ key: "name", labelHi: "नाम", label: "Full Name", type: "text", required: true, fontSize: 14 }),
    inputFullWidth({ key: "fatherName", labelHi: "पिता का नाम", label: "Father's Name", type: "text", row: "father-dob", x: MARGIN, w: 250 }),
    inputFullWidth({ key: "dob", labelHi: "जन्म तिथि", label: "Date of Birth", type: "date", row: "father-dob", x: MARGIN + 265, w: 250, language: "en" }),
    inputFullWidth({ key: "gender", labelHi: "लिंग", label: "Gender", type: "select", row: "gender-mobile", options: [{ value: "M", label: "पुरुष" }, { value: "F", label: "महिला" }, { value: "O", label: "अन्य" }], x: MARGIN, w: 250 }),
    inputFullWidth({ key: "mobile", labelHi: "मोबाइल नंबर", label: "Mobile Number", type: "comb", row: "gender-mobile", combCells: 10, x: MARGIN + 265, w: 250, language: "en" }),
    inputFullWidth({ key: "address", labelHi: "पता", label: "Address", type: "textarea", fontSize: 12, required: true }),
    inputFullWidth({ key: "declaration", labelHi: "मैं घोषणा करता/करती हूँ कि उपरोक्त विवरण सही है।", label: "I declare", type: "checkbox" }),
    ...sigFields(),
  ],
};

/* ---- 8-a Death Certificate ---- */
const b8a: FormSpec = {
  code: "8-a",
  title: "Death Certificate Application",
  titleHi: "मृत्यु प्रमाण पत्र प्रारूप",
  category: "birthdeath",
  categoryHi: "जन्म और मृत्यु",
  categorySort: 3,
  sort: 31,
  fillable: true,
  fields: [
    inputFullWidth({ key: "name", labelHi: "नाम", label: "Full Name", type: "text", required: true }),
    inputFullWidth({ key: "fatherName", labelHi: "पिता / पति का नाम", label: "Husband / Father's Name", type: "text", row: "father-date", x: MARGIN, w: 250 }),
    inputFullWidth({ key: "deathDate", labelHi: "मृत्यु तिथि", label: "Date of Death", type: "date", row: "father-date", x: MARGIN + 265, w: 250 }),
    inputFullWidth({ key: "address", labelHi: "पता", label: "Address", type: "textarea" }),
    ...sigFields(),
  ],
};

/* ---- 1-b Aadhaar Enrolment ---- */
const b1b: FormSpec = {
  code: "1-b",
  title: "Aadhaar Enrolment Form",
  titleHi: "आधार नामांकन प्रारूप",
  category: "identity",
  categoryHi: "पहचान",
  categorySort: 1,
  sort: 11,
  fillable: true,
  fields: [
    inputFullWidth({ key: "name", labelHi: "नाम", label: "Full Name", type: "text", required: true }),
    inputFullWidth({ key: "dob", labelHi: "जन्म तिथि", label: "Date of Birth", type: "date", row: "dob-tc", x: MARGIN, w: 250, language: "en" }),
    inputFullWidth({ key: "fatherName", labelHi: "पिता / पति का नाम", label: "Father / Spouse", type: "text", row: "dob-tc", x: MARGIN + 265, w: 250 }),
    inputFullWidth({ key: "address", labelHi: "पता", label: "Address", type: "textarea", required: true }),
    inputFullWidth({ key: "mobile", labelHi: "मोबाइल नंबर", label: "Mobile", type: "comb", combCells: 10, language: "en", x: MARGIN, w: 250 }),
    ...sigFields(),
  ],
};

/* ---- 2-b Income Certificate ---- */
const b2b: FormSpec = {
  code: "2-b",
  title: "Income Certificate",
  titleHi: "आय प्रमाण पत्र",
  category: "income",
  categoryHi: "आय और जाति",
  categorySort: 2,
  sort: 21,
  fillable: true,
  fields: [
    inputFullWidth({ key: "name", labelHi: "नाम", label: "Full Name", type: "text", required: true }),
    inputFullWidth({ key: "fatherName", labelHi: "पिता का नाम", label: "Father's Name", type: "text", row: "father-amount", x: MARGIN, w: 250 }),
    inputFullWidth({ key: "amount", labelHi: "वार्षिक आय", label: "Annual Income (₹)", type: "text", row: "father-amount", x: MARGIN + 265, w: 250, language: "en" }),
    inputFullWidth({ key: "purpose", labelHi: "उद्देश्य", label: "Purpose", type: "select", options: [{ value: "Education", label: "शिक्षा" }, { value: "Medical", label: "चिकित्सा" }, { value: "Other", label: "अन्य" }], x: MARGIN, w: 250, row: "purpose-date" }),
    inputFullWidth({ key: "date", labelHi: "दिनांक", label: "Date", type: "date", language: "en", x: MARGIN + 265, w: 250, row: "purpose-date" }),
    ...sigFields(),
  ],
};

/* ---- 7-a Labour Card ---- */
const b7a: FormSpec = {
  code: "7-a",
  title: "Labour Card Application",
  titleHi: "श्रम कार्ड प्रारूप",
  category: "labour",
  categoryHi: "श्रम",
  categorySort: 7,
  sort: 71,
  fillable: true,
  fields: [
    inputFullWidth({ key: "name", labelHi: "नाम", label: "Full Name", type: "text", required: true }),
    inputFullWidth({ key: "fatherName", labelHi: "पिता / पति का नाम", label: "Father / Spouse", type: "text", row: "father-mobile", x: MARGIN, w: 250 }),
    inputFullWidth({ key: "mobile", labelHi: "मोबाइल", label: "Mobile", type: "comb", row: "father-mobile", combCells: 10, x: MARGIN + 265, w: 250, language: "en" }),
    inputFullWidth({ key: "address", labelHi: "पता", label: "Address", type: "textarea", required: true }),
    inputFullWidth({ key: "occupation", labelHi: "व्यवसाय", label: "Occupation", type: "select", options: [{ value: "Mason", label: "फ्रेम/मिस्त्री" }, { value: "Plumber", label: "प्लंबर" }, { value: "Driver", label: "ड्राइवर" }, { value: "Other", label: "अन्य" }] }),
    ...sigFields(),
  ],
};

/* ---- 5-a Ration Card ---- */
const b5a: FormSpec = {
  code: "5-a",
  title: "Ration Card Application",
  titleHi: "राशन कार्ड प्रारूप",
  category: "ration",
  categoryHi: "राशन और खाद्य",
  categorySort: 5,
  sort: 51,
  fillable: true,
  fields: [
    inputFullWidth({ key: "name", labelHi: "नाम", label: "Full Name", type: "text", required: true }),
    inputFullWidth({ key: "fatherName", labelHi: "पिता / पति का नाम", label: "Father / Spouse", type: "text", row: "father-mobile", x: MARGIN, w: 250 }),
    inputFullWidth({ key: "mobile", labelHi: "मोबाइल", label: "Mobile", type: "comb", row: "father-mobile", combCells: 10, x: MARGIN + 265, w: 250, language: "en" }),
    inputFullWidth({ key: "address", labelHi: "पता", label: "Address", type: "textarea", required: true }),
    ...sigFields(),
  ],
};

/* ---- 4-b Migration Certificate ---- */
const b4b: FormSpec = {
  code: "4-b",
  title: "Migration Certificate Application",
  titleHi: "स्थानांतरण प्रमाण पत्र",
  category: "municipal",
  categoryHi: "नगरपालिका",
  categorySort: 4,
  sort: 41,
  fillable: true,
  fields: [
    inputFullWidth({ key: "name", labelHi: "नाम", label: "Full Name", type: "text", required: true }),
    inputFullWidth({ key: "fatherName", labelHi: "पिता का नाम", label: "Father's Name", type: "text", row: "father-to", x: MARGIN, w: 250 }),
    inputFullWidth({ key: "place", labelHi: "स्थानांतरण का स्थान", label: "Place of Destination", type: "text", row: "father-to", x: MARGIN + 265, w: 250 }),
    inputFullWidth({ key: "purpose", labelHi: "उद्देश्य", label: "Purpose", type: "select", options: [{ value: "Employment", label: "नौकरी" }, { value: "Education", label: "शिक्षा" }, { value: "Family", label: "परिवार" }, { value: "Other", label: "अन्य" }] }),
    ...sigFields(),
  ],
};

/* ---- 6-c Scholarship Application ---- */
const b6c: FormSpec = {
  code: "6-c",
  title: "Scholarship Application",
  titleHi: "छात्रवृत्ति आवेदन",
  category: "education",
  categoryHi: "शिक्षा",
  categorySort: 6,
  sort: 63,
  fillable: true,
  fields: [
    inputFullWidth({ key: "name", labelHi: "नाम", label: "Student Name", type: "text", required: true }),
    inputFullWidth({ key: "fatherName", labelHi: "पिता का नाम", label: "Father's Name", type: "text", row: "father-course", x: MARGIN, w: 250 }),
    inputFullWidth({ key: "course", labelHi: "पाठ्यक्रम", label: "Course", type: "select", row: "father-course", x: MARGIN + 265, w: 250, options: [{ value: "Undergrad", label: "स्नातक" }, { value: "Postgrad", label: "परास्नातक" }, { value: "Diploma", label: "डिप्लोमा" }] }),
    inputFullWidth({ key: "amount", labelHi: "भत्ता / राशि", label: "Amount Requested", type: "text", language: "en" }),
    ...sigFields(),
  ],
};

/* ---- 9-a Land Record Search ---- */
const b9a: FormSpec = {
  code: "9-a",
  title: "Land Record Search Application",
  titleHi: "भूमि रिकॉर्ड आवेदन",
  category: "land",
  categoryHi: "भूमि और रिकॉर्ड",
  categorySort: 9,
  sort: 91,
  fillable: true,
  fields: [
    inputFullWidth({ key: "name", labelHi: "नाम", label: "Full Name", type: "text", required: true }),
    inputFullWidth({ key: "survey", labelHi: "खसरा नंबर", label: "Survey No.", type: "comb", combCells: 6, language: "en", x: MARGIN, w: 250 }),
    inputFullWidth({ key: "fatherName", labelHi: "पिता का नाम", label: "Father's Name", type: "text", row: "father-survey", x: MARGIN + 265, w: 250 }),
    inputFullWidth({ key: "address", labelHi: "पता", label: "Address", type: "textarea" }),
    ...sigFields(),
  ],
};

/* ---- generic non-fillable forms ---- */
function generic(
  code: string,
  title: string,
  titleHi: string,
  category: string,
  categoryHi: string,
  categorySort: number,
  sort: number,
  fields: FieldSpec[],
): FormSpec {
  return { code, title, titleHi, category, categoryHi, categorySort, sort, fillable: false, fields };
}

const genericFields = ({ name = true, father = true, address = true, date = false, signature = true }: {
  name?: boolean;
  father?: boolean;
  address?: boolean;
  date?: boolean;
  signature?: boolean;
}): FieldSpec[] => {
  const out: FieldSpec[] = [];
  if (name) out.push(inputFullWidth({ key: "name", labelHi: "नाम", label: "Full Name", type: "text" }));
  if (father) out.push(inputFullWidth({ key: "fatherName", labelHi: "पिता का नाम", label: "Father's Name", type: "text" }));
  if (address) out.push(inputFullWidth({ key: "address", labelHi: "पता", label: "Address", type: "textarea" }));
  if (date) out.push(inputFullWidth({ key: "date", labelHi: "दिनांक", label: "Date", type: "date", language: "en" }));
  if (signature) out.push(...sigFields());
  return out;
};

export const FORM_DEFS: FormSpec[] = [
  /* identity */
  generic("1-a", "Voter ID Card Application", "वोटर पहचान पत्र आवेदन", "identity", "पहचान", 1, 10, genericFields({})),
  b1b,
  generic("1-c", "Certificate of Identity", "पहचान प्रमाण पत्र", "identity", "पहचान", 1, 12, genericFields({})),
  /* income */
  generic("2-a", "Income Certificate Reprint", "वार्षिक आय पुनर्मुद्रण", "income", "आय और जाति", 2, 20, genericFields({})),
  b2b,
  generic("2-c", "Disability Certificate", "दिव्यांगता प्रमाण पत्र", "income", "आय और जाति", 2, 22, genericFields({})),
  /* birthdeath */
  b8a,
  b8b,
  generic("8-c", "Birth Certificate Reprint", "जन्म प्रमाण पत्र पुनर्मुद्रण", "birthdeath", "जन्म और मृत्यु", 3, 32, genericFields({ date: false, signature: true })),
  /* labour */
  b7a,
  generic("7-b", "Worker Registration", "श्रमिक पंजीकरण", "labour", "श्रम", 7, 72, genericFields({})),
  generic("7-c", "Old Age Pension", "वृद्धावस्था पेंशन", "labour", "श्रम", 7, 73, genericFields({ date: true })),
  /* ration */
  b5a,
  generic("5-b", "BPL Ration Card", "बी.पी.एल. राशन कार्ड", "ration", "राशन और खाद्य", 5, 51, genericFields({})),
  generic("5-c", "Ration Card Reprint", "राशन कार्ड पुनर्मुद्रण", "ration", "राशन और खाद्य", 5, 52, genericFields({})),
  /* education */
  generic("6-a", "Scholarship Reprint", "छात्रवृत्ति पुनर्मुद्रण", "education", "शिक्षा", 6, 61, genericFields({})),
  generic("6-b", "Free Education Certificate", "निःशुल्क शिक्षा प्रमाण पत्र", "education", "शिक्षा", 6, 62, genericFields({})),
  b6c,
  /* social */
  generic("3-a", "Caste Certificate", "जाति प्रमाण पत्र", "social", "सामाजिक", 3, 13, genericFields({})),
  generic("3-b", "Minority Certificate", "अल्पसंख्यक प्रमाण पत्र", "social", "सामाजिक", 3, 14, genericFields({})),
  generic("3-c", "Caste Certificate (Reprint)", "जाति प्रमाण पत्र (पुनर्मुद्रण)", "social", "सामाजिक", 3, 15, genericFields({})),
  /* land */
  b9a,
  generic("9-b", "Revenue Record Inquiry", "राजस्व रिकॉर्ड पूछताछ", "land", "भूमि और रिकॉर्ड", 9, 92, genericFields({})),
  generic("9-c", "Mutation Application", "परिवर्तन आवेदन", "land", "भूमि और रिकॉर्ड", 9, 93, genericFields({})),
  /* municipal */
  generic("4-a", "Municipal Tax Clearance", "नगरपालिका कर प्रमाणपत्र", "municipal", "नगरपालिका", 4, 40, genericFields({})),
  b4b,
  generic("4-c", "House Tax Rebate", "घर कर छूट", "municipal", "नगरपालिका", 4, 42, genericFields({})),
  /* health */
  generic("10-a", "Health Certificate", "स्वास्थ्य प्रमाण पत्र", "health", "स्वास्थ्य", 10, 100, genericFields({})),
  generic("10-b", "Vaccination Certificate", "टीकाकरण प्रमाण पत्र", "health", "स्वास्थ्य", 10, 101, genericFields({})),
  generic("10-c", "Medical Relief Enrollment", "चिकित्सा सहायता नामांकन", "health", "स्वास्थ्य", 10, 102, genericFields({})),
  /* agriculture */
  generic("11-a", "Agriculture Subsidy", "कृषि सब्सिडी", "agriculture", "कृषि", 11, 110, genericFields({})),
  generic("11-b", "Bore Well Connection", "बोरवेल कनेक्शन", "agriculture", "कृषि", 11, 111, genericFields({})),
  generic("11-c", "Irrigation Utilisation", "सिंचाई उपयोग", "agriculture", "कृषि", 11, 112, genericFields({})),
  /* misc */
  generic("12-a", "Certificate of Residence", "निवास प्रमाण पत्र", "misc", "अन्य", 12, 120, genericFields({})),
  generic("12-b", "No Objection Certificate", "अनिराई प्रमाणपत्र", "misc", "अन्य", 12, 121, genericFields({})),
  generic("12-c", "Family Certificate", "परिवार प्रमाण पत्र", "misc", "अन्य", 12, 122, genericFields({})),
];

export function getFormDef(code: string): FormSpec | undefined {
  return FORM_DEFS.find((f) => f.code === code);
}

export function fillableDefs(): FormSpec[] {
  return FORM_DEFS.filter((f) => f.fillable);
}

export function allFormDefs(): FormSpec[] {
  return [...FORM_DEFS];
}
