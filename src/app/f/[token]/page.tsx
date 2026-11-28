"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Landmark, Send, CheckCircle2, AlertCircle, Clock, MessageCircle } from "lucide-react";
import { api } from "@/lib/api";
import type { FieldMap, UIField } from "@/lib/types";
import { groupFields, groupTitle } from "@/lib/render";
import { transliterate } from "@/lib/transliterate";
import { Spinner, Badge, Button, Field, Toast } from "@/components/ui";
import PdfPreview from "@/components/PdfPreview";

interface ShareDetail {
  formCode: string;
  title: string;
  titleHi: string;
  categoryHi: string;
  shopName: string;
  customerName: string;
  expiresAt: Date;
  pageCount: number;
  fieldMap: FieldMap;
  uiFields: UIField[];
}

function initialValues(fields: UIField[]): Record<string, string> {
  const v: Record<string, string> = {};
  for (const f of fields) v[f.key] = f.type === "checkbox" ? "false" : f.defaultValue ?? "";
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
    if (f.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(val) && !/^\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4}$/.test(val)) errs[f.key] = "Date in DD/MM/YYYY";
    if (f.type === "comb" && f.combCells && val.replace(/[^0-9a-zA-Z]/g, "").length !== f.combCells) errs[f.key] = `Exactly ${f.combCells} ${f.combFormat === "alnum" ? "characters" : "digits"}`;
  }
  return errs;
}

export default function PublicFillPage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<ShareDetail | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "dead">("loading");
  const [deadCode, setDeadCode] = useState<string>("invalid");
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    api<ShareDetail>(`/api/public/share/${token}`)
      .then((d) => {
        setData(d);
        setValues(initialValues(d.uiFields));
        setStatus("ok");
      })
      .catch((e) => {
        setDeadCode(e.status === 410 ? (e.message as string) : "invalid");
        setStatus("dead");
      });
  }, [token]);

  const groups = useMemo(() => (data ? groupFields(data.uiFields) : []), [data]);

  function setVal(key: string, v: string) {
    setValues((prev) => ({ ...prev, [key]: v }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const n = { ...prev };
      delete n[key];
      return n;
    });
  }

  async function submit() {
    if (!data) return;
    setBusy(true);
    try {
      const errs = validate(data.uiFields, values);
      setErrors(errs);
      if (Object.keys(errs).length) {
        setToast("Some fields need attention");
        return;
      }
      await api(`/api/public/share/${token}`, { body: { values, customerName: values.name ?? data.customerName } });
      setSubmitted(true);
    } catch (e: any) {
      setToast(e.message ?? "Submission failed");
    } finally {
      setBusy(false);
    }
  }

  if (status === "loading")
    return (
      <div className="grid min-h-screen place-items-center bg-paper">
        <Spinner label="Loading form…" />
      </div>
    );

  if (status === "dead") {
    const map: Record<string, { title: string; sub: string; icon: any }> = {
      expired: { title: "This link has expired", sub: "पुनः उपयोग हेतु कृपया अपने ई-मित्र केंद्र से नया लिंक माँगें।", icon: Clock },
      used: { title: "This link has already been used", sub: "फ़ॉर्म पहले से भर चुका है। किसी और फ़ॉर्म के लिए नया लिंक बनवाएँ।", icon: CheckCircle2 },
      revoked: { title: "This link was revoked", sub: "कृपया केंद्र से नया लिंक प्राप्त करें।", icon: AlertCircle },
      invalid: { title: "Link not found", sub: "यह लिंक सही नहीं है या हटा दिया गया है।", icon: AlertCircle },
    };
    const info = map[deadCode] ?? map.invalid;
    const Icon = info.icon;
    return (
      <div className="grid min-h-screen place-items-center bg-paper p-6">
        <div className="card max-w-md p-8 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#fdf3e4] text-[#92550a]">
            <Icon size={26} />
          </div>
          <h1 className="mt-4 text-xl font-bold">{info.title}</h1>
          <p className="hindi mt-2 text-sm text-[color:var(--color-ink-mute)]">{info.sub}</p>
          <div className="mt-6 flex justify-center">
            <a href="https://wa.me/" target="_blank" rel="noreferrer" className="btn btn-soft">
              <MessageCircle size={15} /> Contact kiosk on WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-paper pb-16">
      {/* header */}
      <header className="card-pine px-6 py-5 lg:rounded-b-3xl">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-[color:var(--color-saffron)]">
            <Landmark size={20} color="#fff" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#f3efe2]">
              {data.titleHi} <span className="mx-1 opacity-50">·</span> <span className="text-[#f0b368]">{data.title}</span>
            </p>
            <p className="hindi text-xs text-[#c8b995]">
              भेजने वाला: {data.shopName} · एक बार भरने पर लिंक बंद · {new Date(data.expiresAt).toLocaleDateString("en-IN")} तक मान्य
            </p>
          </div>
          <Badge tone="saffron">{data.formCode}</Badge>
        </div>
      </header>

      <div className="mx-auto mt-8 grid max-w-5xl gap-8 px-4 xl:grid-cols-2">
        {/* inputs */}
        <div className="space-y-5">
          {submitted ? (
            <div className="card p-8 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-green-100 text-[color:var(--color-success)]">
                <CheckCircle2 size={28} />
              </div>
              <h1 className="hindi mt-4 text-xl font-bold">धन्यवाद! फ़ॉर्म जमा हो गया</h1>
              <p className="mt-2 text-sm text-[color:var(--color-ink-mute)]">
                Your form was saved at <b>{data.shopName}</b>. You can now print it there.
              </p>
            </div>
          ) : (
            <>
              <div className="card p-5">
                <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-[color:var(--color-pine)]">
                  <span className="hindi text-sm normal-case tracking-normal">फ़ॉर्म भरें</span> · Fill the form
                </h2>
                {groups.map((g) => (
                  <div key={g.group} className="mb-5 last:mb-0">
                    <p className="hindi mb-3 border-b border-[color:var(--color-line)] pb-1 text-sm font-bold text-[color:var(--color-ink-soft)]">{groupTitle(g.group)}</p>
                    <div className="space-y-4">
                      {g.fields.map((f) => {
                        const val = values[f.key] ?? "";
                        const wide = f.type === "textarea" || f.labelHi.length > 16;
                        const hint =
                          f.language === "hi" && val && !/[\u0900-\u097F]/.test(val) && f.type !== "comb" && f.type !== "date"
                            ? transliterate(val)
                            : null;
                        const showHint = hint && hint !== val ? hint : null;
                        return (
                          <div key={f.key} className={wide ? "" : "sm:max-w-md"}>
                            <Field label={f.label} labelHi={f.labelHi} required={f.required} error={errors[f.key]}>
                              {f.type === "checkbox" ? (
                                <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[color:var(--color-line)] bg-white px-3 py-2.5">
                                  <input type="checkbox" className="h-4 w-4 accent-[color:var(--color-pine)]" checked={val === "true"} onChange={(e) => setVal(f.key, e.target.checked ? "true" : "false")} />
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
                                <input className="input font-mono" placeholder="DD/MM/YYYY" inputMode="numeric" value={val} onChange={(e) => setVal(f.key, e.target.value)} aria-invalid={!!errors[f.key]} />
                              ) : f.type === "comb" ? (
                                <input
                                  className="input tracking-[0.35em]"
                                  placeholder={"•".repeat(f.combCells ?? 10)}
                                  maxLength={f.combCells ?? 12}
                                  value={val}
                                  onChange={(e) => setVal(f.key, (f.combFormat === "alnum" ? e.target.value.replace(/[^0-9a-zA-Z]/g, "") : e.target.value.replace(/[^0-9]/g, "")).slice(0, f.combCells ?? 12))}
                                  aria-invalid={!!errors[f.key]}
                                />
                              ) : f.type === "textarea" ? (
                                <textarea className="input hindi min-h-[90px]" rows={3} value={val} onChange={(e) => setVal(f.key, e.target.value)} aria-invalid={!!errors[f.key]} />
                              ) : (
                                <input className={`input ${f.language === "hi" ? "hindi" : ""}`} value={val} onChange={(e) => setVal(f.key, e.target.value)} aria-invalid={!!errors[f.key]} />
                              )}
                            </Field>
                            {showHint && (
                              <button onClick={() => setVal(f.key, showHint)} className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[color:var(--color-saffron-deep)] hover:underline" title="Insert Devanagari spelling">
                                <Send size={11} />
                                <span className="hindi">{showHint}</span>
                                <span className="text-[color:var(--color-ink-mute)]">(Hinglish → Devanagari)</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="sticky bottom-3 z-10">
                <button className="btn btn-primary w-full !py-3.5 text-base shadow-xl" onClick={submit} disabled={busy}>
                  {busy ? "Submitting…" : <span className="flex items-center gap-2"><Send size={17} /> <span className="hindi">फ़ॉर्म जमा करें</span> · Submit</span>}
                </button>
                <p className="mt-2 text-center text-[11px] text-[color:var(--color-ink-mute)]">One-time link · data encrypted on the kiosk · only {data.shopName} receives it</p>
              </div>
            </>
          )}
        </div>

        {/* preview */}
        <div className="hidden xl:block">
          <div className="sticky top-4">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-[color:var(--color-ink-mute)]">Preview · how it will print</h2>
            <PdfPreview src={`/api/forms/${data.formCode}/template`} placements={data.fieldMap.placements} values={values} width={470} />
          </div>
        </div>
      </div>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} kind="error" />}
    </div>
  );
}
