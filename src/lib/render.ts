import type { Placement, UIField } from "./types";

export const INDIC = /[\u0900-\u097F\u0600-\u06FF\u0A80-\u0AFF]/;

export function isIndic(text: string): boolean {
  return INDIC.test(text);
}

export function formatDisplayDate(value: string): string {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : value ?? "";
}

/** Human value to display at a placement for the live preview. */
export function displayForPlacement(p: Placement, values: Record<string, string>): { kind: "text" | "check" | "comb"; text?: string; visible: boolean } {
  switch (p.type) {
    case "checkbox": {
      const on = values[p.key] === "true";
      return { kind: "check", visible: on };
    }
    case "tick": {
      const cond = p.condition;
      const matched = cond ? (values[cond.key] ?? "") === cond.equals : false;
      return { kind: "check", visible: matched };
    }
    case "static": {
      return { kind: "text", text: p.value ?? "", visible: !!p.value };
    }
    case "select": {
      const v = values[p.key];
      if (!v) return { kind: "text", text: "", visible: false };
      const opt = (p.options ?? []).find((o) => o.value === v);
      return { kind: "text", text: opt?.label ?? v, visible: true };
    }
    case "date": {
      const v = values[p.key];
      return { kind: "text", text: formatDisplayDate(v), visible: !!v };
    }
    case "comb": {
      const v = values[p.key] ?? "";
      return { kind: "comb", text: v, visible: !!v };
    }
    case "textarea":
    case "text": {
      const v = values[p.key] ?? "";
      const text = p.uppercase && p.type === "text" ? v.toUpperCase() : v;
      return { kind: "text", text, visible: !!v };
    }
    default:
      return { kind: "text", text: "", visible: false };
  }
}

/** Group UI fields by section, preserving order. */
export function groupFields(fields: UIField[]): { group: string; fields: UIField[] }[] {
  const order: string[] = [];
  const map = new Map<string, UIField[]>();
  for (const f of fields) {
    if (!map.has(f.group)) {
      map.set(f.group, []);
      order.push(f.group);
    }
    map.get(f.group)!.push(f);
  }
  return order.map((g) => ({ group: g, fields: map.get(g)! }));
}

export function groupTitle(group: string): string {
  const titles: Record<string, string> = {
    main: "मूल विवरण",
    personal: "व्यक्तिगत",
    contact: "संपर्क",
    address: "पता",
    declaration: "घोषणा",
    signature: "हस्ताक्षर",
  };
  if (titles[group]) return `${titles[group]} · ${group === "main" ? "General" : group}`;
  return group;
}
