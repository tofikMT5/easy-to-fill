"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FileSpreadsheet,
  Search,
  Pencil,
  Save,
  Upload,
  Printer,
  Download,
  Plus,
  Copy,
  Trash2,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowLeft,
} from "lucide-react";
import { api } from "@/lib/api";
import type { FieldMap, Placement, UIType } from "@/lib/types";
import { Spinner, Badge, Button, Modal, Field, Toast } from "@/components/ui";

interface AdminForm {
  code: string;
  title: string;
  titleHi: string;
  category: string;
  categoryHi: string;
  published: boolean;
  pageCount: number;
  templateExists: boolean;
  fieldCount: number;
  submissions: number;
  updatedAt: Date;
}

interface Category {
  slug: string;
  hi: string;
  en: string;
  sort: number;
}

/* ---------------- sample values for preview ---------------- */
function sample(p: Placement): string {
  const hi = p.language !== "en";
  if (p.type === "date") return "12/05/1998";
  if (p.type === "comb") {
    const n = p.combCells ?? 10;
    return (p.combFormat === "alnum" ? "ABCDEFGHIJ01" : "987654321045").slice(0, n);
  }
  if (p.type === "select") return p.options?.[0]?.label ?? p.options?.[0]?.value ?? "";
  if (p.type === "static") return p.value ?? "";
  const key = p.key.toLowerCase();
  if (/father|pit/.test(key)) return hi ? "मोहनलाल शर्मा" : "Mohan Lal Sharma";
  if (/mother|mata/.test(key)) return hi ? "नेक कुमारी" : "Nek Kumari";
  if (/name|naam/.test(key)) return hi ? "रामकुमार शर्मा" : "Ram Kumar Sharma";
  if (/mobile|phone/.test(key)) return "9876543210";
  if (/address|pata/.test(key)) return hi ? "रामगढ़, अजमेर, राजस्थान" : "Ramgarh, Ajmer";
  if (/amount|raashi/.test(key)) return "5000";
  return hi ? "नमूना पाठ" : "Sample value";
}

const TYPES: Placement["type"][] = ["text", "textarea", "comb", "date", "checkbox", "select", "static", "tick"];

export default function AdminForms() {
  const [forms, setForms] = useState<AdminForm[] | null>(null);
  const [cats, setCats] = useState<Category[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [editing, setEditing] = useState<AdminForm | null>(null);
  const [map, setMap] = useState<FieldMap | null>(null);
  const [selKey, setSelKey] = useState<string | null>(null);
  const [showSample, setShowSample] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mapErrs, setMapErrs] = useState<string[]>([]);

  const load = useCallback(() => {
    api<{ categories: Category[]; forms: AdminForm[] }>("/api/admin/forms")
      .then((d) => {
        setCats(d.categories);
        setForms(d.forms);
      })
      .catch((e) => setErr(e.message));
  }, []);
  useEffect(load, [load]);

  const filtered = useMemo(() => {
    if (!forms) return [];
    const needle = q.trim().toLowerCase();
    return forms.filter((f) => {
      if (cat !== "all" && f.category !== cat) return false;
      if (!needle) return true;
      return f.title.toLowerCase().includes(needle) || f.titleHi.includes(needle) || f.code.includes(needle);
    });
  }, [forms, q, cat]);

  async function openEditor(f: AdminForm) {
    setEditing(f);
    setMapErrs([]);
    try {
      const d = await api<any>(`/api/admin/forms/${f.code}`);
      const fm = d.fieldMap as FieldMap | null;
      setMap(fm ? { version: 1, placements: fm.placements ?? [] } : { version: 1, placements: [] });
      setSelKey(null);
      setShowSample(false);
    } catch (e: any) {
      setToast(e.message);
    }
  }

  async function saveMap(publish?: boolean) {
    if (!editing || !map) return;
    setSaving(true);
    setMapErrs([]);
    try {
      await api(`/api/admin/forms/${editing.code}`, { method: "PATCH", body: { fieldMap: map, published: publish } });
      setToast(publish ? "Map saved & published — operators see it now" : "Map saved");
      load();
      if (publish) {
        setEditing(null);
        setMap(null);
      }
    } catch (e: any) {
      setMapErrs(e.errors ?? [e.message]);
    } finally {
      setSaving(false);
    }
  }

  async function testPrint() {
    if (!editing || !map) return;
    setToast("Generating test print…");
    try {
      const res = await fetch(`/api/admin/forms/${editing.code}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
        credentials: "include",
        body: JSON.stringify({ op: "test-print", fieldMap: map }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setToast(j.error ?? "Test print failed");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setToast("Test print generated");
    } catch (e: any) {
      setToast(e.message);
    }
  }

  function exportJson() {
    if (!editing || !map) return;
    const blob = new Blob([JSON.stringify(map, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${editing.code}.fieldmap.json`;
    a.click();
  }

  function importJson(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.placements)) throw new Error("placements[] required");
        setMap({ version: 1, placements: parsed.placements });
        setToast("Field map imported — review & save");
      } catch (e: any) {
        setToast("Import failed: " + e.message);
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Form library & mapper</h1>
        <p className="mt-1 text-sm text-[color:var(--color-ink-mute)]">
          Every form has its original template. Map fields on it, publish, and operators can fill + print it.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--color-ink-mute)]" />
          <input className="input pl-9" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {cats.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.hi} · {c.en}
            </option>
          ))}
        </select>
        <div className="ml-auto flex gap-2">
          <label className="btn btn-soft cursor-pointer">
            <Download size={14} /> Import JSON
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importJson(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>

      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>}
      {!forms ? (
        <Spinner label="Loading forms…" />
      ) : (
        <div className="card overflow-hidden">
          <table className="tbl">
            <thead>
              <tr>
                <th>Code</th>
                <th>Form</th>
                <th>Category</th>
                <th>Fields</th>
                <th>Status</th>
                <th>Fills</th>
                <th className="text-right">Editor</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((f) => (
                <tr key={f.code}>
                  <td>
                    <span className="badge badge-saffron font-mono">{f.code}</span>
                  </td>
                  <td>
                    <p className="hindi font-bold">{f.titleHi}</p>
                    <p className="text-xs text-[color:var(--color-ink-mute)]">{f.title}</p>
                  </td>
                  <td className="hindi text-sm">{f.categoryHi}</td>
                  <td className="text-sm">{f.fieldCount || "—"}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {f.fieldCount > 0 ? <Badge tone="pine">mapped</Badge> : <Badge tone="gray">unmapped</Badge>}
                      {f.published ? <Badge tone="saffron">published</Badge> : <Badge tone="warn">draft</Badge>}
                    </div>
                  </td>
                  <td className="text-sm font-mono">{f.submissions}</td>
                  <td>
                    <div className="flex justify-end">
                      <Button variant="ghost" onClick={() => openEditor(f)}>
                        <Pencil size={13} /> Open
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ---------------- editor ---------------- */}
      <Modal
        open={!!editing}
        onClose={() => {
          setEditing(null);
          setMap(null);
        }}
        wide
        title={editing ? `${editing.code} — ${editing.titleHi} · field mapper` : ""}
      >
        {editing && map && (
          <MapperEditor
            form={editing}
            map={map}
            setMap={setMap}
            selKey={selKey}
            setSelKey={setSelKey}
            showSample={showSample}
            setShowSample={setShowSample}
            saving={saving}
            mapErrs={mapErrs}
            onSave={saveMap}
            onTestPrint={testPrint}
            onExport={exportJson}
            onToast={setToast}
          />
        )}
      </Modal>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}

/* =================== MAPPERS EDITOR =================== */

function MapperEditor(props: {
  form: AdminForm;
  map: FieldMap;
  setMap: (m: FieldMap) => void;
  selKey: string | null;
  setSelKey: (k: string | null) => void;
  showSample: boolean;
  setShowSample: (b: boolean) => void;
  saving: boolean;
  mapErrs: string[];
  onSave: (publish?: boolean) => void;
  onTestPrint: () => void;
  onExport: () => void;
  onToast: (m: string) => void;
}) {
  const { form, map, setMap, selKey, setSelKey, showSample, setShowSample, saving, mapErrs, onSave, onTestPrint, onExport, onToast } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = 520;
  const [scale, setScale] = useState(1);
  const [pageH, setPageH] = useState(841.89);
  const dragRef = useRef<{ key: string; idx: number; startX: number; startY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    let docRef: any = null;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        (pdfjs as any).GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const res = await fetch(`/api/forms/${form.code}/template`, { credentials: "include" });
        if (!res.ok) throw new Error("no template");
        const doc = await (pdfjs as any).getDocument({ data: await res.arrayBuffer() }).promise;
        docRef = doc;
        if (cancelled) return;
        const p = await doc.getPage(1);
        const vp1 = p.getViewport({ scale: 1 });
        const s = width / vp1.width;
        const vp = p.getViewport({ scale: s });
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.floor(vp.width * dpr);
        canvas.height = Math.floor(vp.height * dpr);
        canvas.style.width = `${vp.width}px`;
        canvas.style.height = `${vp.height}px`;
        const ctx = canvas.getContext("2d")!;
        ctx.scale(dpr, dpr);
        await p.render({ canvasContext: ctx, viewport: vp } as any).promise;
        setScale(s);
        setPageH(vp.height / s);
      } catch {
        setScale(1);
      }
    })();
    return () => {
      cancelled = true;
      if (docRef) docRef.destroy();
    };
  }, [form.code]);

  function placements() {
    return map.placements;
  }

  function updateSel(patch: Partial<Placement>) {
    if (!selKey) return;
    setMap({
      ...map,
      placements: map.placements.map((p) => (p.key === selKey ? { ...p, ...patch } : p)),
    });
  }

  function addPlacement(type: Placement["type"]) {
    const n = map.placements.length;
    const key = `field${n + 1}_${Date.now().toString(36).slice(-4)}`;
    const p: Placement = {
      key,
      label: `New field ${n + 1}`,
      labelHi: "नया फ़ील्ड",
      type,
      page: 1,
      x: 40,
      y: 160 + ((n * 60) % 420),
      w: type === "textarea" ? 515 : 250,
      h: type === "textarea" ? 116 : type === "checkbox" || type === "tick" ? 18 : 50,
      fontSize: type === "comb" ? 15 : 13.5,
      language: "hi",
      group: "main",
      required: false,
      uppercase: false,
      combCells: type === "comb" ? 10 : undefined,
      combFormat: "digits",
      condition: type === "tick" ? { key: "gender", equals: "M" } : null,
      value: type === "static" ? "Static value" : undefined,
      align: "center",
    };
    setMap({ ...map, placements: [...map.placements, p] });
    setSelKey(key);
  }

  function duplicateSel() {
    const src = map.placements.find((p) => p.key === selKey);
    if (!src) return;
    const copy: Placement = { ...src, key: `${src.key}_copy`, x: src.x + 12, y: src.y + 12 };
    setMap({ ...map, placements: [...map.placements, copy] });
    setSelKey(copy.key);
  }

  function deleteSel() {
    if (!selKey) return;
    setMap({ ...map, placements: map.placements.filter((p) => p.key !== selKey) });
    setSelKey(null);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!selKey) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const step = e.shiftKey ? 5 : 1;
      const p = map.placements.find((x) => x.key === selKey);
      if (!p) return;
      let dx = 0, dy = 0;
      if (e.key === "ArrowLeft") dx = -step;
      else if (e.key === "ArrowRight") dx = step;
      else if (e.key === "ArrowUp") dy = -step;
      else if (e.key === "ArrowDown") dy = step;
      else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSel();
        return;
      } else if (e.key.toLowerCase() === "d" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        duplicateSel();
        return;
      } else return;
      e.preventDefault();
      setMap({ ...map, placements: map.placements.map((x) => (x.key === selKey ? { ...x, x: Math.max(0, x.x + dx), y: Math.max(0, x.y + dy) } : x)) });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const sel = map.placements.find((p) => p.key === selKey) ?? null;
  const sampleValues = useMemo(() => {
    const v: Record<string, string> = {};
    for (const p of map.placements) {
      if (p.type === "checkbox") v[p.key] = "true";
      else if (p.type !== "static" && p.type !== "tick") v[p.key] = sample(p);
    }
    return v;
  }, [map]);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* canvas */}
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Button variant="soft" onClick={() => addPlacement("text")}>
            <Plus size={14} /> Text field
          </Button>
          <select className="input w-auto py-1.5 text-xs" value="" onChange={(e) => e.target.value && addPlacement(e.target.value as Placement["type"])}>
            <option value="">+ Add type…</option>
            {["textarea", "comb", "date", "select", "checkbox", "tick", "static"].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[color:var(--color-line)] bg-white px-2.5 py-1.5 text-xs font-semibold">
            <input type="checkbox" className="accent-[color:var(--color-pine)]" checked={showSample} onChange={(e) => setShowSample(e.target.checked)} />
            <Sparkles size={12} className="text-[color:var(--color-saffron-deep)]" /> Sample text
          </label>
          <span className="ml-auto text-[11px] text-[color:var(--color-ink-mute)]">
            drag to move · arrows nudge (Shift=5) · Ctrl+D duplicate · Del remove
          </span>
        </div>
        <div className="relative select-none overflow-auto rounded-lg bg-[#e5e0d0] p-3" style={{ maxHeight: 620 }}>
          <div className="relative inline-block">
            <canvas ref={canvasRef} className="rounded shadow" />
            <div className="pointer-events-none absolute inset-0">
              {/* sample values */}
              {showSample &&
                map.placements.map((p, i) => {
                  if (p.page !== 1) return null;
                  if (p.type === "checkbox" || p.type === "tick") {
                    const on = p.type === "checkbox" || sampleValues[p.condition?.key ?? ""] === p.condition?.equals;
                    return (
                      <div key={i} className="absolute grid place-items-center text-[#15803d]" style={{ left: p.x * scale, top: p.y * scale, width: p.w * scale, height: p.h * scale, fontSize: 12 }}>
                        {on ? "✓" : ""}
                      </div>
                    );
                  }
                  const txt = sample(p);
                  if (!txt) return null;
                  const fs = Math.min(p.fontSize, p.h * 0.56) * scale;
                  return (
                    <div key={i} className="absolute flex h-full w-full items-center justify-center overflow-hidden whitespace-nowrap text-[#333]" style={{ left: p.x * scale, top: p.y * scale, width: p.w * scale, height: p.h * scale, fontSize: fs }}>
                      {txt}
                    </div>
                  );
                })}
              {/* placement boxes */}
              {map.placements
                .filter((p) => p.page === 1)
                .map((p, i) => (
                  <div
                    key={`${p.key}-${i}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setSelKey(p.key);
                      dragRef.current = { key: p.key, idx: i, startX: e.clientX, startY: e.clientY, origX: p.x, origY: p.y };
                    }}
                    onPointerMove={(e) => {
                      const d = dragRef.current;
                      if (!d || d.key !== p.key) return;
                      const dx = (e.clientX - d.startX) / scale;
                      const dy = (e.clientY - d.startY) / scale;
                      setMap({
                        ...map,
                        placements: map.placements.map((x, xi) =>
                          xi === d.idx ? { ...x, x: Math.round((d.origX + dx) * 10) / 10, y: Math.round((d.origY + dy) * 10) / 10 } : x,
                        ),
                      });
                    }}
                    onPointerUp={() => (dragRef.current = null)}
                    onPointerLeave={() => (dragRef.current = null)}
                    className={`pointer-events-auto absolute cursor-move rounded-[3px] border-2 ${
                      selKey === p.key ? "border-[color:var(--color-saffron)] bg-[color:var(--color-saffron)]/15" : "border-dashed border-[#7a8a7a]/80 bg-white/5"
                    }`}
                    style={{ left: p.x * scale, top: p.y * scale, width: p.w * scale, height: p.h * scale }}
                    title={`${p.key} · ${p.type}`}
                  >
                    <span className={`absolute -top-4 left-0 whitespace-nowrap rounded px-1 font-mono text-[9px] font-bold ${selKey === p.key ? "bg-[color:var(--color-saffron)] text-white" : "bg-[#556] text-white"}`}>
                      {p.key}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* properties */}
      <div className="space-y-3">
        {mapErrs.length > 0 && (
          <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-[color:var(--color-error)]">
            <p className="mb-1 flex items-center gap-1">
              <XCircle size={13} /> Map issues
            </p>
            <ul className="list-disc space-y-0.5 pl-4">
              {mapErrs.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        {!sel ? (
          <div className="rounded-xl border border-dashed border-[color:var(--color-line)] bg-white p-4 text-sm text-[color:var(--color-ink-mute)]">
            <p className="font-semibold text-[color:var(--color-ink-soft)]">Select a box on the page</p>
            <p className="mt-1">Or add a new field. {map.placements.length} placement{map.placements.length === 1 ? "" : "s"} in this map.</p>
          </div>
        ) : (
          <div className="card space-y-3 p-4" key={sel.key}>
            <div className="flex items-center justify-between">
              <span className="badge badge-pine">{sel.type}</span>
              <div className="flex gap-1">
                <button className="rounded p-1 text-[color:var(--color-ink-mute)] hover:bg-[color:var(--color-cream)]" title="Duplicate (Ctrl+D)" onClick={duplicateSel}>
                  <Copy size={14} />
                </button>
                <button className="rounded p-1 text-[color:var(--color-error)] hover:bg-red-50" title="Delete" onClick={deleteSel}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div>
              <label className="label">Key</label>
              <input className="input font-mono" value={sel.key} onChange={(e) => updateSel({ key: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">Label (EN)</label>
                <input className="input" value={sel.label} onChange={(e) => updateSel({ label: e.target.value })} />
              </div>
              <div>
                <label className="label">Label (हिंदी)</label>
                <input className="input hindi" value={sel.labelHi} onChange={(e) => updateSel({ labelHi: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">Type</label>
                <select className="input" value={sel.type} onChange={(e) => updateSel({ type: e.target.value as Placement["type"] })}>
                  {TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Language</label>
                <select className="input" value={sel.language} onChange={(e) => updateSel({ language: e.target.value as Placement["language"] })}>
                  <option value="hi">Hindi</option>
                  <option value="en">English</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">Font size ({sel.fontSize})</label>
                <input type="range" min={7} max={26} step={0.5} value={sel.fontSize} onChange={(e) => updateSel({ fontSize: Number(e.target.value) })} className="w-full accent-[color:var(--color-saffron)]" />
              </div>
              <div>
                <label className="label">Group</label>
                <input className="input" value={sel.group} onChange={(e) => updateSel({ group: e.target.value })} />
              </div>
            </div>
            {(sel.type === "comb" || sel.type === "textarea") && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Width pt</label>
                  <input type="number" className="input" value={Math.round(sel.w)} onChange={(e) => updateSel({ w: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="label">Height pt</label>
                  <input type="number" className="input" value={Math.round(sel.h)} onChange={(e) => updateSel({ h: Number(e.target.value) })} />
                </div>
              </div>
            )}
            {sel.type === "comb" && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Cells</label>
                  <input type="number" min={1} max={30} className="input" value={sel.combCells ?? 10} onChange={(e) => updateSel({ combCells: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="label">Format</label>
                  <select className="input" value={sel.combFormat} onChange={(e) => updateSel({ combFormat: e.target.value as "digits" | "alnum" })}>
                    <option value="digits">digits</option>
                    <option value="alnum">alnum</option>
                  </select>
                </div>
              </div>
            )}
            {sel.type === "select" && (
              <div>
                <label className="label">Options (one per line: value|label)</label>
                <textarea
                  className="input min-h-[80px] font-mono text-xs"
                  value={(sel.options ?? []).map((o) => `${o.value}|${o.label ?? o.value}`).join("\n")}
                  onChange={(e) =>
                    updateSel({
                      options: e.target.value
                        .split("\n")
                        .map((l) => l.trim())
                        .filter(Boolean)
                        .map((l) => {
                          const [value, label] = l.split("|").map((s) => s.trim());
                          return { value, label };
                        }),
                    })
                  }
                  placeholder="M|पुरुष&#10;F|महिला"
                />
              </div>
            )}
            {sel.type === "static" && (
              <div>
                <label className="label">Static value</label>
                <input className="input" value={sel.value ?? ""} onChange={(e) => updateSel({ value: e.target.value })} />
              </div>
            )}
            {sel.type === "tick" && (
              <div>
                <label className="label">Show ✓ when…</label>
                <div className="flex items-center gap-2">
                  <input className="input font-mono" value={sel.condition?.key ?? ""} placeholder="key" onChange={(e) => updateSel({ condition: { key: e.target.value, equals: sel.condition?.equals ?? "" } })} />
                  <span className="text-xs">equals</span>
                  <input className="input font-mono" value={sel.condition?.equals ?? ""} placeholder="value" onChange={(e) => updateSel({ condition: { key: sel.condition?.key ?? "", equals: e.target.value } })} />
                </div>
                <p className="mt-1 text-[11px] text-[color:var(--color-ink-mute)]">e.g. key=gender equals=M puts a ✓ in this box.</p>
              </div>
            )}
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="accent-[color:var(--color-pine)]" checked={sel.required} onChange={(e) => updateSel({ required: e.target.checked })} />
              Required field
            </label>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <Button variant="soft" onClick={onExport}>
            <Download size={14} /> JSON
          </Button>
          <Button variant="ghost" onClick={onTestPrint}>
            <Printer size={14} /> Test print
          </Button>
          <Button variant="pine" disabled={saving} onClick={() => onSave(false)}>
            <Save size={14} /> Save map
          </Button>
          <Button disabled={saving} onClick={() => onSave(true)}>
            <CheckCircle2 size={14} /> Save & publish
          </Button>
        </div>
        <p className="text-[11px] leading-relaxed text-[color:var(--color-ink-mute)]">
          Saving regenerates the template PDF (labels & boxes stay in sync). Publishing makes the form instantly available to operators as “Fill online”.
        </p>
      </div>
    </div>
  );
}
