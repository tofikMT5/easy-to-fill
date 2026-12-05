"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Archive,
  Inbox,
  Library,
  ShieldCheck,
  Plus,
  Upload,
  ArrowRight,
  Sparkles,
  Activity,
  MessageCircle,
} from "lucide-react";
import { api, timeAgo } from "@/lib/api";
import { Spinner } from "@/components/ui";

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
  recentAudit: { id: number; action: string; actorType: string; meta: any; createdAt: Date; ip: string }[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api<Stats>("/api/admin/stats").then(setStats).catch((e) => setErr(e.message));
  }, []);

  if (err) {
    return (
      <div className="clay-card p-6 text-sm font-bold text-red-700">
        {err}
      </div>
    );
  }
  if (!stats) {
    return (
      <div className="clay-card p-10">
        <Spinner label="Loading platform overview…" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 anim-fade-up">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#34261f]">
            Admin Dashboard
          </h1>
          <p className="text-xs font-medium text-[#7b6c61]">
            Rajasthan eMitra · Platform Overview & Tenant Controls
          </p>
        </div>
        <span className="clay-pill-badge inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-[#2f5e4d]">
          <ShieldCheck size={14} />
          <span>Zero-Knowledge Encrypted Storage</span>
        </span>
      </div>

      {/* Peach 3D Hero Banner */}
      <section className="clay-hero-peach p-6 sm:p-7 anim-fade-up" style={{ animationDelay: "50ms" }}>
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-extrabold text-[#8c4729]">
              <Sparkles size={12} />
              <span>Rajasthan eMitra Control Center</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#3b251b]">
              Welcome back, Super Admin! <span className="anim-wave">👋</span>
            </h2>
            <p className="text-sm font-medium text-[#6e4b3c]">
              Manage e-Mitra operators, view operator credentials, or upload & auto-scan new PDF forms in one click.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href="/admin/forms" className="clay-btn-coral flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm">
              <Upload size={15} />
              <span>Import PDF Form</span>
            </a>
            <a href="/admin/operators" className="clay-btn-teal flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm">
              <Plus size={15} />
              <span>Manage Operators</span>
            </a>
          </div>
        </div>
      </section>

      {/* Clean 4 Pastel 3D Stat Cards Only */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4 anim-fade-up" style={{ animationDelay: "110ms" }}>
        <a href="/admin/operators" className="clay-stat-sage clay-card-hover block p-5">
          <div className="clay-icon-3d mb-3 grid h-11 w-11 place-items-center bg-gradient-to-br from-[#6da594] to-[#4e8575] text-white">
            <Users size={20} />
          </div>
          <p className="text-xs font-bold text-[#52655d]">Operators</p>
          <p className="mt-0.5 text-2xl font-extrabold text-[#2a3832]">{stats.operators}</p>
          <p className="mt-1 text-[11px] font-semibold text-[#3f7a5c]">{stats.activeOperators} active kiosks</p>
        </a>

        <a href="/admin/forms" className="clay-stat-peach clay-card-hover block p-5">
          <div className="clay-icon-3d mb-3 grid h-11 w-11 place-items-center bg-gradient-to-br from-[#f6936a] to-[#e26c40] text-white">
            <Library size={20} />
          </div>
          <p className="text-xs font-bold text-[#755346]">Forms Published</p>
          <p className="mt-0.5 text-2xl font-extrabold text-[#3d241b]">
            {stats.published} <span className="text-sm font-bold opacity-60">/ {stats.forms}</span>
          </p>
          <p className="mt-1 text-[11px] font-semibold text-[#b85630]">Live for kiosks</p>
        </a>

        <div className="clay-stat-butter p-5">
          <div className="clay-icon-3d mb-3 grid h-11 w-11 place-items-center bg-gradient-to-br from-[#f2c35a] to-[#d99d26] text-white">
            <Archive size={20} />
          </div>
          <p className="text-xs font-bold text-[#756137]">Forms Filled</p>
          <p className="mt-0.5 text-2xl font-extrabold text-[#3b2f16]">{stats.submissions}</p>
          <p className="mt-1 text-[11px] font-semibold text-[#9a721a]">
            {stats.submissionsLast7} this week · {stats.sharesActive} WA links
          </p>
        </div>

        <a href="/admin/tickets" className="clay-stat-sky clay-card-hover block p-5">
          <div className="clay-icon-3d mb-3 grid h-11 w-11 place-items-center bg-gradient-to-br from-[#83a9d6] to-[#5a82b4] text-white">
            <Inbox size={20} />
          </div>
          <p className="text-xs font-bold text-[#495e78]">Open Tickets</p>
          <p className="mt-0.5 text-2xl font-extrabold text-[#223247]">{stats.ticketsOpen}</p>
          <p className="mt-1 text-[11px] font-semibold text-[#476d9c]">{stats.ticketsAnswered} answered</p>
        </a>
      </section>

      {/* Functional Quick Actions + Recent System Activity */}
      <div className="grid gap-6 lg:grid-cols-2 anim-fade-up" style={{ animationDelay: "170ms" }}>
        {/* Functional Admin Quick Tools */}
        <section className="clay-card p-6 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-[#34261f]">Quick Admin Tools</h2>
            <p className="text-xs font-medium text-[#7b6c61]">1-click platform operations</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <a href="/admin/forms" className="clay-stat-peach flex items-center justify-between p-4 transition hover:-translate-y-0.5">
              <div>
                <p className="text-sm font-extrabold text-[#3d241b]">Auto-Import PDF</p>
                <p className="text-[11px] font-semibold text-[#7f5343]">Upload & auto-scan form</p>
              </div>
              <ArrowRight size={16} className="text-[#c55a30]" />
            </a>

            <a href="/admin/operators" className="clay-stat-sage flex items-center justify-between p-4 transition hover:-translate-y-0.5">
              <div>
                <p className="text-sm font-extrabold text-[#243831]">Operator Keys</p>
                <p className="text-[11px] font-semibold text-[#47665b]">View & reset passwords</p>
              </div>
              <ArrowRight size={16} className="text-[#3f7a5c]" />
            </a>

            <a href="/admin/tickets" className="clay-stat-sky flex items-center justify-between p-4 transition hover:-translate-y-0.5">
              <div>
                <p className="text-sm font-extrabold text-[#223247]">Support Inbox</p>
                <p className="text-[11px] font-semibold text-[#476d9c]">{stats.ticketsOpen} awaiting reply</p>
              </div>
              <ArrowRight size={16} className="text-[#476d9c]" />
            </a>

            <a href="/admin/crm" className="clay-stat-butter flex items-center justify-between p-4 transition hover:-translate-y-0.5">
              <div>
                <p className="text-sm font-extrabold text-[#3b2f16]">Client CRM & Excel</p>
                <p className="text-[11px] font-semibold text-[#9a721a]">Names, numbers & .xlsx export</p>
              </div>
              <ArrowRight size={16} className="text-[#9a721a]" />
            </a>
          </div>
        </section>

        {/* Compact Recent Activity */}
        <section className="clay-card overflow-hidden p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity size={17} className="text-[#e26c40]" />
              <h2 className="text-base font-extrabold text-[#34261f]">Recent Activity</h2>
            </div>
            <a href="/admin/security" className="text-xs font-bold text-[#c45b30] hover:underline">
              View all →
            </a>
          </div>

          {stats.recentAudit.length === 0 ? (
            <p className="text-sm text-[#7b6c61]">No activity yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.recentAudit.slice(0, 5).map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#fbf6ee] px-3.5 py-2.5 text-xs border border-[#efe5d4]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="rounded-full bg-[#eaf1ec] px-2.5 py-0.5 font-mono font-bold text-[#2f5e4d]">
                      {a.action}
                    </span>
                    <span className="truncate font-semibold text-[#6b5d54]">{a.actorType}</span>
                  </div>
                  <span className="shrink-0 font-medium text-[#8a7a6e]">{timeAgo(a.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
