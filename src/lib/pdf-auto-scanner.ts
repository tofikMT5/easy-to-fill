import type { Placement } from "./types";

export interface PdfScanResult {
  pageCount: number;
  suggestedTitle: string;
  suggestedTitleHi: string;
  placements: Placement[];
  scanMethod: "acroform" | "text-layout" | "image-fallback";
}

interface TextItemBox {
  str: string;
  x: number;
  w: number;
  baselineY: number;
  fontSize: number;
}

function slugKey(raw: string, idx: number): string {
  const ascii = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 26);
  return ascii && ascii.length >= 2 ? `${ascii}_${idx}` : `field_${idx}`;
}

function inferFieldMeta(labelText: string): {
  type: Placement["type"];
  language: "hi" | "en";
} {
  const t = labelText.toLowerCase();
  if (/दिनांक|तिथि|date|dob|जन्म/.test(t) && !/स्थान|place/.test(t)) {
    return { type: "text", language: "en" };
  }
  if (
    /mobile|phone|मोबाइल|आधार|aadhaar|bpl|बी\.पी\.एल|आय|income|age|उम्र|आयु|pin|पिन|email|ई-मेल|roll|क्रमांक|number|नं\.|no\./i.test(
      labelText
    )
  ) {
    return { type: "text", language: "en" };
  }
  // Default to Hindi for Indian Govt PDFs unless purely standard ASCII English words
  const isCleanEnglish = /^[a-zA-Z0-9\s/().,:-]+$/.test(labelText) && !/[;'@%&]/.test(labelText) && /\b(name|father|mother|address|village|district|state|tehsil|gender|signature|place|date|mobile)\b/i.test(labelText);
  return { type: "text", language: isCleanEnglish ? "en" : "hi" };
}

function cleanLabel(s: string, fallbackIndex?: number): string {
  const cleaned = s
    .replace(/[.\-_:\u2026]+/g, " ")
    .replace(/%&/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 70);
  // Detect legacy KrutiDev / Chanakya ASCII-mapped Hindi strings so UI shows crisp readable labels
  if (/[;@'`~]|(?:bfUn|vkos|firk|xzke|isa’|isa'|tkfr|fuokl)/.test(cleaned)) {
    return fallbackIndex ? `फ़ील्ड ${fallbackIndex}` : "";
  }
  return cleaned;
}

/**
 * Automatically scans an uploaded PDF (AcroForm widgets OR text dotted lines / colons / gaps)
 * and generates ready-to-fill Placement coordinates across all pages.
 */
export async function autoScanPdfFile(arrayBuffer: ArrayBuffer, fileName: string): Promise<PdfScanResult> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  (pdfjs as any).GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const copy = arrayBuffer.slice(0);
  const doc = await (pdfjs as any).getDocument({ data: copy }).promise;
  const pageCount = doc.numPages as number;

  const placements: Placement[] = [];
  const usedKeys = new Set<string>();

  const uniqueKey = (raw: string, idx: number) => {
    let k = slugKey(raw, idx);
    while (usedKeys.has(k)) k = `${k}_x`;
    usedKeys.add(k);
    return k;
  };

  let acroCount = 0;
  let totalTextItems = 0;
  let firstPageTopHeading = "";

  for (let pageNum = 1; pageNum <= Math.min(pageCount, 20); pageNum++) {
    const page = await doc.getPage(pageNum);
    const vp = page.getViewport({ scale: 1 });
    const pageW = vp.width;
    const pageH = vp.height;

    // 1. Check native AcroForm widgets first
    try {
      const anns = await page.getAnnotations();
      for (const ann of anns) {
        if (ann?.subtype !== "Widget" || !Array.isArray(ann.rect) || ann.rect.length < 4) continue;
        const [rx1, ry1, rx2, ry2] = ann.rect;
        const x = Math.max(8, Math.round(rx1));
        const y = Math.max(8, Math.round(pageH - ry2));
        const w = Math.max(20, Math.round(rx2 - rx1));
        const h = Math.max(14, Math.round(ry2 - ry1));
        if (w < 10 || h < 8) continue;

        const rawLabel = cleanLabel(ann.alternativeText || ann.fieldName || `Field ${placements.length + 1}`);
        const isBtn = ann.fieldType === "Btn" || ann.checkBox;
        const isMulti = Boolean(ann.multiLine);
        const type: Placement["type"] = isBtn ? "checkbox" : isMulti ? "textarea" : "text";
        const meta = inferFieldMeta(rawLabel);

        placements.push({
          key: uniqueKey(rawLabel, placements.length + 1),
          label: rawLabel || `Field ${placements.length + 1}`,
          labelHi: rawLabel || `फ़ील्ड ${placements.length + 1}`,
          type,
          page: pageNum,
          x,
          y,
          w,
          h: Math.min(h, isMulti ? 120 : 28),
          fontSize: 11,
          language: meta.language,
          group: "general",
          required: false,
          uppercase: false,
          align: isBtn ? "center" : "left",
        });
        acroCount++;
      }
    } catch {
      // ignore annotation errors
    }

    // 2. Read text layout for dotted/dashed/colon fillable gaps
    try {
      const content = await page.getTextContent();
      const items: TextItemBox[] = [];
      for (const it of content.items as any[]) {
        if (!it || typeof it.str !== "string" || !it.str.trim()) continue;
        const tx = it.transform[4];
        const ty = it.transform[5];
        const fs = Math.max(8, Math.abs(it.transform[3]) || Math.abs(it.transform[0]) || 11);
        const iw = Math.max(4, it.width || it.str.length * fs * 0.45);
        const baselineY = pageH - ty;
        items.push({ str: it.str, x: tx, w: iw, baselineY, fontSize: fs });
      }
      totalTextItems += items.length;

      if (pageNum === 1 && items.length > 0 && !firstPageTopHeading) {
        const topItems = items
          .filter((i) => i.baselineY >= 24 && i.baselineY <= 135 && !/^[.\-_\s0-9]+$/.test(i.str))
          .sort((a, b) => a.baselineY - b.baselineY || a.x - b.x)
          .slice(0, 6);
        const joined = cleanLabel(topItems.map((t) => t.str).join(" "));
        if (joined.length >= 4) firstPageTopHeading = joined.slice(0, 65);
      }

      // Skip text heuristic on this page if AcroForm widgets already mapped this page well
      if (acroCount > 2) continue;

      // Group items into horizontal baseline rows
      items.sort((a, b) => a.baselineY - b.baselineY || a.x - b.x);
      const rows: TextItemBox[][] = [];
      for (const item of items) {
        const lastRow = rows[rows.length - 1];
        if (lastRow && Math.abs(lastRow[0].baselineY - item.baselineY) <= 6) {
          lastRow.push(item);
        } else {
          rows.push([item]);
        }
      }

      const marginRight = pageW - 38;

      const addCandidate = (labelRaw: string, x: number, baselineY: number, w: number, type: Placement["type"] = "text") => {
        if (w < 38 || x < 20 || x > pageW - 45 || baselineY < 45 || baselineY > pageH - 35) return;
        const y = Math.max(10, Math.round(baselineY - 15));
        const clampedX = Math.round(x);
        const clampedW = Math.min(Math.round(w), Math.round(marginRight - clampedX));
        if (clampedW < 38) return;

        // Avoid overlapping existing placement on same page/row
        const overlaps = placements.some(
          (p) =>
            p.page === pageNum &&
            Math.abs(p.y - y) < 13 &&
            Math.max(p.x, clampedX) < Math.min(p.x + p.w, clampedX + clampedW) - 10
        );
        if (overlaps) return;

        const cleaned = cleanLabel(labelRaw, placements.length + 1);
        const meta = inferFieldMeta(cleaned || "Field");
        const finalLabel = cleaned || `फ़ील्ड ${placements.length + 1}`;
        placements.push({
          key: uniqueKey(finalLabel, placements.length + 1),
          label: finalLabel,
          labelHi: finalLabel,
          type,
          page: pageNum,
          x: clampedX,
          y,
          w: clampedW,
          h: 18,
          fontSize: 10.5,
          language: meta.language,
          group: "general",
          required: false,
          uppercase: false,
          align: "left",
        });
      };

      for (const row of rows) {
        row.sort((a, b) => a.x - b.x);
        for (let i = 0; i < row.length; i++) {
          const cur = row[i];
          const next = row[i + 1];
          const txt = cur.str;

          // Case 1: Inline dots / dashes / underscores inside same text item (e.g. "नाम :- ...........")
          const dotMatch = txt.match(/([.\u2026]{3,}|[-]{4,}|[_]{3,})/);
          if (dotMatch && dotMatch.index !== undefined) {
            const prefix = txt.slice(0, dotMatch.index);
            const suffix = txt.slice(dotMatch.index + dotMatch[0].length);
            const ratioStart = prefix.length / Math.max(1, txt.length);
            const ratioLen = dotMatch[0].length / Math.max(1, txt.length);
            const startX = cur.x + cur.w * ratioStart + 2;
            let gapW = Math.max(60, cur.w * ratioLen);

            // If dot run reaches end of item and open space continues before next label
            if (!suffix.trim()) {
              const rightBound = next ? next.x - 8 : marginRight;
              gapW = Math.max(gapW, rightBound - startX);
            }

            const prevLabel = cleanLabel(prefix) || (i > 0 ? cleanLabel(row[i - 1].str) : "");
            addCandidate(prevLabel || `फ़ील्ड ${placements.length + 1}`, startX, cur.baselineY, gapW);
            continue;
          }

          // Case 2: Label ending with colon (":", ":-", ":%&") followed by open horizontal gap
          if (/[:：]\s*[-–—]?$/.test(txt.trim()) || /%&/.test(txt)) {
            const endX = cur.x + cur.w + 6;
            const rightBound = next ? next.x - 10 : marginRight;
            const gap = rightBound - endX;
            if (gap >= 55) {
              addCandidate(txt, endX, cur.baselineY, Math.min(gap, 260));
            }
          }
        }
      }
    } catch {
      // ignore page text extraction error
    }
  }

  let scanMethod: PdfScanResult["scanMethod"] = "text-layout";
  if (acroCount > 0) {
    scanMethod = "acroform";
  } else if (placements.length === 0) {
    scanMethod = "image-fallback";
    // Add clean starter fields on Page 1 for scanned-image PDFs
    const starters = [
      { key: "applicant_name_1", label: "Applicant Name / आवेदक का नाम", y: 180, lang: "hi" as const },
      { key: "father_husband_name_2", label: "Father / Husband Name", y: 215, lang: "hi" as const },
      { key: "mobile_no_3", label: "Mobile Number", y: 250, lang: "en" as const },
      { key: "address_4", label: "Full Address / पूरा पता", y: 285, lang: "hi" as const },
    ];
    for (const s of starters) {
      placements.push({
        key: s.key,
        label: s.label,
        labelHi: s.label,
        type: "text",
        page: 1,
        x: 180,
        y: s.y,
        w: 320,
        h: 20,
        fontSize: 11,
        language: s.lang,
        group: "general",
        required: false,
        uppercase: false,
        align: "left",
      });
    }
  }

  const baseName = fileName
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const suggestedTitle = baseName || "New Government Form";
  const suggestedTitleHi =
    firstPageTopHeading && /[\u0900-\u097F]/.test(firstPageTopHeading)
      ? firstPageTopHeading
      : baseName || "नया सरकारी आवेदन-पत्र";

  try {
    if (typeof doc.cleanup === "function") await doc.cleanup();
    if (typeof doc.destroy === "function") await doc.destroy();
  } catch {
    // ignore pdfjs cleanup differences
  }

  return {
    pageCount,
    suggestedTitle,
    suggestedTitleHi,
    placements: placements.slice(0, 180),
    scanMethod,
  };
}
