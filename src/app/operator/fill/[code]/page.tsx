"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save, Printer, MessageCircle, Sparkles, AlertCircle } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { FormDetail, UIField } from "@/lib/types";
import { groupFields, groupTitle } from "@/lib/render";
import { transliterate } from "@/lib/transliterate";
import { Spinner, Badge, Button, Modal, Field, Toast } from "@/components/ui";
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

  const groups = useMemo(() => (form ? groupFields(form.uiFields) : []), [form]);

  if (err)
    return (
      <div className="mx-auto max-w-3xl">
        <button onClick={() => router.push("/operator/forms")} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-[color:var(--color-saffron-deep)] hover:underline">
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

  /** Hinglish hint: if field is Hindi and input is Latin, suggest transliteration. */
  function hinglishHint(f: UIField, val: string): string | null {
    if (f.language !== "hi" || !val || /[\u0900-\u097F]/.test(val)) return null;
    if (f.type === "comb" || f.type === "date") return null;
    const t = transliterate(val);
    if (t !== val) return t;
    return null;
  }

  async function doSave(): Promise<string | null> {
    const errs = validate(form!.uiFields, values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setToast("Some fields need attention");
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

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push("/operator/forms")} className="rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-card)] p-2 text-[color:var(--color-ink-soft)] hover:bg-[color:var(--color-cream)]">
            <ArrowLeft size={17} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="badge badge-saffron font-mono">{form.code}</span>
              <Badge tone="pine">{form.categoryHi}</Badge>
            </div>
            <h1 className="hindi mt-1 text-xl font-bold leading-tight">{form.titleHi}</h1>
            <p className="text-sm text-[color:var(--color-ink-mute)]">{form.title}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {form.code === "2-b" && (
            <a
              href="/operator/income-certificate"
              className="btn btn-primary !bg-emerald-700 hover:!bg-emerald-800 text-white text-xs"
            >
              📄 आधिकारिक प्रारूप (Official Form)
            </a>
          )}
          <Button variant="ghost" onClick={() => setShareOpen(true)}>
            <MessageCircle size={15} /> WhatsApp link
          </Button>
          <Button variant="pine" onClick={() => saveAndPrint(false)} disabled={busy}>
            <Save size={15} /> Save
          </Button>
          <Button onClick={() => saveAndPrint(true)} disabled={busy}>
            <Printer size={15} /> Save & Print
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_480px]">
        {/* form */}
        <div className="space-y-5">
          {groups.map((g) => (
            <section key={g.group} className="card p-5">
              <h2 className="mb-4 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wide text-[color:var(--color-pine)]">
                <span className="hindi text-sm normal-case tracking-normal">{groupTitle(g.group)}</span>
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {g.fields.map((f) => {
                  const val = values[f.key] ?? "";
                  const isWide = f.type === "textarea" || f.labelHi.length > 14;
                  const hint = hinglishHint(f, val);
                  return (
                    <div key={f.key} className={isWide ? "sm:col-span-2" : ""}>
                      <Field label={f.label} labelHi={f.labelHi} required={f.required} error={errors[f.key]}>
                        {f.type === "checkbox" ? (
                          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[color:var(--color-line)] bg-white px-3 py-2.5">
                            <input
                              type="checkbox"
                              checked={val === "true"}
                              onChange={(e) => setVal(f.key, e.target.checked ? "true" : "false")}
                              className="h-4 w-4 accent-[color:var(--color-pine)]"
                            />
                            <span className="hindi text-sm">सहमत / I confirm</span>
                          </label>
                        ) : f.type === "select" ? (
                          <select className="input" value={val} onChange={(e) => setVal(f.key, e.target.value)}>
                            <option value="">— Select —</option>
                            {(f.options ?? []).map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label ?? o.value}
                              </option>
                            ))}
                          </select>
                        ) : f.type === "date" ? (
                          <input
                            className="input font-mono"
                            placeholder="DD/MM/YYYY"
                            inputMode="numeric"
                            value={val}
                            onChange={(e) => setVal(f.key, e.target.value)}
                            aria-invalid={!!errors[f.key]}
                          />
                        ) : f.type === "comb" ? (
                          <input
                            className="input tracking-[0.35em]"
                            placeholder={"•".repeat(f.combCells ?? 10)}
                            maxLength={f.combCells ?? 12}
                            value={val}
                            onChange={(e) =>
                              setVal(f.key, (f.combFormat === "alnum" ? e.target.value.replace(/[^0-9a-zA-Z]/g, "") : e.target.value.replace(/[^0-9]/g, "")).slice(0, f.combCells ?? 12))
                            }
                            aria-invalid={!!errors[f.key]}
                          />
                        ) : f.type === "textarea" ? (
                          <textarea className="input min-h-[90px] hindi" rows={3} value={val} onChange={(e) => setVal(f.key, e.target.value)} aria-invalid={!!errors[f.key]} />
                        ) : (
                          <input
                            className={`input ${f.language === "hi" ? "hindi" : ""}`}
                            value={val}
                            onChange={(e) => setVal(f.key, e.target.value)}
                            aria-invalid={!!errors[f.key]}
                          />
                        )}
                      </Field>
                      {hint && (
                        <button
                          onClick={() => setVal(f.key, hint)}
                          className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[color:var(--color-saffron-deep)] hover:underline"
                          title="Insert the Devanagari spelling"
                        >
                          <Sparkles size={12} />
                          <span className="hindi">{hint}</span>
                          <span className="text-[color:var(--color-ink-mute)]">(Hinglish → Devanagari)</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="text-sm text-[color:var(--color-ink-soft)]">
              <span className="hindi">डेटा आपके पास एन्क्रिप्टेड रहता है।</span> Data stays encrypted on this kiosk.
            </div>
            <div className="flex gap-2">
              <Button variant="pine" disabled={busy} onClick={() => saveAndPrint(false)}>
                <Save size={15} /> Save
              </Button>
              <Button disabled={busy} onClick={() => saveAndPrint(true)}>
                <Printer size={15} /> Save & Print PDF
              </Button>
            </div>
          </div>
        </div>

        {/* preview */}
        <div className="xl:sticky xl:top-6 xl:self-start">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-[color:var(--color-ink-mute)]">Live preview · what prints</h2>
            {savedId && <Badge tone="pine">saved</Badge>}
          </div>
          <PdfPreview src={`/api/forms/${form.code}/template`} placements={form.fieldMap.placements} values={values} />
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
            <Field label="Customer phone" labelHi="ग्राहक फ़ोन" required hint="10-digit Indian number">
              <input className="input font-mono" placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Valid for">
                <select className="input" value={days} onChange={(e) => setDays(Number(e.target.value))}>
                  <option value={1}>1 day</option>
                  <option value={2}>2 days</option>
                  <option value={5}>5 days</option>
                  <option value={7}>7 days</option>
                  <option value={30}>30 days</option>
                </select>
              </Field>
              <Field label="Customer name (optional)">
                <input className="input hindi" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="ग्राहक का नाम" />
              </Field>
            </div>
            {shareErr && (
              <p className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">
                <AlertCircle size={14} /> {shareErr}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShareOpen(false)}>
                Cancel
              </Button>
              <Button onClick={createShareLink} disabled={busy || phone.length < 10}>
                <MessageCircle size={15} /> Create link
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
