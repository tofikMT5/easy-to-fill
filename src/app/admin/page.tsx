"use client";

import { useEffect, useState } from "react";
import { Users, Archive, MessageCircle, Inbox, Library, CheckSquare, TrendingUp, ArrowLeft } from "lucide-react";
import { api, timeAgo } from "@/lib/api";
import { Spinner, StatCard } from "@/components/ui";

interface Stats {
  operators: number;
  activeOperators: number;
  submissions: number;
  submissionsLast7: number;
  shares: number;
  sharesActive: number;
  ticketsOpen: number;
  ticketsAnswered: number;
  forms: number;
  published: number;
  byDay: { day: string; count: number }[];
  byCategory: { slug: string; hi: string; en: string; count: number }[];
  topForms: { code: string; title: string; count: number }[];
  recentAudit: { id: number; action: string; actorType: string; meta: any; createdAt: Date; ip: string }[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api<Stats>("/api/admin/stats").then(setStats).catch((e) => setErr(e.message));
  }, []);

  if (err) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>;
  if (!stats) return <Spinner label="Loading platform stats…" />;

  const maxDay = Math.max(1, ...stats.byDay.map((d) => d.count));
  const maxCat = Math.max(1, ...stats.byCategory.map((c) => c.count));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform overview</h1>
        <p className="mt-1 text-sm text-[color:var(--color-ink-mute)]">All kiosks · usage only — never decrypted form contents</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Operators" value={`${stats.operators} (${stats.activeOperators} active)`} icon={<Users size={20} />} tone="pine" />
        <StatCard label="Forms published" value={`${stats.published} / ${stats.forms}`} icon={<Library size={20} />} />
        <StatCard label="Forms filled" value={stats.submissions} icon={<Archive size={20} />} tone="saffron" />
        <StatCard label="Open tickets" value={stats.ticketsOpen} icon={<Inbox size={20} />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
            <TrendingUp size={15} className="text-[color:var(--color-saffron-deep)]" /> Fills · last 7 days
          </h2>
          <div className="flex h-36 items-end gap-2">
            {stats.byDay.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-xs font-bold text-[color:var(--color-ink-soft)]">{d.count || ""}</span>
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-[color:var(--color-pine)] to-[#2f7a52]"
                  style={{ height: `${Math.max(4, (d.count / maxDay) * 100)}%` }}
                />
                <span className="text-[10px] text-[color:var(--color-ink-mute)]">{d.day.slice(5)}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-[color:var(--color-ink-mute)]">{stats.submissionsLast7} fills in the last week · {stats.sharesActive} active WhatsApp links</p>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
            <CheckSquare size={15} className="text-[color:var(--color-saffron-deep)]" /> Forms per category
          </h2>
          <ul className="space-y-2.5">
            {stats.byCategory.map((c) => (
              <li key={c.slug} className="flex items-center gap-3 text-sm">
                <span className="hindi w-32 shrink-0 truncate font-semibold">{c.hi}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[color:var(--color-cream)]">
                  <div className="h-full rounded-full bg-[color:var(--color-saffron)]" style={{ width: `${(c.count / maxCat) * 100}%` }} />
                </div>
                <span className="w-6 text-right font-mono text-xs font-bold">{c.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
            <MessageCircle size={15} className="text-[color:var(--color-saffron-deep)]" /> Most-filled forms
          </h2>
          {stats.topForms.length === 0 ? (
            <p className="text-sm text-[color:var(--color-ink-mute)]">No fills yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.topForms.map((f) => (
                <li key={f.code} className="flex items-center gap-3 text-sm">
                  <span className="badge badge-saffron font-mono">{f.code}</span>
                  <span className="min-w-0 flex-1 truncate">{f.title}</span>
                  <span className="font-mono text-xs font-bold">{f.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card overflow-hidden">
        <h2 className="border-b border-[color:var(--color-line)] px-5 py-3.5 text-sm font-bold uppercase tracking-wide">Recent activity</h2>
        <ul className="divide-y divide-[#f0ead9]">
          {stats.recentAudit.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
              <code className="rounded bg-[color:var(--color-cream)] px-2 py-0.5 font-mono text-xs font-semibold text-[color:var(--color-pine)]">{a.action}</code>
              <span className="text-xs text-[color:var(--color-ink-mute)]">{a.actorType}</span>
              <span className="min-w-0 flex-1 truncate text-xs text-[color:var(--color-ink-mute)]">
                {a.meta ? Object.values(a.meta).filter((v) => typeof v !== "number").join(" · ") : ""}
              </span>
              <span className="text-xs text-[color:var(--color-ink-mute)]">{timeAgo(a.createdAt)}</span>
            </li>
          ))}
          {stats.recentAudit.length === 0 && (
            <li className="px-5 py-6 text-center text-sm text-[color:var(--color-ink-mute)]">No activity yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
