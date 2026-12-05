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
  FileUp,
  ChevronLeft,
  ChevronRight,
  MousePointerClick,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import type { FieldMap, Placement } from "@/lib/types";
import { autoScanPdfFile } from "@/lib/pdf-auto-scanner";
import { Spinner, Badge, Button, Modal, Toast } from "@/components/ui";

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

interface PdfImportState {
  code: string;
  title: string;
  titleHi: string;
  category: string;
  pageCount: number;
  published: boolean;
  pdfBase64: string;
  placements: Placement[];
  scanMethod: "acroform" | "text-layout" | "image-fallback";
  fileName: string;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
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
  const [editMeta, setEditMeta] = useState<{ title: string; titleHi: string; category: string; pageCount: number }>({
    title: "",
    titleHi: "",
    category: "misc",
    pageCount: 1,
  });
  const [map, setMap] = useState<FieldMap | null>(null);
  const [selKey, setSelKey] = useState<string | null>(null);
  const [showSample, setShowSample] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mapErrs, setMapErrs] = useState<string[]>([]);

  // Import PDF + Auto-Scanner Modal state
  const [scanningPdf, setScanningPdf] = useState(false);
  const [pdfImport, setPdfImport] = useState<PdfImportState | null>(null);
  const [importingBusy, setImportingBusy] = useState(false);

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

  async function handlePdfFileSelected(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setToast("Please select a valid .pdf file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setToast("PDF must be smaller than 10 MB");
      return;
    }
    setScanningPdf(true);
    try {
      const buf = await file.arrayBuffer();
      const scan = await autoScanPdfFile(buf, file.name);
      const pdfBase64 = arrayBufferToBase64(buf);

      // Suggest unique code
      const existingCodes = new Set((forms ?? []).map((f) => f.code.toLowerCase()));
      let baseSlug = file.name
        .replace(/\.pdf$/i, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 14) || "form";
      let code = baseSlug;
      let idx = 2;
      while (existingCodes.has(code)) {
        code = `${baseSlug.slice(0, 10)}-${idx++}`;
      }

      setPdfImport({
        code,
        title: scan.suggestedTitle,
        titleHi: scan.suggestedTitleHi,
        category: cats[0]?.slug || "misc",
        pageCount: scan.pageCount,
        published: true,
        pdfBase64,
        placements: scan.placements,
        scanMethod: scan.scanMethod,
        fileName: file.name,
      });
    } catch (e: any) {
      setToast("PDF Scan failed: " + (e?.message ?? "Invalid PDF"));
    } finally {
      setScanningPdf(false);
    }
  }

  async function saveImportedPdfForm(openMapperAfter = false) {
    if (!pdfImport) return;
    setImportingBusy(true);
    try {
      const res = await api<AdminForm>("/api/admin/forms", {
        method: "POST",
        body: {
          op: "import-pdf",
          code: pdfImport.code,
          title: pdfImport.title,
          titleHi: pdfImport.titleHi,
          category: pdfImport.category,
          pageCount: pdfImport.pageCount,
          published: pdfImport.published,
          pdfBase64: pdfImport.pdfBase64,
          fieldMap: { version: 1, placements: pdfImport.placements },
        },
      });
      const createdCode = res.code;
      const savedFieldsCount = res.fieldCount;
      setPdfImport(null);
      setToast(`✓ Form '${createdCode}' added & live with ${savedFieldsCount} fillable fields!`);
      load();
      if (openMapperAfter) {
        openEditor({
          code: createdCode,
          title: res.title,
          titleHi: res.titleHi,
          category: pdfImport.category,
          categoryHi: cats.find((c) => c.slug === pdfImport.category)?.hi || "अन्य",
          published: res.published,
          pageCount: res.pageCount,
          templateExists: true,
          fieldCount: savedFieldsCount,
          submissions: 0,
          updatedAt: new Date(),
        });
      }
    } catch (e: any) {
      setToast(e?.message ?? "Failed to import PDF form");
    } finally {
      setImportingBusy(false);
    }
  }

  async function openEditor(f: AdminForm) {
    setEditing(f);
    setEditMeta({
      title: f.title,
      titleHi: f.titleHi,
      category: f.category,
      pageCount: f.pageCount || 1,
    });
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
      await api(`/api/admin/forms/${editing.code}`, {
        method: "PATCH",
        body: {
          title: editMeta.title,
          titleHi: editMeta.titleHi,
          category: editMeta.category,
          pageCount: editMeta.pageCount,
          fieldMap: map,
          published: publish,
        },
      });
      setToast(publish ? "Form saved & published — operators see it now" : "Changes saved");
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

  async function deleteForm(code: string) {
    if (!confirm(`Delete form "${code}"? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/forms/${code}`, { method: "DELETE" });
      setToast("Form deleted");
      setEditing(null);
      setMap(null);
      load();
    } catch (e: any) {
      setToast(e.message);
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
        setToast("Field map imported — open a form or save");
      } catch (e: any) {
        setToast("Import failed: " + e.message);
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 anim-fade-up">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#34261f]">
            Form library & PDF auto-scanner
          </h1>
          <p className="text-xs font-medium text-[#7b6c61]">
            Upload any government PDF to auto-detect fillable fields & publish directly to Operators
          </p>
        </div>

        {/* Highlighted Import PDF + Import JSON Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="clay-btn-coral flex items-center gap-2 px-5 py-2.5 text-sm cursor-pointer">
            <FileUp size={16} />
            <span>{scanningPdf ? "Scanning PDF…" : "Import PDF (Auto-Scan)"}</span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              disabled={scanningPdf}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handlePdfFileSelected(f);
                e.target.value = "";
              }}
            />
          </label>

          <label className="clay-pill-badge flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#4b3c33] cursor-pointer hover:scale-105">
            <Download size={14} />
            <span>Import JSON</span>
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

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 anim-fade-up" style={{ animationDelay: "50ms" }}>
        <div className="clay-input-pill relative flex w-full max-w-xs items-center px-4 py-2">
          <Search size={15} className="mr-2 text-[#8a7a6e]" />
          <input
            className="w-full bg-transparent text-sm font-medium outline-none"
            placeholder="Search forms…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          className="clay-pill-badge px-4 py-2 text-xs font-bold text-[#4b3c33] outline-none cursor-pointer"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
        >
          <option value="all">All categories</option>
          {cats.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.hi} · {c.en}
            </option>
          ))}
        </select>
      </div>

      {err && <div className="clay-card p-4 text-sm font-bold text-red-700">{err}</div>}
      {!forms ? (
        <div className="clay-card p-10">
          <Spinner label="Loading forms…" />
        </div>
      ) : (
        <div className="clay-card overflow-hidden p-2 sm:p-3 anim-fade-up" style={{ animationDelay: "90ms" }}>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr className="!bg-transparent">
                  <th>Code</th>
                  <th>Form</th>
                  <th>Category</th>
                  <th>Pages</th>
                  <th>Fields</th>
                  <th>Status</th>
                  <th>Fills</th>
                  <th className="text-right">Editor</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((f) => (
                  <tr key={f.code} className="hover:!bg-[#faf2e5]">
                    <td>
                      <span className="badge badge-saffron font-mono">{f.code}</span>
                    </td>
                    <td>
                      <p className="hindi font-extrabold text-[#2f231d]">{f.titleHi}</p>
                      <p className="text-xs font-medium text-[#7b6c61]">{f.title}</p>
                    </td>
                    <td className="hindi text-sm font-semibold">{f.categoryHi}</td>
                    <td className="text-sm font-semibold">{f.pageCount}</td>
                    <td className="text-sm font-mono font-bold">{f.fieldCount || "—"}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {f.fieldCount > 0 ? <Badge tone="pine">mapped</Badge> : <Badge tone="gray">unmapped</Badge>}
                        {f.published ? <Badge tone="saffron">published</Badge> : <Badge tone="warn">draft</Badge>}
                      </div>
                    </td>
                    <td className="text-sm font-mono font-semibold">{f.submissions}</td>
                    <td>
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditor(f)}
                          className="clay-pill-badge flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-[#4b3c33] hover:scale-105 cursor-pointer"
                        >
                          <Pencil size={12} /> Open
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------------- PDF Auto-Scan Import Modal ---------------- */}
      {pdfImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-[#2c211b]/55 backdrop-blur-[3px]" onClick={() => !importingBusy && setPdfImport(null)} />
          <div className="clay-card anim-pop-3d relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#ece2d3] bg-[#fffdf9] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="clay-icon-3d grid h-11 w-11 place-items-center bg-gradient-to-br from-[#6da594] to-[#4a8070] text-white">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#2f231d]">
                    Auto-Scanned PDF Ready to Publish
                  </h3>
                  <p className="text-xs font-semibold text-[#5b756a]">
                    File: {pdfImport.fileName} · {pdfImport.pageCount} pages · {pdfImport.placements.length} fields auto-detected ({pdfImport.scanMethod})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !importingBusy && setPdfImport(null)}
                className="clay-pill-badge grid h-8 w-8 place-items-center text-[#5b4d44] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-auto p-6 space-y-5">
              {pdfImport.scanMethod === "image-fallback" && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
                  Scanned-image PDF detected — 4 starter fillable fields were added. Click &quot;Save &amp; Open Visual Mapper&quot; to click and place exact boxes anywhere on the pages!
                </div>
              )}

              {/* Editable Title, Code, Category, Pages */}
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#52433a]">
                    Form Code (Unique ID) *
                  </label>
                  <input
                    className="input font-mono !rounded-2xl !bg-[#fffdf9]"
                    value={pdfImport.code}
                    onChange={(e) => setPdfImport({ ...pdfImport, code: e.target.value })}
                    placeholder="e.g. 9-a or ews-form"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#52433a]">Category / श्रेणी</label>
                  <select
                    className="input !rounded-2xl !bg-[#fffdf9]"
                    value={pdfImport.category}
                    onChange={(e) => setPdfImport({ ...pdfImport, category: e.target.value })}
                  >
                    {cats.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.hi} · {c.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="hindi mb-1 block text-xs font-bold text-[#52433a]">
                    Form Title (हिंदी में नाम — यूज़र को यही दिखेगा) *
                  </label>
                  <input
                    className="input hindi !rounded-2xl !bg-[#fffdf9]"
                    value={pdfImport.titleHi}
                    onChange={(e) => setPdfImport({ ...pdfImport, titleHi: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#52433a]">
                    Form Title (English Name)
                  </label>
                  <input
                    className="input !rounded-2xl !bg-[#fffdf9]"
                    value={pdfImport.title}
                    onChange={(e) => setPdfImport({ ...pdfImport, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#52433a]">Total Pages</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    className="input !rounded-2xl !bg-[#fffdf9]"
                    value={pdfImport.pageCount}
                    onChange={(e) => setPdfImport({ ...pdfImport, pageCount: Math.max(1, Number(e.target.value) || 1) })}
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl bg-[#eaf1ec] px-4 py-2.5 text-xs font-extrabold text-[#244437]">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[#4a8070]"
                      checked={pdfImport.published}
                      onChange={(e) => setPdfImport({ ...pdfImport, published: e.target.checked })}
                    />
                    <span>Publish live immediately for Operators</span>
                  </label>
                </div>
              </div>

              {/* Editable Auto-Detected Fields List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#75665c]">
                    Auto-Detected Fillable Fields ({pdfImport.placements.length})
                  </p>
                </div>

                <div className="max-h-64 overflow-auto space-y-2 rounded-2xl border border-[#ece2d3] bg-[#faf4ea] p-3">
                  {pdfImport.placements.map((pl, idx) => (
                    <div key={pl.key} className="flex items-center gap-2 rounded-xl bg-white px-2.5 py-2 shadow-2xs">
                      <span className="shrink-0 rounded bg-[#fde4d5] px-2 py-0.5 text-[10px] font-bold text-[#9a4d2c]">
                        P{pl.page}
                      </span>
                      <input
                        className="input hindi !w-auto flex-1 min-w-0 !py-1 text-xs"
                        value={pl.labelHi}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPdfImport((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  placements: prev.placements.map((item, i) =>
                                    i === idx ? { ...item, labelHi: val, label: val } : item
                                  ),
                                }
                              : prev
                          );
                        }}
                      />
                      <select
                        className="input !w-28 shrink-0 !py-1 text-xs"
                        value={pl.language}
                        onChange={(e) => {
                          const lang = e.target.value as "hi" | "en";
                          setPdfImport((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  placements: prev.placements.map((item, i) =>
                                    i === idx ? { ...item, language: lang } : item
                                  ),
                                }
                              : prev
                          );
                        }}
                      >
                        <option value="hi">Hindi</option>
                        <option value="en">English</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setPdfImport((prev) =>
                            prev ? { ...prev, placements: prev.placements.filter((_, i) => i !== idx) } : prev
                          )
                        }
                        className="shrink-0 rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Remove field"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#ece2d3] bg-[#fffdf9] px-6 py-3.5">
              <button
                type="button"
                disabled={importingBusy}
                onClick={() => saveImportedPdfForm(true)}
                className="clay-btn-teal flex items-center gap-1.5 px-4 py-2 text-xs cursor-pointer"
              >
                <Pencil size={14} />
                <span>Save & Open Visual Mapper</span>
              </button>
              <button
                type="button"
                disabled={importingBusy}
                onClick={() => saveImportedPdfForm(false)}
                className="clay-btn-coral flex items-center gap-1.5 px-5 py-2 text-xs sm:text-sm cursor-pointer"
              >
                <CheckCircle2 size={15} />
                <span>{importingBusy ? "Saving Form…" : "Save & Publish Live Form"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- Visual Mapper & Metadata Editor Modal ---------------- */}
      <Modal
        open={!!editing}
        onClose={() => {
          setEditing(null);
          setMap(null);
        }}
        wide
        title={editing ? `${editing.code} — ${editMeta.titleHi || editing.titleHi} · Form Editor` : ""}
      >
        {editing && map && (
          <MapperEditor
            form={editing}
            cats={cats}
            editMeta={editMeta}
            setEditMeta={setEditMeta}
            map={map}
            setMap={setMap}
            selKey={selKey}
            setSelKey={setSelKey}
            showSample={showSample}
            setShowSample={setShowSample}
            saving={saving}
            mapErrs={mapErrs}
            onSave={saveMap}
            onDelete={() => deleteForm(editing.code)}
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

/* =================== VISUAL MULTI-PAGE MAPPERS EDITOR =================== */

function MapperEditor(props: {
  form: AdminForm;
  cats: Category[];
  editMeta: { title: string; titleHi: string; category: string; pageCount: number };
  setEditMeta: (m: { title: string; titleHi: string; category: string; pageCount: number }) => void;
  map: FieldMap;
  setMap: (m: FieldMap) => void;
  selKey: string | null;
  setSelKey: (k: string | null) => void;
  showSample: boolean;
  setShowSample: (b: boolean) => void;
  saving: boolean;
  mapErrs: string[];
  onSave: (publish?: boolean) => void;
  onDelete: () => void;
  onTestPrint: () => void;
  onExport: () => void;
  onToast: (m: string) => void;
}) {
  const {
    form,
    cats,
    editMeta,
    setEditMeta,
    map,
    setMap,
    selKey,
    setSelKey,
    showSample,
    setShowSample,
    saving,
    mapErrs,
    onSave,
    onDelete,
    onTestPrint,
    onExport,
  } = props;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = 520;
  const [scale, setScale] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(form.pageCount || 1);
  const [clickPlaceMode, setClickPlaceMode] = useState(false);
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
        setTotalPages(doc.numPages);
        const targetPg = Math.min(Math.max(1, currentPage), doc.numPages);
        const p = await doc.getPage(targetPg);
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
      } catch {
        setScale(1);
      }
    })();
    return () => {
      cancelled = true;
      if (docRef) {
        try {
          if (typeof docRef.cleanup === "function") docRef.cleanup();
          if (typeof docRef.destroy === "function") docRef.destroy();
        } catch {}
      }
    };
  }, [form.code, currentPage]);

  function updateSel(patch: Partial<Placement>) {
    if (!selKey) return;
    setMap({
      ...map,
      placements: map.placements.map((p) => (p.key === selKey ? { ...p, ...patch } : p)),
    });
  }

  function addPlacement(type: Placement["type"], customX = 80, customY = 160) {
    const n = map.placements.length;
    const key = `field${n + 1}_${Date.now().toString(36).slice(-4)}`;
    const p: Placement = {
      key,
      label: `New field ${n + 1}`,
      labelHi: `नया फ़ील्ड ${n + 1}`,
      type,
      page: currentPage,
      x: Math.round(customX),
      y: Math.round(customY),
      w: type === "textarea" ? 360 : type === "checkbox" || type === "tick" ? 20 : 190,
      h: type === "textarea" ? 70 : type === "checkbox" || type === "tick" ? 20 : 20,
      fontSize: type === "comb" ? 14 : 11,
      language: "hi",
      group: "general",
      required: false,
      uppercase: false,
      combCells: type === "comb" ? 10 : undefined,
      combFormat: "digits",
      condition: type === "tick" ? { key: "gender", equals: "M" } : null,
      value: type === "static" ? "Static value" : undefined,
      align: "left",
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
      setMap({
        ...map,
        placements: map.placements.map((x) =>
          x.key === selKey ? { ...x, x: Math.max(0, x.x + dx), y: Math.max(0, x.y + dy) } : x
        ),
      });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const sel = map.placements.find((p) => p.key === selKey) ?? null;
  const pagePlacements = map.placements.map((p, origIdx) => ({ p, origIdx })).filter(({ p }) => (p.page || 1) === currentPage);

  return (
    <div className="space-y-4">
      {/* Inline Editable Form Metadata Row */}
      <div className="grid gap-2.5 rounded-2xl border border-[#ece2d3] bg-[#faf4ea] p-3.5 sm:grid-cols-4">
        <div>
          <label className="label">Hindi Title (Display)</label>
          <input
            className="input hindi !py-1.5 text-xs"
            value={editMeta.titleHi}
            onChange={(e) => setEditMeta({ ...editMeta, titleHi: e.target.value })}
          />
        </div>
        <div>
          <label className="label">English Title</label>
          <input
            className="input !py-1.5 text-xs"
            value={editMeta.title}
            onChange={(e) => setEditMeta({ ...editMeta, title: e.target.value })}
          />
        </div>
        <div>
          <label className="label">Category</label>
          <select
            className="input !py-1.5 text-xs"
            value={editMeta.category}
            onChange={(e) => setEditMeta({ ...editMeta, category: e.target.value })}
          >
            {cats.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.hi}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Pages</label>
          <input
            type="number"
            min={1}
            max={30}
            className="input !py-1.5 text-xs"
            value={editMeta.pageCount}
            onChange={(e) => setEditMeta({ ...editMeta, pageCount: Math.max(1, Number(e.target.value) || 1) })}
          />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Canvas */}
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {/* Multi-page Switcher */}
            <div className="clay-pill-badge flex items-center gap-1 px-2 py-1 text-xs font-bold">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((c) => Math.max(1, c - 1))}
                className="p-0.5 disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft size={14} />
              </button>
              <span>
                Page {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((c) => Math.min(totalPages, c + 1))}
                className="p-0.5 disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight size={14} />
              </button>
            </div>

            <Button variant="soft" onClick={() => addPlacement("text")}>
              <Plus size={14} /> Add Field
            </Button>

            <button
              type="button"
              onClick={() => setClickPlaceMode((v) => !v)}
              className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                clickPlaceMode ? "clay-btn-coral" : "clay-pill-badge text-[#4b3c33]"
              }`}
            >
              <MousePointerClick size={13} />
              <span>{clickPlaceMode ? "Click Canvas Now!" : "Click-to-Place"}</span>
            </button>

            <label className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ece2d3] bg-white px-2.5 py-1.5 text-xs font-semibold">
              <input
                type="checkbox"
                className="accent-[#4a8070]"
                checked={showSample}
                onChange={(e) => setShowSample(e.target.checked)}
              />
              <Sparkles size={12} className="text-amber-600" /> Sample
            </label>
          </div>

          <div className="relative select-none overflow-auto rounded-2xl bg-[#e5ddd0] p-3" style={{ maxHeight: 560 }}>
            <div
              className={`relative inline-block ${clickPlaceMode ? "cursor-crosshair" : ""}`}
              onClick={(e) => {
                if (!clickPlaceMode || !canvasRef.current) return;
                const rect = canvasRef.current.getBoundingClientRect();
                const cx = (e.clientX - rect.left) / scale;
                const cy = (e.clientY - rect.top) / scale - 9;
                addPlacement("text", Math.max(10, cx), Math.max(10, cy));
                setClickPlaceMode(false);
              }}
            >
              <canvas ref={canvasRef} className="rounded shadow" />
              <div className="pointer-events-none absolute inset-0">
                {showSample &&
                  pagePlacements.map(({ p }, i) => {
                    const txt = sample(p);
                    if (!txt) return null;
                    const fs = Math.min(p.fontSize, p.h * 0.72) * scale;
                    return (
                      <div
                        key={i}
                        className="absolute flex items-center overflow-hidden whitespace-nowrap text-[#222] font-semibold"
                        style={{ left: p.x * scale, top: p.y * scale, width: p.w * scale, height: p.h * scale, fontSize: fs }}
                      >
                        {txt}
                      </div>
                    );
                  })}

                {pagePlacements.map(({ p, origIdx }) => (
                  <div
                    key={`${p.key}-${origIdx}`}
                    onPointerDown={(e) => {
                      if (clickPlaceMode) return;
                      e.stopPropagation();
                      e.preventDefault();
                      setSelKey(p.key);
                      dragRef.current = { key: p.key, idx: origIdx, startX: e.clientX, startY: e.clientY, origX: p.x, origY: p.y };
                    }}
                    onPointerMove={(e) => {
                      const d = dragRef.current;
                      if (!d || d.idx !== origIdx) return;
                      const dx = (e.clientX - d.startX) / scale;
                      const dy = (e.clientY - d.startY) / scale;
                      setMap({
                        ...map,
                        placements: map.placements.map((x, xi) =>
                          xi === d.idx ? { ...x, x: Math.round((d.origX + dx) * 10) / 10, y: Math.round((d.origY + dy) * 10) / 10 } : x
                        ),
                      });
                    }}
                    onPointerUp={() => (dragRef.current = null)}
                    onPointerLeave={() => (dragRef.current = null)}
                    className={`pointer-events-auto absolute cursor-move rounded-[3px] border-2 ${
                      selKey === p.key ? "border-[#e26c40] bg-[#e26c40]/20" : "border-dashed border-[#5b756a]/80 bg-white/10"
                    }`}
                    style={{ left: p.x * scale, top: p.y * scale, width: p.w * scale, height: p.h * scale }}
                    title={`${p.key} · ${p.type}`}
                  >
                    <span
                      className={`absolute -top-4 left-0 whitespace-nowrap rounded px-1 font-mono text-[9px] font-bold ${
                        selKey === p.key ? "bg-[#e26c40] text-white" : "bg-[#4a5a54] text-white"
                      }`}
                    >
                      {p.labelHi || p.key}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Properties Sidebar */}
        <div className="space-y-3">
          {mapErrs.length > 0 && (
            <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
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
            <div className="rounded-2xl border border-dashed border-[#d9cbb8] bg-white p-4 text-sm text-[#75665c]">
              <p className="font-bold text-[#34261f]">Select or drag a field box</p>
              <p className="mt-1 text-xs">
                Use &quot;Click-to-Place&quot; to drop a new field anywhere on Page {currentPage}. Total fields: {map.placements.length}.
              </p>
            </div>
          ) : (
            <div className="card space-y-2.5 p-4" key={sel.key}>
              <div className="flex items-center justify-between">
                <span className="badge badge-pine">{sel.type} · P{sel.page}</span>
                <div className="flex gap-1">
                  <button className="rounded p-1 text-[#75665c] hover:bg-[#faf2e5]" title="Duplicate (Ctrl+D)" onClick={duplicateSel}>
                    <Copy size={14} />
                  </button>
                  <button className="rounded p-1 text-rose-600 hover:bg-rose-50" title="Delete" onClick={deleteSel}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Label (हिंदी)</label>
                  <input className="input hindi !py-1.5 text-xs" value={sel.labelHi} onChange={(e) => updateSel({ labelHi: e.target.value })} />
                </div>
                <div>
                  <label className="label">Label (EN)</label>
                  <input className="input !py-1.5 text-xs" value={sel.label} onChange={(e) => updateSel({ label: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Type</label>
                  <select className="input !py-1.5 text-xs" value={sel.type} onChange={(e) => updateSel({ type: e.target.value as Placement["type"] })}>
                    {TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Language</label>
                  <select className="input !py-1.5 text-xs" value={sel.language} onChange={(e) => updateSel({ language: e.target.value as Placement["language"] })}>
                    <option value="hi">Hindi</option>
                    <option value="en">English</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Width pt</label>
                  <input type="number" className="input !py-1 text-xs" value={Math.round(sel.w)} onChange={(e) => updateSel({ w: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="label">Height pt</label>
                  <input type="number" className="input !py-1 text-xs" value={Math.round(sel.h)} onChange={(e) => updateSel({ h: Number(e.target.value) })} />
                </div>
              </div>
              <div>
                <label className="label">Font size ({sel.fontSize})</label>
                <input type="range" min={7} max={24} step={0.5} value={sel.fontSize} onChange={(e) => updateSel({ fontSize: Number(e.target.value) })} className="w-full accent-[#e26c40]" />
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant="soft" onClick={onExport}>
              <Download size={14} /> JSON
            </Button>
            <Button variant="ghost" onClick={onTestPrint}>
              <Printer size={14} /> Test
            </Button>
            <Button variant="pine" disabled={saving} onClick={() => onSave(false)}>
              <Save size={14} /> Save
            </Button>
            <button
              type="button"
              disabled={saving}
              onClick={() => onSave(true)}
              className="clay-btn-coral flex items-center gap-1.5 px-4 py-2 text-xs cursor-pointer"
            >
              <CheckCircle2 size={14} /> Save & publish
            </button>
          </div>
          <div className="pt-1">
            <button
              type="button"
              onClick={onDelete}
              className="flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline cursor-pointer"
            >
              <Trash2 size={12} /> Delete form from catalog
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
