"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import type { Placement } from "@/lib/types";
import { isIndic, formatDisplayDate } from "@/lib/render";
import { transliterate } from "@/lib/transliterate";

const BASE = 595.28; // Standard A4 page width (pt)

export interface PdfPreviewProps {
  src: string;
  placements: Placement[];
  values: Record<string, string>;
  page?: number;
  width?: number;
  highlightKey?: string | null;
  interactive?: boolean;
  onChange?: (key: string, value: string) => void;
  errors?: Record<string, string>;
  onFocusField?: (p: Placement) => void;
  onFocusPlacement?: (p: Placement | null) => void;
  renderAllPages?: boolean;
  onPageCountChange?: (count: number) => void;
  onAllPagesRendered?: () => void;
  typingLang?: "hi" | "en";
}

export default function PdfPreview({
  src,
  placements,
  values,
  page = 1,
  width = 720,
  highlightKey,
  interactive = false,
  onChange,
  errors = {},
  onFocusField,
  onFocusPlacement,
  renderAllPages = true,
  onPageCountChange,
  onAllPagesRendered,
  typingLang = "hi",
}: PdfPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const renderedSetRef = useRef<Set<number>>(new Set());
  const allRenderedFiredRef = useRef(false);
  const onAllRenderedRef = useRef(onAllPagesRendered);
  const onPageCountRef = useRef(onPageCountChange);
  onAllRenderedRef.current = onAllPagesRendered;
  onPageCountRef.current = onPageCountChange;

  const [scale, setScale] = useState(width / BASE);
  const [numPages, setNumPages] = useState(1);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load PDF Document
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr(null);
    setPdfDoc(null);
    renderedSetRef.current = new Set();
    allRenderedFiredRef.current = false;

    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        (pdfjs as any).GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const res = await fetch(src, { credentials: "include" });
        if (!res.ok) throw new Error(`Template load error (${res.status})`);
        const buf = await res.arrayBuffer();
        const doc = await (pdfjs as any).getDocument({ data: buf }).promise;
        if (cancelled) {
          doc.destroy();
          return;
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        onPageCountRef.current?.(doc.numPages);
        setLoading(false);
      } catch (e: any) {
        if (!cancelled) {
          setErr(e?.message ?? "Failed to load document template");
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [src]);

  // Update scale when width changes
  useEffect(() => {
    setScale(width / BASE);
  }, [width]);

  const activePages = useMemo(() => {
    if (!renderAllPages) {
      return [Math.min(Math.max(1, page), numPages)];
    }
    return Array.from({ length: numPages }, (_, i) => i + 1);
  }, [renderAllPages, page, numPages]);

  // Sort placements for logical tab navigation across rows and columns
  const sortedPlacements = useMemo(() => {
    return [...placements].sort((a, b) => {
      if (a.page !== b.page) return a.page - b.page;
      const dy = a.y - b.y;
      if (Math.abs(dy) > 12) return dy;
      return a.x - b.x;
    });
  }, [placements]);

  if (err) {
    return (
      <div className="grid h-[400px] w-full max-w-[720px] mx-auto place-items-center rounded-xl border-2 border-dashed border-red-300 bg-red-50/50 p-6 text-center text-sm">
        <div>
          <p className="font-bold text-red-700">Document template could not be loaded</p>
          <p className="mt-1 text-red-600">{err}</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="document-container flex flex-col items-center gap-6 w-full">
      {loading && (
        <div className="flex items-center justify-center p-12 text-sm text-[color:var(--color-ink-mute)]">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-amber-500 border-t-transparent mr-2" />
          Loading document layout…
        </div>
      )}

      {pdfDoc &&
        activePages.map((pgNum) => (
          <SinglePage
            key={pgNum}
            pdfDoc={pdfDoc}
            pageNum={pgNum}
            width={width}
            scale={scale}
            placements={sortedPlacements.filter((p) => (p.page || 1) === pgNum)}
            values={values}
            highlightKey={highlightKey}
            interactive={interactive}
            onChange={onChange}
            errors={errors}
            onFocusField={onFocusField || onFocusPlacement}
            typingLang={typingLang}
            onRendered={() => {
              renderedSetRef.current.add(pgNum);
              if (!allRenderedFiredRef.current && renderedSetRef.current.size >= activePages.length) {
                allRenderedFiredRef.current = true;
                onAllRenderedRef.current?.();
              }
            }}
          />
        ))}

      {/* Universal Bulletproof Print Engine Styles injected directly into DOM */}
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />
    </div>
  );
}

const PRINT_CSS = `
@media print {
  @page {
    size: auto;
    margin: 0mm !important;
  }
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    background-image: none !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  /* Neutralize all margins, paddings and gaps from layout wrappers */
  html body,
  html body div,
  html body main {
    margin: 0 !important;
    padding: 0 !important;
    gap: 0 !important;
    border: none !important;
    box-shadow: none !important;
    background-image: none !important;
  }
  .no-print, aside, header, nav, footer, .badge, .toast, [role="status"], [role="alert"], button:not(.print-field-box) {
    display: none !important;
  }
  .print-only-root {
    position: static !important;
    left: auto !important;
    top: auto !important;
    opacity: 1 !important;
    pointer-events: auto !important;
    display: block !important;
    width: 100% !important;
    height: auto !important;
    overflow: visible !important;
  }
  .document-container {
    display: block !important;
    width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
    background: transparent !important;
  }
  .print-page-sheet {
    position: relative !important;
    display: block !important;
    width: 100vw !important;
    max-width: 100vw !important;
    height: 100vh !important;
    max-height: 100vh !important;
    min-height: 0 !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
    background: #ffffff !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    page-break-after: avoid !important;
    break-after: avoid !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }
  .print-page-sheet + .print-page-sheet {
    page-break-before: always !important;
    break-before: page !important;
  }
  .print-page-sheet canvas,
  .print-canvas {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 100% !important;
    max-width: 100% !important;
    max-height: 100% !important;
    display: block !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    object-fit: fill !important;
    z-index: 1 !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  .print-page-sheet .form-overlay {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 100% !important;
    max-width: 100% !important;
    max-height: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
    z-index: 2 !important;
    pointer-events: none !important;
  }
  .print-field {
    position: absolute !important;
    left: var(--print-left) !important;
    top: var(--print-top) !important;
    width: var(--print-width) !important;
    height: var(--print-height) !important;
    font-size: var(--print-fs) !important;
    line-height: var(--print-height) !important;
    border: none !important;
    border-bottom: none !important;
    background: transparent !important;
    outline: none !important;
    box-shadow: none !important;
    color: #000000 !important;
    padding: 0 1px !important;
    margin: 0 !important;
    font-weight: 600 !important;
    box-sizing: border-box !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  select.print-field {
    -webkit-appearance: none !important;
    -moz-appearance: none !important;
    appearance: none !important;
    background: transparent !important;
    border: none !important;
  }
  button.print-field,
  .print-field-box {
    border: none !important;
    background: transparent !important;
    box-shadow: none !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 0 !important;
    margin: 0 !important;
  }
  .print-field-box .print-check-mark,
  .print-field-box span {
    border: none !important;
    background: transparent !important;
    box-shadow: none !important;
    color: #000000 !important;
    font-size: var(--print-fs) !important;
    font-weight: 900 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 100% !important;
    height: 100% !important;
  }
  .interactive-input::placeholder,
  .print-field::placeholder {
    color: transparent !important;
    opacity: 0 !important;
    display: none !important;
  }
}
`;

function SinglePage({
  pdfDoc,
  pageNum,
  width,
  scale,
  placements,
  values,
  highlightKey,
  interactive,
  onChange,
  errors,
  onFocusField,
  typingLang = "hi",
  onRendered,
}: {
  pdfDoc: any;
  pageNum: number;
  width: number;
  scale: number;
  placements: Placement[];
  values: Record<string, string>;
  highlightKey?: string | null;
  interactive?: boolean;
  onChange?: (key: string, value: string) => void;
  errors?: Record<string, string>;
  onFocusField?: (p: Placement) => void;
  typingLang?: "hi" | "en";
  onRendered?: () => void;
}) {
  const onRenderedRef = useRef(onRendered);
  onRenderedRef.current = onRendered;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);
  const [rendered, setRendered] = useState(false);
  const [pageHeight, setPageHeight] = useState((width / 612) * 792);
  const [pageScale, setPageScale] = useState(scale || width / 612);
  const [pagePtSize, setPagePtSize] = useState({ width: 595.28, height: 841.89 });

  // Floating Transliteration Suggestion Box
  const [suggestionBox, setSuggestionBox] = useState<{
    key: string;
    word: string;
    suggestions: string[];
    selectedIndex: number;
    x: number;
    y: number;
  } | null>(null);

  const applySuggestion = (fieldKey: string, currentVal: string, word: string, replacement: string) => {
    const lastIndex = currentVal.lastIndexOf(word);
    if (lastIndex !== -1) {
      const newVal = currentVal.slice(0, lastIndex) + replacement + " ";
      onChange?.(fieldKey, newVal);
    } else {
      onChange?.(fieldKey, currentVal + " " + replacement);
    }
    setSuggestionBox(null);
  };

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const page = await pdfDoc.getPage(pageNum);
        const vp1 = page.getViewport({ scale: 1 });
        const s = width / vp1.width;
        const vp = page.getViewport({ scale: s });

        if (!cancelled) {
          setPageHeight(vp.height);
          setPageScale(s);
          setPagePtSize({ width: vp1.width, height: vp1.height });
        }

        const canvas = canvasRef.current;
        if (!canvas) return;

        // Cancel previous render operation on this canvas if any
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {}
          renderTaskRef.current = null;
        }

        const dpr = Math.min(2.5, Math.max(2, window.devicePixelRatio || 1));
        canvas.width = Math.floor(vp.width * dpr);
        canvas.height = Math.floor(vp.height * dpr);
        canvas.style.width = `${vp.width}px`;
        canvas.style.height = `${vp.height}px`;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.scale(dpr, dpr);

        const task = page.render({ canvasContext: ctx, viewport: vp } as any);
        renderTaskRef.current = task;
        await task.promise;
        renderTaskRef.current = null;
        if (!cancelled) {
          setRendered(true);
          onRenderedRef.current?.();
        }
      } catch (e: any) {
        if (e?.name === "RenderingCancelledException") {
          return;
        }
        console.error(`Page ${pageNum} render error:`, e);
      }
    })();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {}
        renderTaskRef.current = null;
      }
    };
  }, [pdfDoc, pageNum, width]);

  return (
    <div
      className="print-page-sheet relative bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden"
      style={{ width: `${width}px`, minHeight: `${pageHeight}px` }}
    >
      {/* Background PDF Canvas */}
      <canvas ref={canvasRef} className="print-canvas block w-full h-auto" />

      {/* Interactive On-Document Form Overlay - Always active and clickable */}
      <div className="form-overlay absolute inset-0 z-10 pointer-events-auto">
        {placements.map((p, i) => {
          const val = values[p.key] ?? "";
          const isCheckbox = p.type === "checkbox" || p.type === "tick";
          const boxY = p.y;
          const boxH = p.h;
          const hasError = !!errors?.[p.key];
          const isHighlighted = highlightKey === p.key;

          const docW = pagePtSize.width || BASE;
          const docH = pagePtSize.height || (BASE * 1.414);
          const lp = (p.x / docW) * 100;
          const tp = (p.y / docH) * 100;
          const wp = (p.w / docW) * 100;
          const hp = (p.h / docH) * 100;
          const fontPt = p.fontSize || 11.5;

          const printCustomVars: React.CSSProperties = {
            ["--print-left" as any]: `${lp}%`,
            ["--print-top" as any]: `${tp}%`,
            ["--print-width" as any]: `${wp}%`,
            ["--print-height" as any]: `${hp}%`,
            ["--print-fs" as any]: `${fontPt}pt`,
          };

          const baseStyle: React.CSSProperties = {
            position: "absolute",
            left: `${p.x * pageScale}px`,
            top: `${boxY * pageScale}px`,
            width: `${p.w * pageScale}px`,
            height: `${boxH * pageScale}px`,
            ...printCustomVars,
          };

          // Checkbox / Tick placement
          if (isCheckbox) {
            const sq = Math.min(p.h, 18);
            const checked = p.type === "checkbox" ? val === "true" : p.condition ? (values[p.condition.key] ?? "") === p.condition.equals : false;

            if (!interactive) {
              return (
                <div
                  key={`${p.key}-${i}`}
                  style={baseStyle}
                  className="print-field print-field-box flex items-center justify-center text-emerald-800 font-bold"
                >
                  <span
                    style={{ width: `${sq * pageScale}px`, height: `${sq * pageScale}px` }}
                    className="print-check-mark grid place-items-center text-xs font-bold"
                  >
                    {checked ? "✓" : ""}
                  </span>
                </div>
              );
            }

            return (
              <button
                key={`${p.key}-${i}`}
                type="button"
                tabIndex={i + 1}
                onClick={() => onChange?.(p.key, checked ? "false" : "true")}
                onFocus={() => onFocusField?.(p)}
                style={baseStyle}
                className={`interactive-input print-field print-field-box group flex items-center justify-center rounded-sm px-0.5 transition cursor-pointer select-none ${
                  checked
                    ? "bg-emerald-100/50 text-emerald-900 border border-emerald-500/70"
                    : "hover:bg-amber-100/60 text-slate-700 border border-dashed border-amber-500/60 hover:border-amber-700 bg-amber-50/40"
                } ${hasError ? "ring-2 ring-red-500" : ""} focus:ring-2 focus:ring-amber-500 focus:outline-none`}
                title={`${p.labelHi || p.label} - टिक करने के लिए क्लिक करें`}
              >
                <span
                  style={{ width: `${sq * pageScale}px`, height: `${sq * pageScale}px` }}
                  className={`print-check-mark grid place-items-center rounded-xs border-2 text-xs font-bold shrink-0 transition ${
                    checked
                      ? "border-emerald-700 bg-emerald-600 text-white"
                      : "border-amber-600/70 bg-white hover:border-amber-800"
                  }`}
                >
                  {checked ? "✓" : ""}
                </span>
              </button>
            );
          }

          // Static read-only placement
          if (p.type === "static") {
            const fs = Math.min(p.fontSize, boxH * 0.58) * (width / BASE);
            return (
              <div
                key={`${p.key}-${i}`}
                style={baseStyle}
                className="print-field flex items-center justify-center text-gray-600 font-medium whitespace-nowrap overflow-hidden select-none pointer-events-none"
              >
                <span style={{ fontSize: `${fs}px` }}>{p.value}</span>
              </div>
            );
          }

          // Non-interactive view mode (Read-only display)
          if (!interactive) {
            const fs = Math.min(p.fontSize, boxH * 0.58) * (width / BASE);
            return (
              <div
                key={`${p.key}-${i}`}
                style={baseStyle}
                className="print-field flex items-center text-black font-medium whitespace-nowrap overflow-hidden"
              >
                <span className={isIndic(val) ? "hindi" : ""} style={{ fontSize: `${fs}px` }}>
                  {p.type === "date" ? formatDisplayDate(val) : val}
                </span>
              </div>
            );
          }

            // Interactive Dropdown Select
            if (p.type === "select") {
              const fs = Math.min(p.fontSize, boxH * 0.52) * (width / BASE);
              return (
                <select
                  key={`${p.key}-${i}`}
                  tabIndex={i + 1}
                  value={val}
                  onChange={(e) => onChange?.(p.key, e.target.value)}
                  onFocus={() => onFocusField?.(p)}
                  style={{ ...baseStyle, fontSize: `${fs}px` }}
                  className={`interactive-input print-field w-full h-full bg-white/70 hover:bg-white focus:bg-white border rounded px-1 text-black font-medium transition cursor-pointer outline-none ${
                    hasError ? "border-red-500 ring-2 ring-red-400 bg-red-50/60" : "border-transparent hover:border-amber-400"
                  } focus:ring-2 focus:ring-amber-500 focus:border-amber-600`}
                  title={p.labelHi || p.label}
                >
                  <option value="">— {p.labelHi || p.label} —</option>
                  {(p.options ?? []).map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label ?? o.value}
                    </option>
                  ))}
                </select>
              );
            }

            // Interactive Textarea
            if (p.type === "textarea") {
              const fs = Math.min(p.fontSize, 12) * (width / BASE);
              return (
                <textarea
                  key={`${p.key}-${i}`}
                  tabIndex={i + 1}
                  value={val}
                  onChange={(e) => onChange?.(p.key, e.target.value)}
                  onFocus={() => onFocusField?.(p)}
                  placeholder={p.labelHi || p.label}
                  style={{ ...baseStyle, fontSize: `${fs}px` }}
                  className={`interactive-input print-field w-full h-full p-1.5 resize-none bg-white/70 hover:bg-white focus:bg-white border rounded text-black font-medium leading-relaxed transition outline-none ${
                    hasError ? "border-red-500 ring-2 ring-red-400 bg-red-50/60" : "border-transparent hover:border-amber-400"
                  } focus:ring-2 focus:ring-amber-500 focus:border-amber-600 ${isIndic(val) ? "hindi" : ""}`}
                />
              );
            }

            // Interactive Comb Field (e.g. Aadhaar 12-digit, Phone 10-digit)
            if (p.type === "comb") {
              const cells = p.combCells ?? Math.max(1, Math.floor(p.w / 18));
              const fs = Math.min(p.fontSize, boxH * 0.62) * (width / BASE);
              return (
                <input
                  key={`${p.key}-${i}`}
                  type="text"
                  tabIndex={i + 1}
                  maxLength={cells}
                  value={val}
                  onChange={(e) => {
                    const clean = p.combFormat === "alnum" ? e.target.value.replace(/[^0-9a-zA-Z]/g, "") : e.target.value.replace(/\D/g, "");
                    onChange?.(p.key, clean.slice(0, cells));
                  }}
                  onFocus={() => onFocusField?.(p)}
                  placeholder={"•".repeat(cells)}
                  style={{
                    ...baseStyle,
                    fontSize: `${fs}px`,
                    letterSpacing: `${(p.w / cells) * scale * 0.45}px`,
                  }}
                  className={`interactive-input print-field w-full h-full text-center font-mono font-bold bg-white/70 hover:bg-white focus:bg-white border rounded transition outline-none ${
                    hasError ? "border-red-500 ring-2 ring-red-400 bg-red-50/60" : "border-transparent hover:border-amber-400"
                  } focus:ring-2 focus:ring-amber-500 focus:border-amber-600`}
                  title={p.labelHi || p.label}
                />
              );
            }

            // Interactive Text / Date Field
            const fs = Math.min(p.fontSize || 11.5, boxH * 0.72) * pageScale;
            const isNumeric =
              p.language === "en" ||
              /(^|_)(mobile|phone|inc|income|aadhaar|pin|pincode|roll|no|num|year|age|date|dob)($|_)/i.test(p.key);
            const canTransliterate = typingLang === "hi" && !isNumeric;

            const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
              const v = e.target.value;

              if (canTransliterate) {
                // If user pressed Space at the end
                if (v.endsWith(" ")) {
                  if (suggestionBox && suggestionBox.key === p.key && suggestionBox.suggestions.length > 0) {
                    const chosen = suggestionBox.suggestions[suggestionBox.selectedIndex] || suggestionBox.suggestions[0];
                    const trimmed = v.trimEnd();
                    const lastWord = trimmed.match(/([a-zA-Z]+)$/);
                    if (lastWord) {
                      const replaced = trimmed.slice(0, lastWord.index) + chosen + " ";
                      onChange?.(p.key, replaced);
                      setSuggestionBox(null);
                      return;
                    }
                  }
                  onChange?.(p.key, transliterate(v));
                  setSuggestionBox(null);
                  return;
                }

                // If currently typing English letters, show suggestion dropdown
                const match = v.match(/([a-zA-Z]+)$/);
                if (match) {
                  const currentWord = match[1];
                  onChange?.(p.key, v);
                  try {
                    const res = await fetch(`/api/transliterate?text=${encodeURIComponent(currentWord)}`);
                    if (res.ok) {
                      const data = await res.json();
                      if (data.suggestions && data.suggestions.length > 0) {
                        setSuggestionBox({
                          key: p.key,
                          word: currentWord,
                          suggestions: data.suggestions,
                          selectedIndex: 0,
                          x: p.x * pageScale,
                          y: (p.y + p.h) * pageScale + 2,
                        });
                        return;
                      }
                    }
                  } catch {}
                } else {
                  setSuggestionBox(null);
                }
              }

              onChange?.(p.key, v);
            };

            const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
              if (suggestionBox && suggestionBox.key === p.key && suggestionBox.suggestions.length > 0) {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setSuggestionBox((prev) =>
                    prev ? { ...prev, selectedIndex: (prev.selectedIndex + 1) % prev.suggestions.length } : null
                  );
                  return;
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setSuggestionBox((prev) =>
                    prev
                      ? {
                          ...prev,
                          selectedIndex:
                            (prev.selectedIndex - 1 + prev.suggestions.length) % prev.suggestions.length,
                        }
                      : null
                  );
                  return;
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  const chosen =
                    suggestionBox.suggestions[suggestionBox.selectedIndex] || suggestionBox.suggestions[0];
                  applySuggestion(p.key, val, suggestionBox.word, chosen);
                  return;
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  setSuggestionBox(null);
                  return;
                }
                if (["1", "2", "3", "4", "5"].includes(e.key) && !e.ctrlKey && !e.altKey) {
                  const idx = parseInt(e.key, 10) - 1;
                  if (suggestionBox.suggestions[idx]) {
                    e.preventDefault();
                    applySuggestion(p.key, val, suggestionBox.word, suggestionBox.suggestions[idx]);
                    return;
                  }
                }
              }
            };

            const handleInputBlur = () => {
              // Delay closing slightly so onMouseDown on suggestion button triggers first
              setTimeout(() => {
                if (canTransliterate && val) {
                  const t = transliterate(val);
                  if (t !== val) onChange?.(p.key, t);
                }
                setSuggestionBox((prev) => (prev?.key === p.key ? null : prev));
              }, 180);
            };

            return (
              <input
                key={`${p.key}-${i}`}
                type="text"
                tabIndex={i + 1}
                value={val}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onBlur={handleInputBlur}
                onFocus={() => onFocusField?.(p)}
                placeholder=""
                style={{ ...baseStyle, fontSize: `${fs}px`, lineHeight: 1.1, zIndex: isHighlighted ? 30 : 12 }}
                className={`interactive-input print-field pointer-events-auto px-1 py-0 font-medium transition outline-none text-slate-900 rounded-xs ${
                  p.align === "center" ? "text-center" : "text-left"
                } ${isIndic(val) ? "hindi" : ""} ${
                  hasError
                    ? "border-b-2 border-red-500 bg-red-100/50"
                    : isHighlighted
                    ? "border-b-2 border-amber-600 bg-amber-100/70 shadow-xs"
                    : "border-b-2 border-dashed border-amber-500/70 hover:border-amber-700 bg-amber-100/35 hover:bg-amber-100/70"
                } focus:border-b-2 focus:border-solid focus:border-amber-700 focus:bg-white focus:shadow-xs`}
                title={`${p.labelHi} (${p.label}) - सीधे यहाँ क्लिक करके लिखें`}
              />
            );
          })}

          {/* Floating Hindi Transliteration Suggestion Dropdown */}
          {suggestionBox && (
            <div
              className="no-print absolute z-50 bg-white border border-amber-400 rounded-lg shadow-2xl overflow-hidden text-xs py-0.5 animate-in fade-in zoom-in-95 duration-100"
              style={{
                left: `${suggestionBox.x}px`,
                top: `${suggestionBox.y}px`,
                minWidth: "160px",
                maxWidth: "260px",
              }}
            >
              <div className="px-2 py-1 text-[10px] font-bold text-amber-900 bg-amber-100/80 border-b border-amber-200 flex items-center justify-between select-none">
                <span>🇮🇳 शब्द सुझाव (1-5 दबाएं या चुनें)</span>
                <span className="text-gray-400 text-[9px]">Esc</span>
              </div>
              <div className="max-h-48 overflow-y-auto divide-y divide-gray-100">
                {suggestionBox.suggestions.map((sug, idx) => (
                  <button
                    key={`${sug}-${idx}`}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      applySuggestion(suggestionBox.key, values[suggestionBox.key] || "", suggestionBox.word, sug);
                    }}
                    className={`w-full text-left px-3 py-1.5 flex items-center justify-between transition cursor-pointer select-none ${
                      idx === suggestionBox.selectedIndex
                        ? "bg-amber-600 text-white font-bold"
                        : "text-slate-800 hover:bg-amber-100"
                    }`}
                  >
                    <span className="hindi text-sm">{sug}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono ml-2 ${
                        idx === suggestionBox.selectedIndex ? "bg-amber-700 text-white" : "text-gray-400 bg-gray-100"
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
