import fs from "node:fs";
import { PDFDocument, rgb, LineCapStyle, type PDFFont, type PDFPage } from "pdf-lib";
import * as fontkit from "fontkit";
import { FONT_INDIC as FONT_INDIC_PATH, FONT_LATIN as FONT_LATIN_PATH } from "./config";
import type { Placement, FieldMap } from "./forms";

/* ---------- fonts (loaded once per process) ---------- */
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

const INDIC_RANGE = /[\u0900-\u097F\u0600-\u06FF\u0A80-\u0AFF]/;

function hasIndicText(text: string): boolean {
  return INDIC_RANGE.test(text);
}

function pickFont(p: Placement, text: string): "indic" | "latin" {
  if (p.language === "en" && !hasIndicText(text)) return "latin";
  return "indic";
}

/* ---------- text measurement ---------- */
function measureText(font: PDFFont, text: string, size: number): number {
  try {
    return font.widthOfTextAtSize(text, size);
  } catch {
    const n = text.length;
    return n * size * (hasIndicText(text) ? 0.62 : 0.52);
  }
}

function topToBottom(page: PDFPage, topY: number): number {
  return page.getHeight() - topY;
}

function drawTextCentered(
  page: PDFPage,
  font: PDFFont,
  text: string,
  x: number,
  topY: number,
  w: number,
  h: number,
  fontSize: number,
  color = rgb(0.13, 0.16, 0.18),
) {
  let size = fontSize;
  let tw = measureText(font, text, size);
  while (tw > w * 0.92 && size > 5) {
    size = Math.max(5, (size * (w * 0.92)) / tw);
    tw = measureText(font, text, size);
  }
  tw = Math.min(tw, w * 0.95);
  const drawX = x + (w - tw) / 2;
  const baseline = topY + h / 2 + size * 0.34;
  page.drawText(text, {
    x: drawX,
    y: topToBottom(page, baseline),
    font,
    size,
    color,
  });
}

function drawMultilineLeft(
  page: PDFPage,
  font: PDFFont,
  text: string,
  x: number,
  topY: number,
  w: number,
  h: number,
  fontSize: number,
  color = rgb(0.13, 0.16, 0.18),
) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const candidate = cur ? `${cur} ${word}` : word;
    if (measureText(font, candidate, fontSize) <= w * 0.96 || !cur) {
      cur = candidate;
    } else {
      lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);

  const lineHeight = fontSize * 1.38;
  const maxLines = Math.max(1, Math.floor(h / lineHeight));
  const showLines = lines.slice(0, maxLines);
  const totalH = showLines.length * lineHeight;
  const startTop = topY + Math.max(0, (h - totalH) / 2) + fontSize * 0.72;
  for (let idx = 0; idx < showLines.length; idx++) {
    const baseline = startTop + idx * lineHeight;
    page.drawText(showLines[idx], {
      x: x + 6,
      y: topToBottom(page, baseline),
      font,
      size: fontSize,
      color,
    });
  }
}

function drawCheck(page: PDFPage, boxX: number, boxTopY: number, size: number, color = rgb(0.04, 0.45, 0.22)) {
  const s = Math.min(size, 16);
  const x0 = boxX + s * 0.12;
  const y0 = boxTopY + s * 0.55;
  const x1 = boxX + s * 0.4;
  const y1 = boxTopY + s * 0.82;
  const x2 = boxX + s * 0.88;
  const y2 = boxTopY + s * 0.18;
  const thickness = Math.max(1.6, s * 0.16);
  page.drawLine({ start: { x: x0, y: topToBottom(page, y0) }, end: { x: x1, y: topToBottom(page, y1) }, color, thickness, lineCap: LineCapStyle.Round });
  page.drawLine({ start: { x: x1, y: topToBottom(page, y1) }, end: { x: x2, y: topToBottom(page, y2) }, color, thickness, lineCap: LineCapStyle.Round });
}

/* ---------- fill a submission onto the template ---------- */
export async function fillPdf(opts: {
  templateBytes: Buffer;
  fieldMap: FieldMap;
  values: Record<string, string>;
}): Promise<Buffer> {
  const { templateBytes, fieldMap, values } = opts;
  const pdfDoc = await PDFDocument.load(templateBytes, { ignoreEncryption: true });
  pdfDoc.registerFontkit(fontkit as any);
  const indicFont = await pdfDoc.embedFont(getIndicBytes());
  const latinFont = await pdfDoc.embedFont(getLatinBytes()).catch(() => indicFont);
  const pages = pdfDoc.getPages();

  for (const p of fieldMap.placements) {
    const page = pages[p.page - 1];
    if (!page) continue;
    const raw = (values[p.key] ?? "").toString();

    /* checkbox / tick placement (drawn as a ✓) */
    if (p.type === "checkbox" || p.type === "tick") {
      const matched =
        p.type === "checkbox"
          ? raw === "true"
          : p.condition
            ? (values[p.condition.key] ?? "") === p.condition.equals
            : false;
      if (matched) drawCheck(page, p.x + 1, p.y + 1, p.w);
      continue;
    }
    if (p.type === "static") {
      const constText = p.value ?? "";
      if (!constText) continue;
      const font = pickFont(p, constText) === "indic" ? indicFont : latinFont;
      const fontSize = Math.min(p.fontSize, p.h * 0.56);
      drawTextCentered(page, font, constText, p.x, p.y, p.w, p.h, fontSize, rgb(0.32, 0.38, 0.35));
      continue;
    }

    /* select: show the label of the chosen option */
    if (p.type === "select") {
      if (!raw) continue;
      const opt = (p.options ?? []).find((o) => o.value === raw);
      const text = opt?.label ?? raw;
      const font = pickFont(p, text) === "indic" ? indicFont : latinFont;
      const fontSize = Math.min(p.fontSize, p.h * 0.52);
      drawTextCentered(page, font, text, p.x + 4, p.y, p.w - 8, p.h, fontSize);
      continue;
    }

    if (!raw) continue;

    const font = pickFont(p, raw) === "indic" ? indicFont : latinFont;

    /* date: format as DD/MM/YYYY */
    if (p.type === "date") {
      const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      const text = m ? `${m[3]}/${m[2]}/${m[1]}` : raw;
      const fontSize = Math.min(p.fontSize, p.h * 0.56);
      drawTextCentered(page, font, text, p.x, p.y, p.w, p.h, fontSize);
      continue;
    }

    /* comb: one character per cell */
    if (p.type === "comb") {
      const cells = p.combCells ?? Math.max(1, Math.floor(p.w / 18));
      const cellW = p.w / cells;
      const fontSize = Math.min(p.fontSize, p.h * 0.62);
      for (let i = 0; i < cells; i++) {
        const ch = raw[i] ?? "";
        if (!ch) continue;
        const f = pickFont(p, ch) === "indic" ? indicFont : latinFont;
        const tw = measureText(f, ch, fontSize);
        const x0 = p.x + i * cellW + (cellW - Math.min(tw, cellW * 0.8)) / 2;
        const baseline = p.y + p.h / 2 + fontSize * 0.34;
        page.drawText(ch, {
          x: x0,
          y: topToBottom(page, baseline),
          font: f,
          size: fontSize,
          color: rgb(0.13, 0.16, 0.18),
        });
      }
      continue;
    }

    /* textarea: word wrap */
    if (p.type === "textarea") {
      let size = Math.min(p.fontSize, p.h * 0.42);
      const maxLines = Math.max(1, Math.floor(p.h / (size * 1.38)));
      for (let i = 0; i < 8; i++) {
        const words = raw.split(/\s+/).filter(Boolean);
        let lines = 1, cur = "";
        for (const w2 of words) {
          const cand = cur ? `${cur} ${w2}` : w2;
          if (measureText(font, cand, size) <= p.w * 0.94 || !cur) cur = cand;
          else { lines++; cur = w2; }
        }
        if (lines <= maxLines) break;
        size = Math.max(5, size * 0.88);
      }
      drawMultilineLeft(page, font, raw, p.x, p.y, p.w, p.h, size);
      continue;
    }

    /* text (default) */
    const text = p.uppercase ? raw.toUpperCase() : raw;
    const fontSize = Math.min(p.fontSize, p.h * 0.56);
    drawTextCentered(page, font, text, p.x, p.y, p.w, p.h, fontSize);
  }

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}

/* Template download helper */
export async function loadTemplate(code: string): Promise<Buffer | null> {
  try {
    const { TEMPLATES_DIR } = await import("./config");
    const pathFmt = await import("node:path");
    const name = `${code.replace(/[^a-zA-Z0-9._-]/g, "")}.pdf`;
    const filePath = pathFmt.join(TEMPLATES_DIR, name);
    return fs.readFileSync(filePath);
  } catch {
    return null;
  }
}
