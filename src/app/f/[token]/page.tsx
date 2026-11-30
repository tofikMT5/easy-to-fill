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
  const [docWidth, setDocWidth] = useState(720);
  const [activePlacement, setActivePlacement] = useState<any>(null);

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

      <div className="mx-auto mt-6 max-w-4xl px-4">
        {submitted ? (
          <div className="card p-8 text-center max-w-md mx-auto my-12">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-green-100 text-[color:var(--color-success)]">
              <CheckCircle2 size={28} />
            </div>
            <h1 className="hindi mt-4 text-xl font-bold">धन्यवाद! फ़ॉर्म जमा हो गया</h1>
            <p className="mt-2 text-sm text-[color:var(--color-ink-mute)]">
              Your form was saved at <b>{data.shopName}</b>. You can now visit the kiosk to print it.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            {/* Top helper instructions */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 w-full max-w-3xl rounded-xl border border-[color:var(--color-line)] bg-white px-4 py-3 shadow-xs">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-pine)]">
                  <span className="hindi normal-case font-bold">सीधे दस्तावेज़ पर भरें</span> · Direct on-document filling
                </p>
                <p className="hindi text-xs text-[color:var(--color-ink-mute)]">
                  दस्तावेज़ में बने खाली खानों पर क्लिक करें और टाइप करें।
                </p>
              </div>
              <button
                className="btn btn-primary !py-2 !px-5 text-sm shadow-sm"
                onClick={submit}
                disabled={busy}
              >
                {busy ? "Submitting…" : (
                  <span className="flex items-center gap-1.5">
                    <Send size={15} />
                    <span className="hindi">फ़ॉर्म जमा करें</span> · Submit
                  </span>
                )}
              </button>
            </div>

            {/* Document Interactive Canvas Container */}
            <div className="w-full flex justify-center overflow-x-auto pb-8">
              <PdfPreview
                src={`/api/forms/${data.formCode}/template`}
                placements={data.fieldMap.placements}
                values={values}
                width={docWidth}
                interactive={true}
                onChange={setVal}
                errors={errors}
                renderAllPages={true}
                onFocusPlacement={(p: any) => setActivePlacement(p)}
              />
            </div>

            {/* Floating Hinglish-to-Devanagari Transliteration Suggestion */}
            {activePlacement &&
              activePlacement.language === "hi" &&
              values[activePlacement.key] &&
              !/[\u0900-\u097F]/.test(values[activePlacement.key]) &&
              activePlacement.type !== "comb" &&
              activePlacement.type !== "date" &&
              activePlacement.type !== "checkbox" && (
                <div className="no-print fixed bottom-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50/95 px-4 py-2 shadow-lg backdrop-blur">
                  <span className="text-xs text-amber-900 font-medium">हिंदी सुझाव:</span>
                  <button
                    type="button"
                    onClick={() => {
                      const t = transliterate(values[activePlacement.key]);
                      if (t) setVal(activePlacement.key, t);
                    }}
                    className="flex items-center gap-1.5 rounded-full bg-amber-600 px-3 py-0.5 text-xs font-bold text-white shadow-xs hover:bg-amber-700 transition"
                  >
                    <Send size={11} />
                    <span className="hindi">{transliterate(values[activePlacement.key])}</span>
                  </button>
                </div>
              )}

            {/* Bottom sticky submit bar */}
            <div className="sticky bottom-4 z-20 w-full max-w-md mt-4">
              <button
                className="btn btn-primary w-full !py-3.5 text-base shadow-xl"
                onClick={submit}
                disabled={busy}
              >
                {busy ? "Submitting…" : (
                  <span className="flex items-center justify-center gap-2">
                    <Send size={17} />
                    <span className="hindi">फ़ॉर्म जमा करें</span> · Submit Form
                  </span>
                )}
              </button>
              <p className="mt-2 text-center text-[11px] text-[color:var(--color-ink-mute)]">
                One-time link · Data securely sent to {data.shopName}
              </p>
            </div>
          </div>
        )}
      </div>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} kind="error" />}
    </div>
  );
}
