"use client";

import { useEffect, useMemo, useState } from "react";
import { Library, Search, ChevronRight, FileText } from "lucide-react";
import { api } from "@/lib/api";
import type { FormSummary } from "@/lib/types";
import { Spinner, Badge, EmptyState } from "@/components/ui";

interface Category {
  slug: string;
  hi: string;
  en: string;
  sort: number;
}

export default function FormsPage() {
  const [data, setData] = useState<{ categories: Category[]; forms: FormSummary[] } | null>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api<{ categories: Category[]; forms: FormSummary[] }>("/api/forms")
      .then(setData)
      .catch((e) => setErr(e.message));
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    return data.forms.filter((f) => {
      if (cat !== "all" && f.category !== cat) return false;
      if (!needle) return true;
      return f.title.toLowerCase().includes(needle) || f.titleHi.includes(needle) || f.code.toLowerCase().includes(needle);
    });
  }, [data, q, cat]);

  if (err) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>;
  if (!data) return <Spinner label="Loading form library…" />;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Form library</h1>
        <p className="hindi mt-1 text-sm text-[color:var(--color-ink-mute)]">
          {data.forms.length} फ़ॉर्म्स · {data.categories.length} श्रेणियाँ — सभी मूल डिपार्टमेंट टेम्पलेट पर
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--color-ink-mute)]" />
          <input className="input pl-9" placeholder="Search form / फ़ॉर्म खोजें…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {[...data.categories]
            .sort((a, b) => a.sort - b.sort)
            .map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.hi} · {c.en}
              </option>
            ))}
        </select>
      </div>

      {/* Featured Banners for Real Official Forms */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 flex flex-col justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-amber-600 text-white font-bold text-sm">
              1-a
            </div>
            <div>
              <h2 className="font-bold text-amber-950 text-sm">आय प्रमाण-पत्र (Aay Praman Patra)</h2>
              <p className="text-xs text-amber-800">मूल आधिकारिक 2-पेज प्रारूप पर आधारित वेब फ़ॉर्म</p>
            </div>
          </div>
          <a
            href="/operator/income-certificate"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition shrink-0"
          >
            फ़ॉर्म भरें व प्रिंट करें <ChevronRight size={14} />
          </a>
        </div>

        <div className="rounded-xl border border-pine-300 bg-emerald-50/70 p-4 flex flex-col justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-emerald-700 text-white font-bold text-sm">
              2-a
            </div>
            <div>
              <h2 className="font-bold text-emerald-950 text-sm">जाति प्रमाण-पत्र (Jaati Praman Patra - SC/ST)</h2>
              <p className="text-xs text-emerald-800">मूल आधिकारिक 3-पेज प्रारूप (पटवारी रिपोर्ट + गवाह + शपथ पत्र)</p>
            </div>
          </div>
          <a
            href="/operator/caste-certificate"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition shrink-0"
          >
            फ़ॉर्म भरें व प्रिंट करें <ChevronRight size={14} />
          </a>
        </div>

        <div className="rounded-xl border border-blue-300 bg-blue-50/70 p-4 flex flex-col justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-700 text-white font-bold text-sm">
              8-b
            </div>
            <div>
              <h2 className="font-bold text-blue-950 text-sm">जन्म प्रमाण-पत्र (Birth Certificate)</h2>
              <p className="text-xs text-blue-800">मूल आधिकारिक 6-पेज प्रारूप (तहसीलदार आवेदन + शपथ पत्र + गवाह + VDO/सरपंच)</p>
            </div>
          </div>
          <a
            href="/operator/birth-certificate"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition shrink-0"
          >
            फ़ॉर्म भरें व प्रिंट करें <ChevronRight size={14} />
          </a>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<FileText size={26} />}
            title={data.forms.length === 0 ? "सभी डमी फ़ॉर्म्स हटा दिए गए हैं" : "No matching forms"}
            sub={
              data.forms.length === 0
                ? "पुराने 36 डमी फ़ॉर्म्स हटा दिए गए हैं। अब आपकी आवश्यकता के अनुसार वास्तविक सरकारी फ़ॉर्म्स जोड़े जाएँगे।"
                : "Try a different search or category."
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((f) => {
            const formUrl =
              f.code === "1-a"
                ? "/operator/income-certificate"
                : f.code === "2-a"
                ? "/operator/caste-certificate"
                : f.code === "8-b"
                ? "/operator/birth-certificate"
                : `/operator/fill/${f.code}`;
            return (
              <a key={f.code} href={formUrl} className="card group flex flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="flex items-start justify-between gap-2">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-[color:var(--color-pine)] text-sm font-bold text-white">
                  {f.code}
                </div>
                <Badge tone="saffron">{f.categoryHi}</Badge>
              </div>
              <div>
                <h3 className="hindi text-[15px] font-bold leading-snug">{f.titleHi}</h3>
                <p className="mt-0.5 line-clamp-2 text-[13px] text-[color:var(--color-ink-mute)]">{f.title}</p>
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-[color:var(--color-line)] pt-3 text-xs text-[color:var(--color-ink-mute)]">
                <span>
                  {f.fieldCount} fields · {f.pageCount} page
                </span>
                <span className="flex items-center gap-1 font-bold text-[color:var(--color-saffron-deep)] opacity-0 transition group-hover:opacity-100">
                  Fill now <ChevronRight size={14} />
                </span>
              </div>
            </a>
          );
        })}
        </div>
      )}
    </div>
  );
}
