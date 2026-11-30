"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Library, Archive, MessageCircle, FileCheck2, Plus, Printer, Send } from "lucide-react";
import { api, timeAgo } from "@/lib/api";
import type { SubmissionSummary, ShareInfo, FormSummary } from "@/lib/types";
import { StatCard, Spinner, Badge, Button, EmptyState } from "@/components/ui";

export default function OperatorDashboard() {
  const router = useRouter();
  const [subs, setSubs] = useState<SubmissionSummary[] | null>(null);
  const [shares, setShares] = useState<ShareInfo[]>([]);
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<SubmissionSummary[]>("/api/submissions").catch((e) => { setErr(e.message); return []; }),
      api<ShareInfo[]>("/api/shares").catch(() => []),
      api<{ forms: FormSummary[] }>("/api/forms").then((d) => d.forms).catch(() => []),
    ]).then(([s, sh, f]) => {
      setSubs(s);
      setShares(sh);
      setForms(f);
    });
  }, []);

  if (!subs) return <Spinner label="Loading dashboard…" />;

  const activeShares = shares.filter((s) => s.status === "active").length;
  const printed = subs.filter((s) => s.printedAt).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Namaste 👋</h1>
          <p className="hindi mt-1 text-sm text-[color:var(--color-ink-mute)]">आज कौन सा फ़ॉर्म भरना है?</p>
        </div>
        <Button onClick={() => router.push("/operator/forms")}>
          <Plus size={16} /> New form
        </Button>
      </div>

      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Fillable forms" value={forms.length} icon={<Library size={20} />} tone="pine" />
        <StatCard label="Saved forms" value={subs.length} icon={<Archive size={20} />} />
        <StatCard label="Printed" value={printed} icon={<Printer size={20} />} tone="saffron" />
        <StatCard label="Active links" value={activeShares} icon={<MessageCircle size={20} />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* recent submissions */}
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[color:var(--color-line)] px-5 py-3.5">
            <h2 className="text-sm font-bold uppercase tracking-wide">Recent forms</h2>
            <a href="/operator/saved" className="text-xs font-semibold text-[color:var(--color-saffron-deep)] hover:underline">View all →</a>
          </div>
          {subs.length === 0 ? (
            <EmptyState
              icon={<FileCheck2 size={26} />}
              title="No forms filled yet"
              sub="Pick a form from the library to fill on screen — it will appear here once saved."
              action={<Button onClick={() => router.push("/operator/forms")}>Open form library</Button>}
            />
          ) : (
            <ul className="divide-y divide-[#f0ead9]">
              {subs.slice(0, 8).map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[color:var(--color-pine-soft)] text-xs font-bold text-[color:var(--color-pine)]">
                    {s.formCode}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {s.customerName || "Unnamed"}
                      {s.mobileLast4 && <span className="ml-1.5 font-mono text-xs text-[color:var(--color-ink-mute)]">·•{s.mobileLast4}</span>}
                    </p>
                    <p className="text-xs text-[color:var(--color-ink-mute)]">{timeAgo(s.submittedAt)} · form {s.formCode}</p>
                  </div>
                  {s.source === "customer" ? <Badge tone="info">customer</Badge> : <Badge tone="gray">kiosk</Badge>}
                  <a href={`/api/submissions/${s.id}/pdf`} target="_blank" rel="noreferrer" className="rounded-md p-1.5 text-[color:var(--color-ink-mute)] hover:bg-[color:var(--color-cream)]" title="Print PDF">
                    <Printer size={16} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* quick fill */}
        <section className="card overflow-hidden self-start">
          <div className="border-b border-[color:var(--color-line)] px-5 py-3.5">
            <h2 className="text-sm font-bold uppercase tracking-wide">Quick fill</h2>
          </div>
          <ul className="divide-y divide-[#f0ead9]">
            {forms.slice(0, 7).map((f) => {
              const formUrl =
                f.code === "1-a"
                  ? "/operator/income-certificate"
                  : f.code === "2-a"
                  ? "/operator/caste-certificate"
                  : f.code === "2-b"
                  ? "/operator/bonafide-certificate"
                  : f.code === "8-a"
                  ? "/operator/death-certificate"
                  : f.code === "8-b"
                  ? "/operator/birth-certificate"
                  : f.code === "7-c"
                  ? "/operator/pension"
                  : `/operator/fill/${f.code}`;
              return (
                <li key={f.code}>
                  <a href={formUrl} className="flex items-center gap-3 px-5 py-3 hover:bg-[#fbf7ec]">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[color:var(--color-saffron-soft)] text-[11px] font-bold text-[color:var(--color-saffron-deep)]">
                      {f.code}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="hindi truncate text-sm font-semibold">{f.titleHi}</p>
                      <p className="truncate text-xs text-[color:var(--color-ink-mute)]">{f.title}</p>
                    </div>
                    <Send size={14} className="text-[color:var(--color-ink-mute)]" />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
