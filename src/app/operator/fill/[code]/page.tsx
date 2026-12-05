"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save, Printer, MessageCircle, Sparkles, ZoomIn, ZoomOut, CheckCircle2, RotateCcw, Keyboard } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { FormDetail, UIField, Placement } from "@/lib/types";
import { transliterate } from "@/lib/transliterate";
import { Spinner, Badge, Button, Modal, Toast } from "@/components/ui";
import PdfPreview from "@/components/PdfPreview";

function initialValues(fields: UIField[]): Record<string, string> {
  const v: Record<string, string> = {};
  for (const f of fields) {
    if (f.type === "checkbox") v[f.key] = "false";
    else v[f.key] = f.defaultValue ?? "";
  }
  return v;
}

function validate(fields: UIField[], values: Record<string, string>): Record<string, string> {
  const errs: Record<string, string> = {};
  for (const f of fields) {
    const val = values[f.key] ?? "";
    if (f.required && !val) {
      errs[f.key] = "Required / ज़रूरी";
      continue;
    }
    if (!val) continue;
    if (f.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(val) && !/^\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4}$/.test(val)) {
      errs[f.key] = "Date in DD/MM/YYYY";
    }
    if (f.type === "comb" && f.combCells && val.replace(/[^0-9a-zA-Z]/g, "").length !== f.combCells) {
      errs[f.key] = `Exactly ${f.combCells} ${f.combFormat === "alnum" ? "characters" : "digits"}`;
    }
  }
  return errs;
}

export default function FillPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const [form, setForm] = useState<FormDetail | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  // Document Zoom control
  const [docWidth, setDocWidth] = useState(740);
  const [typingLang, setTypingLang] = useState<"hi" | "en">("hi");

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "g") {
        e.preventDefault();
        setTypingLang((l) => (l === "hi" ? "en" : "hi"));
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Active field tracking for keyboard and transliteration hints
  const [activePlacement, setActivePlacement] = useState<Placement | null>(null);

  // whatsapp modal
  const [phone, setPhone] = useState("");
  const [days, setDays] = useState(2);
  const [customerName, setCustomerName] = useState("");
  const [shareResult, setShareResult] = useState<{ url: string; waUrl: string } | null>(null);
  const [shareErr, setShareErr] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;
    api<FormDetail>(`/api/forms/${code}`)
      .then((d) => {
        setForm(d);
        setValues(initialValues(d.uiFields));
      })
      .catch((e) => setErr(e.message));
  }, [code]);

  if (err)
    return (
      <div className="mx-auto max-w-3xl">
        <button onClick={() => router.push("/operator")} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-[color:var(--color-saffron-deep)] hover:underline">
          <ArrowLeft size={15} /> Back to library
        </button>
        <div className="card p-8 text-center">
          <p className="text-lg font-bold">{err}</p>
        </div>
      </div>
    );
  if (!form) return <Spinner label="Loading form…" />;

  function setVal(key: string, v: string) {
    setValues((prev) => ({ ...prev, [key]: v }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const n = { ...prev };
      delete n[key];
      return n;
    });
  }

  function handleFillSample() {
    const sample: Record<string, string> = { ...values };
    for (const f of form!.uiFields) {
      if (f.type === "checkbox") {
        sample[f.key] = "true";
      } else if (f.type === "select" && f.options && f.options.length > 0) {
        sample[f.key] = f.options[0].value;
      } else if (f.type === "date") {
        sample[f.key] = "15/08/1995";
      } else if (f.type === "comb") {
        sample[f.key] = "123456789012".slice(0, f.combCells || 12);
      } else if (f.language === "hi") {
        if (f.key.toLowerCase().includes("name") || f.labelHi.includes("नाम")) sample[f.key] = "रमेश कुमार";
        else if (f.key.toLowerCase().includes("address") || f.labelHi.includes("पता")) sample[f.key] = "मकान नं. 12, मुख्य बाजार, जयपुर";
        else sample[f.key] = "हाँ / लागू";
      } else {
        if (f.key.toLowerCase().includes("mobile") || f.key.toLowerCase().includes("phone")) sample[f.key] = "9829012345";
        else if (f.key.toLowerCase().includes("amount") || f.key.toLowerCase().includes("income")) sample[f.key] = "50,000";
        else sample[f.key] = "Sample Value";
      }
    }
    setValues(sample);
    setToast("Sample data filled in document fields");
  }

  function handleClear() {
    setValues(initialValues(form!.uiFields));
    setErrors({});
    setToast("Form cleared");
  }

  /** Hinglish hint: if field is Hindi and input is Latin, suggest transliteration. */
  function activeHinglishHint(): string | null {
    if (!activePlacement) return null;
    const val = values[activePlacement.key] ?? "";
    if (activePlacement.language !== "hi" || !val || /[\u0900-\u097F]/.test(val)) return null;
    if (activePlacement.type === "comb" || activePlacement.type === "date" || activePlacement.type === "checkbox") return null;
    const t = transliterate(val);
    if (t !== val) return t;
    return null;
  }

  async function doSave(): Promise<string | null> {
    const errs = validate(form!.uiFields, values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setToast("Please fill all required highlighted fields");
      return null;
    }
    try {
      const data = await api<{ id: string }>("/api/submissions", {
        body: { formCode: form!.code, values, customerName: customerName || values.name || "" },
      });
      setSavedId(data.id);
      return data.id;
    } catch (e: any) {
      if (e instanceof ApiError && e.status === 400 && e.errors?.length) {
        const errs2: Record<string, string> = {};
        for (const msg of e.errors) {
          const m = msg.match(/^(\w+)/);
          if (m) errs2[m[1]] = msg;
        }
        setErrors((p) => ({ ...p, ...errs2 }));
      }
      setToast(e.message ?? "Save failed");
      return null;
    }
  }

  async function saveAndPrint(print: boolean) {
    setBusy(true);
    try {
      const id = await doSave();
      if (!id) return;
      if (print) {
        window.open(`/api/submissions/${id}/pdf`, "_blank");
        setToast("Saved — opening print PDF");
      } else {
        setToast("Form saved to Saved forms");
      }
    } finally {
      setBusy(false);
    }
  }

  async function createShareLink() {
    setShareErr(null);
    setBusy(true);
    try {
      const id = savedId ?? (await doSave());
      if (!id) {
        setShareErr("Save the form first (all required fields).");
        return;
      }
      const data = await api<{ url: string; waUrl: string }>(`/api/submissions/${id}`, {
        method: "POST",
        body: { op: "share", phone, days },
      });
      setShareResult(data);
    } catch (e: any) {
      setShareErr(e.message ?? "Could not create link");
    } finally {
      setBusy(false);
    }
  }

  const hint = activeHinglishHint();

  return (
    <div className="mx-auto max-w-5xl space-y-4 pb-12">
      {/* Top sticky action toolbar (Hidden when printing) */}
      <div className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[color:var(--color-line)] bg-white/95 p-3.5 shadow-sm backdrop-blur">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/operator")}
            className="rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-card)] p-2 text-[color:var(--color-ink-soft)] hover:bg-[color:var(--color-cream)] transition"
            title="Back to Form Library"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="badge badge-saffron font-mono">{form.code}</span>
              <Badge tone="pine">{form.categoryHi}</Badge>
              {savedId && <Badge tone="pine">Saved</Badge>}
            </div>
            <h1 className="hindi text-base font-bold leading-tight">{form.titleHi}</h1>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {(form.code === "1-a" || form.code === "2-b") && (
            <a
              href="/operator/income-certificate"
              className="btn btn-soft !py-1.5 !px-2.5 text-xs text-amber-800 border-amber-300 bg-amber-50"
            >
              📄 2-Page Official Layout
            </a>
          )}

          {/* Hindi / English Typing Toggle */}
          <button
            type="button"
            onClick={() => setTypingLang((l) => (l === "hi" ? "en" : "hi"))}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              typingLang === "hi"
                ? "border-amber-500 bg-amber-50 text-amber-900 shadow-xs"
                : "border-emerald-600 bg-emerald-700 text-white"
            }`}
            title="Switch Typing Language (Ctrl+G)"
          >
            <Keyboard size={14} />
            <span>{typingLang === "hi" ? "IN हिंदी टाइपिंग" : "GB English"}</span>
          </button>

          {/* Zoom controls */}
          <div className="hidden sm:flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-1 py-0.5 text-xs">
            <button
              type="button"
              onClick={() => setDocWidth((w) => Math.max(540, w - 60))}
              className="p-1 hover:text-black text-gray-500 rounded"
              title="Zoom out"
            >
              <ZoomOut size={14} />
            </button>
            <span className="px-1 font-mono text-[11px] text-gray-600">{Math.round((docWidth / 595.28) * 100)}%</span>
            <button
              type="button"
              onClick={() => setDocWidth((w) => Math.min(920, w + 60))}
              className="p-1 hover:text-black text-gray-500 rounded"
              title="Zoom in"
            >
              <ZoomIn size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleFillSample}
            className="btn btn-soft !py-1.5 !px-2.5 text-xs"
            title="Fill sample values into document"
          >
            <CheckCircle2 size={13} className="text-amber-600" /> Sample
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="btn btn-soft !py-1.5 !px-2 text-xs text-gray-600"
            title="Clear all fields"
          >
            <RotateCcw size={13} />
          </button>

          <Button variant="ghost" onClick={() => setShareOpen(true)} className="!py-1.5 !px-3 text-xs">
            <MessageCircle size={14} /> WhatsApp
          </Button>

          <Button variant="pine" onClick={() => saveAndPrint(false)} disabled={busy} className="!py-1.5 !px-3.5 text-xs">
            <Save size={14} /> Save
          </Button>

          <Button onClick={() => saveAndPrint(true)} disabled={busy} className="!py-1.5 !px-4 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs">
            <Printer size={14} /> Save & Print PDF
          </Button>

          <Button onClick={() => window.print()} className="!py-1.5 !px-3.5 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white">
            <Printer size={14} /> Print
          </Button>
        </div>
      </div>

      {/* Direct Interactive Document Form (Centered, single document view) */}
      <div className="flex flex-col items-center">
        {/* Helper info banner */}
        <div className="no-print mb-3 text-center text-xs text-[color:var(--color-ink-mute)]">
          <span className="font-semibold text-emerald-800">Direct Click-to-Fill:</span> दस्तावेज़ पर सीधे किसी भी फ़ील्ड पर क्लिक करें और टाइप करें। (Tab से अगले फ़ील्ड पर जाएं)
        </div>

        {/* Transliteration Hint Floating Bar */}
        {hint && activePlacement && (
          <div className="no-print fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-xl border border-amber-300 ring-2 ring-amber-400/30 text-xs animate-bounce">
            <Sparkles size={14} className="text-amber-600 shrink-0" />
            <span className="text-gray-600 font-medium">{activePlacement.labelHi}:</span>
            <button
              type="button"
              onClick={() => {
                setVal(activePlacement.key, hint);
              }}
              className="hindi font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 px-2 py-0.5 rounded transition"
            >
              {hint}
            </button>
            <span className="text-[11px] text-gray-500">(Click to convert Hinglish → Hindi)</span>
          </div>
        )}

        {/* The Document with Interactive On-Page Inputs */}
        <div className="w-full flex justify-center overflow-x-auto p-2 sm:p-4">
          <PdfPreview
            src={`/api/forms/${form.code}/template`}
            placements={form.fieldMap.placements}
            values={values}
            width={docWidth}
            interactive={true}
            onChange={(key, val) => setVal(key, val)}
            errors={errors}
            onFocusField={(p) => setActivePlacement(p)}
            renderAllPages={true}
            typingLang={typingLang}
          />
        </div>
      </div>

      {/* whatsapp modal */}
      <Modal open={shareOpen} onClose={() => setShareOpen(false)} title="Send one-time WhatsApp link">
        {shareResult ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[color:var(--color-pine-soft)] p-4">
              <p className="text-sm font-semibold text-[color:var(--color-pine)]">Link ready — one-time use, expires in {days} day{days === 1 ? "" : "s"}.</p>
              <p className="mt-2 break-all rounded-lg bg-white p-2.5 font-mono text-xs">{shareResult.url}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={shareResult.waUrl} target="_blank" rel="noreferrer" className="btn btn-primary flex-1">
                <MessageCircle size={15} /> Open WhatsApp
              </a>
              <Button variant="ghost" onClick={() => navigator.clipboard?.writeText(shareResult.url)}>
                Copy link
              </Button>
              <Button variant="soft" onClick={() => setShareOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-[color:var(--color-ink-soft)]">
              The customer fills the form from home; it lands in your <b>Saved forms</b>. The link works once.
            </p>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700">Customer phone / ग्राहक फ़ोन</label>
              <input
                className="input font-mono"
                placeholder="98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">Valid for / वैधता</label>
                <select className="input" value={days} onChange={(e) => setDays(Number(e.target.value))}>
                  <option value={1}>1 day</option>
                  <option value={2}>2 days</option>
                  <option value={5}>5 days</option>
                  <option value={7}>7 days</option>
                  <option value={30}>30 days</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">Customer name (optional)</label>
                <input className="input hindi" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="ग्राहक का नाम" />
              </div>
            </div>
            {shareErr && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">
                {shareErr}
              </p>
            )}
            <Button className="w-full" disabled={busy || phone.length !== 10} onClick={createShareLink}>
              Generate link
            </Button>
          </div>
        )}
      </Modal>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
