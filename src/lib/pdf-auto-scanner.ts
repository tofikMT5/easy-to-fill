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
  const isCleanEnglish =
    /^[a-zA-Z0-9\s/().,:-]+$/.test(labelText) &&
    !/[;'@%&]/.test(labelText) &&
    /\b(name|father|mother|address|village|district|state|tehsil|gender|signature|place|date|mobile)\b/i.test(
      labelText
    );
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
  if (/[;@'`~]|(?:bfUn|vkos|firk|xzke|isa’|isa'|tkfr|fuokl|izkFkh|eksck|fodyk)/.test(cleaned)) {
    return fallbackIndex ? `फ़ील्ड ${fallbackIndex}` : "";
  }
  return cleaned;
}

/**
 * Estimates horizontal visual glyph weight inside a string for proportional/Devanagari/KrutiDev PDFs.
 * Dots, dashes, and combining vowels consume far less horizontal space than Hindi consonants,
 * preventing naive char-count ratios from shifting inputs backward onto printed labels.
 */
function charVisualWeight(ch: string): number {
  const code = ch.charCodeAt(0);
  if (ch === "." || ch === "," || ch === ":" || ch === ";" || ch === "|" || ch === "'" || ch === "i" || ch === "l" || ch === "!") {
    return 0.28;
  }
  if (ch === " " || ch === "-" || ch === "_" || ch === "/" || ch === "(" || ch === ")") {
    return 0.34;
  }
  if (ch === "%" || ch === "&") {
    return 0.55;
  }
  // Devanagari combining vowel signs / anusvara / virama add minimal horizontal advance
  if ((code >= 0x0901 && code <= 0x0903) || (code >= 0x093a && code <= 0x094f) || (code >= 0x0951 && code <= 0x0957)) {
    return 0.32;
  }
  if (code >= 0x0900 && code <= 0x097f) {
    return 0.84;
  }
  if (code >= 65 && code <= 90) {
    return 0.72;
  }
  return 0.6;
}

function weightedRangeX(cur: TextItemBox, txt: string, startIdx: number, endIdx: number): { startX: number; runW: number } {
  let prefixW = 0;
  let runW = 0;
  let totalW = 0;
  for (let idx = 0; idx < txt.length; idx++) {
    const w = charVisualWeight(txt[idx]);
    totalW += w;
    if (idx < startIdx) prefixW += w;
    else if (idx < endIdx) runW += w;
  }
  const denom = Math.max(0.1, totalW);
  return {
    startX: cur.x + cur.w * (prefixW / denom),
    runW: cur.w * (runW / denom),
  };
}

function isPureBlankChars(s: string): boolean {
  const t = s.trim();
  return t.length >= 3 && /^[.\-_\u2026\s]+$/.test(t);
}

/**
 * Automatically scans an uploaded PDF (AcroForm widgets OR text dotted lines / colons / gaps)
 * and generates ready-to-fill non-overlapping Placement coordinates across all pages.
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

  let totalAcroCount = 0;
  let firstPageTopHeading = "";

  for (let pageNum = 1; pageNum <= Math.min(pageCount, 20); pageNum++) {
    const page = await doc.getPage(pageNum);
    const vp = page.getViewport({ scale: 1 });
    const pageW = vp.width;
    const pageH = vp.height;
    let pageAcroCount = 0;

    // 1. Check native AcroForm widgets first (per-page count)
    try {
      const anns = await page.getAnnotations();
      for (const ann of anns) {
        if (ann?.subtype !== "Widget" || !Array.isArray(ann.rect) || ann.rect.length < 4) continue;
        const [rx1, ry1, rx2, ry2] = ann.rect;
        const x = Math.max(8, Math.round(rx1));
        const y = Math.max(8, Math.round(pageH - ry2));
        const w = Math.max(18, Math.round(rx2 - rx1));
        const h = Math.max(12, Math.round(ry2 - ry1));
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
          h: Math.min(h, isMulti ? 120 : 24),
          fontSize: 10.5,
          language: meta.language,
          group: "general",
          required: false,
          uppercase: false,
          align: isBtn ? "center" : "left",
        });
        pageAcroCount++;
        totalAcroCount++;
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
        // Convert PDF user-space transform cleanly into viewport coordinates (handles CropBox/rotation)
        const m = (pdfjs as any).Util.transform(vp.transform, it.transform);
        const tx = m[4];
        const baselineY = m[5];
        const fs = Math.max(8, Math.hypot(it.transform[2], it.transform[3]) || Math.abs(it.transform[0]) || 11);
        const iw = Math.max(4, it.width || it.str.length * fs * 0.45);
        items.push({ str: it.str, x: tx, w: iw, baselineY, fontSize: fs });
      }

      if (pageNum === 1 && items.length > 0 && !firstPageTopHeading) {
        const topItems = items
          .filter((i) => i.baselineY >= 20 && i.baselineY <= 135 && !/^[.\-_\s0-9]+$/.test(i.str))
          .sort((a, b) => a.baselineY - b.baselineY || a.x - b.x)
          .slice(0, 6);
        const joined = cleanLabel(topItems.map((t) => t.str).join(" "));
        if (joined.length >= 4) firstPageTopHeading = joined.slice(0, 65);
      }

      if (pageAcroCount > 2) continue;

      // Group items into horizontal baseline rows
      items.sort((a, b) => a.baselineY - b.baselineY || a.x - b.x);
      const rows: TextItemBox[][] = [];
      for (const item of items) {
        const lastRow = rows[rows.length - 1];
        if (lastRow && Math.abs(lastRow[0].baselineY - item.baselineY) <= 5.5) {
          lastRow.push(item);
        } else {
          rows.push([item]);
        }
      }

      const marginRight = pageW - 32;

      const addCandidate = (
        labelRaw: string,
        x: number,
        baselineY: number,
        w: number,
        rowMaxH: number,
        type: Placement["type"] = "text"
      ) => {
        const minW = type === "checkbox" ? 13 : 32;
        if (w < minW || x < 16 || x > pageW - 35 || baselineY < 42 || baselineY > pageH - 28) return;

        const h = type === "checkbox" ? 14 : Math.min(15.5, Math.max(11, rowMaxH));
        // Position bottom of input just below baseline so printed glyphs above/below never collide
        const y = Math.max(8, Math.round(baselineY - h + 2.5));
        let clampedX = Math.round(x);
        let clampedW = Math.min(Math.round(w), Math.round(marginRight - clampedX));
        if (clampedW < minW) return;

        // Enforce strict non-overlap against any existing box on the same vertical band
        const sameBand = placements.filter(
          (p) => p.page === pageNum && Math.max(p.y, y) < Math.min(p.y + p.h, y + h) - 0.5
        );

        for (const existing of sameBand) {
          const overlapX = Math.max(existing.x, clampedX) < Math.min(existing.x + existing.w, clampedX + clampedW);
          if (!overlapX) continue;

          if (clampedX > existing.x + 28) {
            // Trim earlier wide field right up to 4pt before this field starts
            existing.w = Math.max(28, clampedX - existing.x - 4);
          } else if (existing.x > clampedX + 28) {
            // Trim this field before the existing field on its right
            clampedW = existing.x - clampedX - 4;
          } else {
            // Direct collision at roughly same position -> skip duplicate
            return;
          }
        }

        if (clampedW < minW) return;

        const cleaned = cleanLabel(labelRaw, placements.length + 1);
        const meta = inferFieldMeta(cleaned || "Field");
        const finalLabel = cleaned || `फ़ील्ड ${placements.length + 1}`;
        placements.push({
          key: uniqueKey(finalLabel, placements.length + 1),
          label: finalLabel,
          labelHi: finalLabel,
          type: type === "checkbox" ? "checkbox" : meta.type,
          page: pageNum,
          x: clampedX,
          y,
          w: clampedW,
          h: Math.round(h),
          fontSize: Math.min(10.5, Math.max(8.5, h - 2.5)),
          language: meta.language,
          group: "general",
          required: false,
          uppercase: false,
          align: type === "checkbox" ? "center" : "left",
        });
      };

      for (let rIdx = 0; rIdx < rows.length; rIdx++) {
        const row = rows[rIdx];
        row.sort((a, b) => a.x - b.x);
        const rowBaseY = row[0].baselineY;
        const prevBaseY = rIdx > 0 ? rows[rIdx - 1][0].baselineY : rowBaseY - 24;
        const nextBaseY = rIdx < rows.length - 1 ? rows[rIdx + 1][0].baselineY : rowBaseY + 24;
        const minRowGap = Math.max(13, Math.min(Math.abs(rowBaseY - prevBaseY), Math.abs(nextBaseY - rowBaseY)));
        const safeBoxH = Math.floor(minRowGap - 2.5);

        for (let i = 0; i < row.length; i++) {
          const cur = row[i];
          const next = row[i + 1];
          const txt = cur.str;

          // Case 0: Standalone checkbox square glyphs (☐, □)
          if (/^[☐□▢]$/.test(txt.trim())) {
            const labelHint = next ? next.str : i > 0 ? row[i - 1].str : "Checkbox";
            addCandidate(labelHint, cur.x, cur.baselineY, 15, 14, "checkbox");
            continue;
          }

          // Case 1: One or MORE inline dots / dashes / underscores inside same text item
          const blankMatches = [...txt.matchAll(/([.\u2026]{3,}|[-]{3,}|[_]{3,})/g)];
          if (blankMatches.length > 0) {
            for (let mIdx = 0; mIdx < blankMatches.length; mIdx++) {
              const m = blankMatches[mIdx];
              const matchStart = m.index ?? 0;
              const matchLen = m[0].length;
              const matchEnd = matchStart + matchLen;
              const nextMatch = blankMatches[mIdx + 1];

              const prevSliceStart = mIdx === 0 ? 0 : (blankMatches[mIdx - 1].index ?? 0) + blankMatches[mIdx - 1][0].length;
              const localPrefix = txt.slice(prevSliceStart, matchStart);
              const trailingSlice = txt.slice(matchEnd, nextMatch ? nextMatch.index : txt.length);

              const { startX: rawStartX, runW } = weightedRangeX(cur, txt, matchStart, matchEnd);
              // Give 3pt buffer only if printable label precedes the dots inside the same item
              const startX = localPrefix.trim().length > 0 ? rawStartX + 3 : rawStartX;

              let gapW = Math.max(36, runW - 3);
              if (!nextMatch && !trailingSlice.trim()) {
                // Blank extends to the end of this text item; extend cleanly to next item or page margin
                const rightBound = next ? next.x - 6 : marginRight;
                gapW = Math.max(gapW, rightBound - startX);
              } else if (nextMatch && nextMatch.index !== undefined) {
                const { startX: nextSubLabelX } = weightedRangeX(cur, txt, matchEnd, matchEnd + 1);
                gapW = Math.min(gapW, Math.max(36, nextSubLabelX - startX - 4));
              }

              const prevItemLabel = i > 0 ? cleanLabel(row[i - 1].str) : "";
              const subLabel = cleanLabel(localPrefix) || prevItemLabel || `फ़ील्ड ${placements.length + 1}`;
              addCandidate(subLabel, startX, cur.baselineY, Math.min(gapW, marginRight - startX), safeBoxH);
            }
            continue;
          }

          // Case 2: Label ending with colon (":", ":-", "%&") followed by blank space
          // (Skip if the very next item is a standalone blank run, because Case 1 handles it on next iteration)
          const nextIsBlankDots = next && isPureBlankChars(next.str);
          if (!nextIsBlankDots && (/[:：]\s*[-–—]?$/.test(txt.trim()) || /%&\s*$/.test(txt.trim()))) {
            const endX = cur.x + cur.w + 4;
            const rightBound = next ? next.x - 6 : marginRight;
            const gap = rightBound - endX;
            if (gap >= 36) {
              addCandidate(txt, endX, cur.baselineY, Math.min(gap, 240), safeBoxH);
            }
          }
        }
      }
    } catch {
      // ignore page text extraction error
    }
  }

  let scanMethod: PdfScanResult["scanMethod"] = "text-layout";
  if (totalAcroCount > 0) {
    scanMethod = "acroform";
  } else if (placements.length === 0) {
    scanMethod = "image-fallback";
    const starters = [
      { key: "applicant_name_1", label: "Applicant Name / आवेदक का नाम", y: 180, lang: "hi" as const },
      { key: "father_husband_name_2", label: "Father / Husband Name", y: 218, lang: "hi" as const },
      { key: "mobile_no_3", label: "Mobile Number", y: 256, lang: "en" as const },
      { key: "address_4", label: "Full Address / पूरा पता", y: 294, lang: "hi" as const },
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
        h: 18,
        fontSize: 10.5,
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
    placements,
    scanMethod,
  };
}
