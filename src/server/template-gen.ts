import { PDFDocument, rgb, LineCapStyle } from "pdf-lib";
import * as fontkit from "fontkit";
import fs from "node:fs";
import { FONT_INDIC as FONT_INDIC_PATH, FONT_LATIN as FONT_LATIN_PATH } from "./config";
import type { Placement } from "./forms";

export const PAGE_W = 595.28;
export const PAGE_H = 841.89;
const PAGE_H_SAF: number = 841.89;

export const PINE = rgb(0.075, 0.235, 0.165);
export const SAFFRON = rgb(0.913, 0.55, 0.05);
export const LABEL_COLOR = rgb(0.23, 0.29, 0.24);
export const LABEL_EN = rgb(0.55, 0.53, 0.45);
export const BOX_STROKE = rgb(0.55, 0.58, 0.52);
export const STATIC_FILL = rgb(0.965, 0.955, 0.925);

export const HEADER_HEIGHT = 88;
export const FOOTER_LINE_Y = 806;
export const BODY_TOP_Y = 118;

const INDIC_RANGE = /[\u0900-\u097F\u0600-\u06FF\u0A80-\u0AFF]/;

export function hasIndicText(text: string): boolean {
  return INDIC_RANGE.test(text);
}

function measure(font: any, text: string, size: number): number {
  try {
    return font.widthOfTextAtSize(text, size);
  } catch {
    return text.length * size * (hasIndicText(text) ? 0.62 : 0.52);
  }
}

let _indicBytes: Buffer | null = null;
let _latinBytes: Buffer | null = null;
function getIndicBytes(): Buffer {
  if (!_indicBytes) _indicBytes = fs.readFileSync(FONT_INDIC_PATH);
  return _indicBytes;
}
function getLatinBytes(): Buffer {
  if (!_latinBytes) {
    try { _latinBytes = fs.readFileSync(FONT_LATIN_PATH); } catch { _latinBytes = getIndicBytes(); }
  }
  return _latinBytes;
}

export type TemplateSpec = {
  code: string;
  title: string;
  titleHi: string;
  category: string;
  categoryHi: string;
};

export async function generateTemplatePdf(spec: TemplateSpec, placements: Placement[]): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit as any);
  const indic = await pdfDoc.embedFont(getIndicBytes());
  const latin = await pdfDoc.embedFont(getLatinBytes()).catch(() => indic);

  const page = pdfDoc.addPage([PAGE_W, PAGE_H]);

  /* ---- header band ---- */
  page.drawRectangle({ x: 0, y: PAGE_H - 84, width: PAGE_W, height: 84, color: PINE });
  page.drawRectangle({ x: 0, y: PAGE_H - 88, width: PAGE_W, height: 4, color: SAFFRON });

  // code badge (top-left)
  const badge = spec.code.toUpperCase();
  const badgeW = Math.max(48, measure(indic, badge, 10.5) + 20);
  page.drawRectangle({ x: 34, y: PAGE_H - 56, width: badgeW, height: 22, color: SAFFRON });
  page.drawText(badge, {
    x: 34 + (badgeW - measure(indic, badge, 10.5)) / 2,
    y: PAGE_H - 47,
    font: indic,
    size: 10.5,
    color: rgb(1, 1, 1),
  });

  // tagline top-right
  const tagline = "ई-मित्र";
  page.drawText(tagline, { x: PAGE_W - 34 - measure(indic, tagline, 10), y: PAGE_H - 42, font: indic, size: 10, color: rgb(0.965, 0.82, 0.55) });

  // Hindi title centered
  const titleSize = 21;
  const twTitle = measure(indic, spec.titleHi, titleSize);
  page.drawText(spec.titleHi, {
    x: (PAGE_W - Math.min(twTitle, PAGE_W - 120)) / 2,
    y: PAGE_H - 41,
    font: indic,
    size: titleSize,
    color: rgb(1, 1, 1),
  });
  // English title centered
  const subtitle = `${spec.title}  ·  e-Mitra`;
  const subTw = measure(latin, subtitle, 9.5);
  page.drawText(subtitle, { x: (PAGE_W - Math.min(subTw, PAGE_W - 100)) / 2, y: PAGE_H - 62, font: latin, size: 9.5, color: rgb(0.92, 0.84, 0.66) });

  // category strip
  const cat = `${spec.categoryHi}   |   category ${spec.category.toLowerCase()}`;
  const catTw = measure(indic, cat, 7.5);
  page.drawText(cat, { x: (PAGE_W - Math.min(catTw, PAGE_W - 80)) / 2, y: PAGE_H - 105, font: indic, size: 7.5, color: rgb(0.45, 0.44, 0.35) });

  /* ---- fields ---- */
  for (const p of placements) {
    const font = !hasIndicText(p.labelHi) && !hasIndicText(p.label) ? latin : indic;

    /* checkbox / tick: small square + label beside it */
    if (p.type === "checkbox" || p.type === "tick") {
      const sq = Math.min(p.h, 11);
      const sqX = p.x;
      const sqY = p.y + (p.h - sq) / 2;
      page.drawRectangle({
        x: sqX,
        y: page.getHeight() - sqY - sq,
        width: sq,
        height: sq,
        borderColor: BOX_STROKE,
        borderWidth: 1.2,
        color: rgb(1, 1, 1),
      });
      const label = (p.labelHi || p.label || "").trim();
      const labelX = sqX + sq + 9;
      const labelW = p.w - sq - 9;
      const labelSize = 9.5;
      const tw = measure(font, label, labelSize);
      if (tw <= labelW * 0.98 && tw > 0) {
        page.drawText(label, { x: labelX, y: page.getHeight() - sqY - sq / 2 - labelSize * 0.35, font, size: labelSize, color: LABEL_COLOR });
      } else {
        // fall back to smaller EN-ish label
        const short = (p.label || p.labelHi || "").trim();
        page.drawText(short, { x: labelX, y: page.getHeight() - sqY - sq / 2 - 3, font, size: 7.5, color: LABEL_EN });
      }
      continue;
    }

    /* label above box (Hindi + English in one line) */
    const line = p.labelHi
      ? (p.label ? `${p.labelHi}  (${p.label})` : p.labelHi)
      : (p.label ?? "");
    const labelSize = 10.5;
    if (line) {
      const tw = measure(font, line, labelSize);
      const fitText = tw > p.w * 0.98 && p.type !== "textarea" ? line : line; // single line; truncation kept simple
      page.drawText(fitText, { x: p.x, y: page.getHeight() - p.y - labelSize * 0.78, font, size: labelSize, color: LABEL_COLOR });
    }

    const boxY = p.y + 14;
    const boxH = p.h - 14;
    const pdfY = PAGE_H - boxY - boxH;

    if (p.type === "comb") {
      const cells = p.combCells ?? Math.max(1, Math.floor(p.w / 18));
      const cellW = p.w / cells;
      for (let i = 0; i < cells; i++) {
        page.drawRectangle({
          x: p.x + i * cellW,
          y: pdfY,
          width: cellW,
          height: boxH,
          borderColor: BOX_STROKE,
          borderWidth: 1.1,
          color: rgb(1, 1, 1),
        });
      }
      continue;
    }

    if (p.type === "static") {
      page.drawRectangle({ x: p.x, y: pdfY, width: p.w, height: boxH, borderColor: BOX_STROKE, borderWidth: 1.1, color: STATIC_FILL });
      continue;
    }

    if (p.type === "textarea") {
      page.drawRectangle({ x: p.x, y: pdfY, width: p.w, height: boxH, borderColor: BOX_STROKE, borderWidth: 1.1, color: rgb(1, 1, 1) });
      continue;
    }

    // text / date / select
    page.drawRectangle({ x: p.x, y: pdfY, width: p.w, height: boxH, borderColor: BOX_STROKE, borderWidth: 1.1, color: rgb(1, 1, 1) });
    if (p.type === "select") {
      const cx = p.x + p.w - 18;
      const cy = pdfY + boxH / 2;
      const chevColor = rgb(0.4, 0.45, 0.4);
      const chevSize = 6;
      page.drawLine({ start: { x: cx, y: cy + chevSize / 2 }, end: { x: cx + chevSize * 0.8, y: cy - chevSize / 2 }, color: chevColor, thickness: 1.6, lineCap: LineCapStyle.Round });
      page.drawLine({ start: { x: cx + chevSize * 1.6, y: cy + chevSize / 2 }, end: { x: cx + chevSize * 0.8, y: cy - chevSize / 2 }, color: chevColor, thickness: 1.6, lineCap: LineCapStyle.Round });
    }
  }

  /* ---- footer ---- */
  page.drawLine({ start: { x: 34, y: 30 }, end: { x: PAGE_W - 34, y: 30 }, color: rgb(0.88, 0.82, 0.7), thickness: 0.8 });
  page.drawText("Easy to Fill · ई-मित्र", { x: 34, y: 17, font: indic, size: 7, color: rgb(0.5, 0.5, 0.5) });
  const fp = `Form ${spec.code.toUpperCase()}`;
  page.drawText(fp, { x: PAGE_W - 34 - measure(latin, fp, 7), y: 17, font: latin, size: 7, color: rgb(0.5, 0.5, 0.5) });

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}
