import { z } from "zod";

/* ---------- Placement types & schema ---------- */
export const PLACEMENT_TYPES = ["text", "textarea", "comb", "date", "checkbox", "select", "static", "tick"] as const;
export type PlacementType = (typeof PLACEMENT_TYPES)[number];

export const placementOptionSchema = z.object({
  value: z.string().min(1).max(80),
  label: z.string().max(80).optional(),
});

export const conditionSchema = z.object({
  key: z.string().min(1).max(50),
  equals: z.string().max(80),
});

export const placementSchema = z.object({
  key: z.string().min(1).max(50).regex(/^[a-zA-Z0-9_.-]+$/, "keys may only contain letters, numbers, _ . -"),
  label: z.string().max(100).optional().default(""),
  labelHi: z.string().max(120).optional().default(""),
  type: z.enum(PLACEMENT_TYPES),
  page: z.number().int().min(1).max(20).default(1),
  x: z.number().min(0).max(1100),
  y: z.number().min(0).max(1400),
  w: z.number().min(6).max(900),
  h: z.number().min(6).max(400),
  fontSize: z.number().min(5).max(40).default(12),
  language: z.enum(["hi", "en", "mixed"]).default("hi"),
  group: z.string().max(60).default("main"),
  required: z.boolean().default(false),
  uppercase: z.boolean().default(false),
  combCells: z.number().int().min(1).max(40).optional(),
  combFormat: z.enum(["digits", "alnum"]).optional().default("digits"),
  options: z.array(placementOptionSchema).max(12).optional(),
  condition: conditionSchema.nullish(),
  value: z.string().max(200).optional(),
  defaultValue: z.string().max(80).optional(),
  altValue: z.string().max(80).optional(),
  align: z.enum(["left", "center"]).default("center"),
  cellWidth: z.number().min(6).max(80).optional(),
});

export const fieldMapSchema = z.object({
  version: z.number().default(1),
  placements: z.array(placementSchema).max(200),
});

export type Placement = z.infer<typeof placementSchema>;
export type FieldMap = z.infer<typeof fieldMapSchema>;

export const UI_TYPES = ["text", "textarea", "comb", "date", "checkbox", "select"] as const;
export type UIType = (typeof UI_TYPES)[number];

export type UIField = {
  key: string;
  type: UIType;
  label: string;
  labelHi: string;
  group: string;
  required: boolean;
  language: "hi" | "en" | "mixed";
  combCells?: number;
  combFormat?: "digits" | "alnum";
  options?: { value: string; label: string }[];
  defaultValue?: string;
  uppercase?: boolean;
  altValue?: string;
};

/** Strip a value by placement rules. For required fields this also makes it impossible to bypass validation. */
export function sanitizeValue(placement: Placement, raw: any): string {
  if (raw === null || raw === undefined) return "";
  const v = typeof raw === "string" ? raw : String(raw);

  switch (placement.type) {
    case "text":
      return v.replace(/[\x00-\x1F\x7F]/g, "").replace(/\s+/g, " ").trim().slice(0, 200);
    case "textarea":
      return v.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim().slice(0, 600);
    case "date": {
      return normalizeDate(v);
    }
    case "comb": {
      const fmt = placement.combFormat ?? "digits";
      const cleaned = fmt === "alnum" ? v.replace(/[^a-zA-Z0-9]/g, "") : v.replace(/[^0-9]/g, "");
      return cleaned.slice(0, placement.combCells ?? 30);
    }
    case "checkbox":
      return (v === "true" || v === "yes" || v === "1" || v === "✓" || v === "x" || v === "y") ? "true" : "false";
    case "select": {
      const opts = (placement.options ?? []).map((o) => o.value);
      const s = v.trim();
      return opts.includes(s) ? s : "";
    }
    case "static":
      return v;
    case "tick":
      return v;
    default:
      return v.trim().slice(0, 200);
  }
}

/** Accepts DD/MM/YYYY, DD-MM-YYYY, DD/MM/YY, YYYY-MM-DD, DD MM YYYY, or picks the first plausible thing. */
export function normalizeDate(v: string): string {
  const s = v.trim();
  if (!s) return "";
  // already ISO
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.replace(/[.]/g, "/").match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (m) {
    const dd = m[1].padStart(2, "0");
    const mm = m[2].padStart(2, "0");
    let yyyy = m[3];
    if (yyyy.length === 2) yyyy = "20" + yyyy; // 90 -> 2090
    if (!/^\d{4}$/.test(yyyy)) return "";
    // day <= 31 check
    const d = Number(dd), mo = Number(mm), y = Number(yyyy);
    if (d < 1 || d > 31 || mo < 1 || mo > 12 || y < 1900 || y > 2100) return "";
    return `${yyyy}-${mm}-${dd}`;
  }
  return "";
}

export function formatDisplayDate(value: string): string {
  if (!value) return "";
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return value;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

/** Validate values against a map. Returns sanitized values + errors list. */
export function validateValues(
  placements: Placement[],
  raw: Record<string, any>,
): { values: Record<string, string>; errors: string[] } {
  const values: Record<string, string> = {};
  const errors: string[] = [];

  // For UI fields: iterate unique UI fields
  const fields = deriveUIFields(placements);
  const seen = new Set<string>();

  for (const f of fields) {
    if (seen.has(f.key)) continue;
    seen.add(f.key);
    const placement = placements.find((p) => p.key === f.key && p.type === f.type) ?? placements.find((p) => p.key === f.key);
    if (!placement) continue;
    const cleaned = sanitizeValue(placement, raw[f.key]);
    if (f.required) {
      if (cleaned === "" || cleaned === "false") {
        errors.push(`${f.label || f.labelHi || f.key} ${f.key === "gender" ? "" : "required"}`);
        values[f.key] = cleaned;
        continue;
      }
    }
    if (f.type === "date" && cleaned && !/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
      errors.push(`${f.label || f.key}: valid date required (DD/MM/YYYY)`);
    } else if (f.type === "comb" && cleaned && placement.combCells && cleaned.length !== placement.combCells) {
      errors.push(`${f.label || f.key}: must be exactly ${placement.combCells} digits`);
    }
    values[f.key] = cleaned;
  }
  return { values, errors };
}

/** Derive UI fields from placements (one per input key, deduplicated). */
export function deriveUIFields(placements: Placement[]): UIField[] {
  const out: UIField[] = [];
  const seen = new Set<string>();
  for (const p of placements) {
    if (p.type === "tick" || p.type === "static") continue;
    if (seen.has(p.key)) continue;
    const uiType = p.type as UIType;
    seen.add(p.key);
    const options = (p.options ?? []).map((o) => ({ value: o.value, label: o.label ?? o.value }));
    out.push({
      key: p.key,
      type: uiType,
      label: p.label || p.labelHi || p.key,
      labelHi: p.labelHi || "",
      group: p.group || "main",
      required: p.required,
      language: p.language,
      combCells: p.combCells,
      combFormat: p.combFormat,
      options: p.type === "select" ? options : undefined,
      defaultValue: p.defaultValue,
      uppercase: p.uppercase,
      altValue: p.altValue,
    });
  }
  // group order: keep first-appearance
  const groupOrder: string[] = [];
  const map = new Map<string, UIField[]>();
  for (const f of out) {
    if (!map.has(f.group)) {
      map.set(f.group, []);
      groupOrder.push(f.group);
    }
    map.get(f.group)!.push(f);
  }
  return groupOrder.flatMap((g) => map.get(g)!);
}

/** Sample values for the mapper preview (deterministic, no secrets). */
export function sampleValue(placement: Placement): string {
  const key = placement.key.toLowerCase();
  const hi = placement.language === "hi";
  const text = (hiVal: string, enVal: string) => (hi ? hiVal : enVal);

  if (placement.type === "date") return "1998-05-12";
  if (placement.type === "comb") {
    const cells = placement.combCells ?? 10;
    const fmt = placement.combFormat ?? "digits";
    if (fmt === "alnum") return "ABCDEFGHIJ".slice(0, cells).padEnd(cells, "?");
    return String(9876543210).slice(0, cells).padEnd(cells, "4").slice(0, cells);
  }
  if (placement.type === "checkbox") return "true";
  if (placement.type === "select") return (placement.options?.[0]?.value) ?? "";
  if (placement.type === "static") return placement.value ?? "";
  if (placement.type === "textarea") {
    return text(
      "यह एक नमूना पाठ है जो इस फ़ील्ड में दिखाई देता है।",
      "This is sample text shown in this field.",
    );
  }
  if (/father|पिता/.test(key)) return text("शर्मा मोहन सिंह", "Mohan Singh Sharma");
  if (/mother|माता/.test(key)) return text("शर्मा नेक", "Nek Sharma");
  if (/name|नाम/.test(key)) return text("रामकुमार शर्मा", "Ram Kumar Sharma");
  if (/mobile|phone|cell|tel/.test(key)) return "9876543210";
  if (/district|जिला/.test(key)) return text("अजमेर", "Ajmer");
  if (/village|town|शहर/.test(key)) return text("बुरहानपुर", "Bhikanagar");
  if (/address|पता/.test(key)) return text("रामगढ़, अजमेर, राजस्थान", "Ramgarh, Ajmer, Rajasthan");
  if (/amount|राशि/.test(key)) return "5000";
  if (/age|आयु/.test(key)) return "35";
  if (/gst|tax|टैक्स/.test(key)) return "22AAAAA0000B1Z0";
  if (/account|खाता/.test(key)) return "12345678901234";
  if (/policy|पॉलिसी/.test(key)) return "POL-2026-00451230";
  if (/id|number|num|अशिष्ट/.test(key)) return "123456789012";
  return text("नमूना मान", "Sample Value");
}

/** Backward compat export used by seed. */
export function validateFieldMap(map: any): { ok: boolean; parsed?: FieldMap; errors: string[] } {
  const joined = typeof map === "string" ? JSON.parse(map) : map;
  const res = fieldMapSchema.safeParse(joined);
  if (!res.success) {
    return { ok: false, errors: res.error.issues.map((i) => `${i.path.join(".") || "map"}: ${i.message}`) };
  }
  const keys = new Set<string>();
  for (const p of res.data.placements) {
    // duplicate keys are fine (multi-place) but ticks must have conditions
    if (p.type === "tick" && !p.condition && !p.options) {
      return { ok: false, errors: [`${p.key}: tick placement needs a condition`] };
    }
    keys.add(p.key);
  }
  // same key placements should ideally have the same group (not enforced)
  return { ok: true, parsed: res.data, errors: [] };
}

/** Sanitize partial/flexible values for interactive on-document client or operator saves. */
export function sanitizePartialValues(
  placements: Placement[],
  raw: Record<string, any>,
): Record<string, string> {
  const out: Record<string, string> = {};
  const byKey = new Map<string, Placement>();
  for (const p of placements) {
    if (!byKey.has(p.key)) byKey.set(p.key, p);
  }
  for (const [key, rawVal] of Object.entries(raw || {})) {
    if (rawVal === null || rawVal === undefined) continue;
    const p = byKey.get(key);
    if (p) {
      if (p.type === "checkbox" || p.type === "tick") {
        out[key] = rawVal === "true" || rawVal === true || rawVal === "1" || rawVal === "✓" ? "true" : "false";
      } else {
        out[key] = String(rawVal).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").slice(0, 600);
      }
    } else if (/^[a-zA-Z0-9_.-]{1,60}$/.test(key)) {
      out[key] = String(rawVal).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").slice(0, 600);
    }
  }
  return out;
}

/** Merge per-placement defaults for a new placement created in the mapper. */
export function newPlacement(partial: Partial<Placement> & { key: string; x: number; y: number }): Placement {
  return placementSchema.parse({
    key: partial.key,
    label: partial.label ?? "",
    labelHi: partial.labelHi ?? "",
    type: partial.type ?? "text",
    x: Math.round(partial.x * 10) / 10,
    y: Math.round(partial.y * 10) / 10,
    w: partial.w ?? 120,
    h: partial.h ?? 30,
    fontSize: partial.fontSize ?? 12,
    page: partial.page ?? 1,
    language: partial.language ?? "hi",
    group: partial.group ?? "main",
    required: partial.required ?? false,
    uppercase: partial.uppercase ?? false,
    combCells: partial.combCells ?? (partial.type === "comb" ? 10 : undefined),
    combFormat: partial.combFormat ?? "digits",
    options: partial.options,
    condition: partial.condition ?? null,
    value: partial.value,
    defaultValue: partial.defaultValue,
    align: partial.align ?? "center",
    cellWidth: partial.cellWidth,
  } as any);
}
