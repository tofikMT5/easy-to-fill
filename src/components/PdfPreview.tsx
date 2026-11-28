"use client";

import { useEffect, useRef, useState } from "react";
import type { Placement } from "@/lib/types";
import { displayForPlacement, isIndic, formatDisplayDate } from "@/lib/render";

const BASE = 595.28; // PDF page width (pt) — preview scales from this

export default function PdfPreview({
  src,
  placements,
  values,
  page = 1,
  width = 460,
  highlightKey,
}: {
  src: string;
  placements: Placement[];
  values: Record<string, string>;
  page?: number;
  width?: number;
  highlightKey?: string | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(width / BASE);
  const [err, setErr] = useState<string | null>(null);
  const [height, setHeight] = useState(841.89);

  useEffect(() => {
    let cancelled = false;
    let docRef: any = null;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        (pdfjs as any).GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const res = await fetch(src, { credentials: "include" });
        if (!res.ok) throw new Error(`template ${res.status}`);
        const buf = await res.arrayBuffer();
        const doc = await (pdfjs as any).getDocument({ data: buf }).promise;
        if (cancelled) {
          doc.destroy();
          return;
        }
        docRef = doc;
        const pageNum = Math.min(page, doc.numPages);
        const pdfPage = await doc.getPage(pageNum);
        const vp1 = pdfPage.getViewport({ scale: 1 });
        const s = width / vp1.width;
        const vp = pdfPage.getViewport({ scale: s });
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.floor(vp.width * dpr);
        canvas.height = Math.floor(vp.height * dpr);
        canvas.style.width = `${vp.width}px`;
        canvas.style.height = `${vp.height}px`;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.scale(dpr, dpr);
        await pdfPage.render({ canvasContext: ctx, viewport: vp } as any).promise;
        if (!cancelled) {
          setScale(s);
          setHeight(vp.height / s); // back to pt
        }
      } catch (e: any) {
        if (!cancelled) setErr(e?.message ?? "Preview failed to load");
      }
    })();
    return () => {
      cancelled = true;
      if (docRef) docRef.destroy();
    };
  }, [src, page, width]);

  const pagePlacements = placements.filter((p) => p.page === page);

  return (
    <div className="relative" style={{ width }}>
      {err ? (
        <div className="grid h-[500px] place-items-center rounded-lg border border-dashed border-[color:var(--color-line)] bg-white p-6 text-center text-sm text-[color:var(--color-ink-mute)]">
          <div>
            <p className="font-semibold text-[color:var(--color-error)]">Preview unavailable</p>
            <p className="mt-1">{err}</p>
          </div>
        </div>
      ) : (
        <>
          <canvas ref={canvasRef} className="rounded-lg shadow-md ring-1 ring-black/10" style={{ display: "block" }} />
          {/* overlay */}
          <div className="pointer-events-none absolute inset-0">
            {pagePlacements.map((p, i) => {
              const disp = displayForPlacement(p, values);
              if (p.type === "checkbox" || p.type === "tick") {
                const sq = Math.min(p.h, 11 * (scale / (width / BASE)) * 1);
                return (
                  <div
                    key={`${p.key}-${i}`}
                    className={`absolute grid place-items-center ${disp.visible ? "text-[#15803d]" : ""}`}
                    style={{ left: p.x * scale, top: p.y * scale, width: p.w * scale, height: p.h * scale, fontSize: Math.max(9, 11 * (width / BASE)) }}
                  >
                    {disp.visible ? "✓" : ""}
                  </div>
                );
              }
              if (p.type === "comb" && disp.text) {
                const cells = p.combCells ?? Math.max(1, Math.floor(p.w / 18));
                const cellW = p.w / cells;
                const fs = Math.min(p.fontSize, p.h * 0.62);
                return (
                  <div key={`${p.key}-${i}`} className="absolute" style={{ left: p.x * scale, top: p.y * scale, width: p.w * scale, height: p.h * scale }}>
                    {Array.from({ length: cells }).map((_, ci) => {
                      const ch = disp.text![ci] ?? "";
                      if (!ch) return null;
                      return (
                        <span
                          key={ci}
                          className={`absolute leading-none text-[#222] ${isIndic(ch) ? "hindi" : ""}`}
                          style={{
                            left: ci * cellW * scale + (cellW * scale * 0.1),
                            top: p.h * scale * 0.2,
                            fontSize: fs * (width / BASE),
                            width: cellW * scale * 0.8,
                            textAlign: "center",
                          }}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </div>
                );
              }
              if (!disp.visible || !disp.text) return null;
              const fs = Math.min(p.fontSize, p.h * 0.56) * (width / BASE);
              const isHi = isIndic(disp.text);
              const labelColor = p.type === "static" ? "#5a665e" : "#1d2a22";
              return (
                <div
                  key={`${p.key}-${i}`}
                  className="absolute overflow-hidden whitespace-nowrap rounded-[2px]"
                  style={{
                    left: p.x * scale,
                    top: p.y * scale,
                    width: p.w * scale,
                    height: p.h * scale,
                    color: labelColor,
                    outline: highlightKey === p.key ? "2px solid rgba(232,118,14,0.9)" : "none",
                    outlineOffset: "-1px",
                  }}
                >
                  <div
                    className={isHi ? "hindi" : ""}
                    style={{
                      fontSize: fs,
                      lineHeight: 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                      textAlign: "center",
                    }}
                  >
                    {disp.text}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
