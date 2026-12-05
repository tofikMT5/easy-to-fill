"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, RefreshCw } from "lucide-react";
import { api, formatDateTime } from "@/lib/api";
import { Spinner, Button, Badge } from "@/components/ui";

interface AuditRow {
  id: number;
  action: string;
  actorType: string;
  actorId: string | null;
  meta: Record<string, any> | null;
  ip: string | null;
  createdAt: Date;
}

function toneFor(action: string): "pine" | "warn" | "err" | "gray" | "info" {
  if (action.includes("fail") || action.includes("lock")) return "err";
  if (action.includes("password")) return "warn";
  if (action.includes("login")) return "info";
  if (action.includes("share") || action.includes("ticket")) return "pine";
  return "gray";
}

export default function SecurityPage() {
  const [rows, setRows] = useState<AuditRow[] | null>(null);
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api<{ audit: AuditRow[] }>("/api/admin/audit").then((d) => setRows(d.audit)).catch((e) => setErr(e.message));
  }, []);

  const filtered = (rows ?? []).filter((r) => {
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    return r.action.includes(needle) || r.actorType.includes(needle) || (r.ip ?? "").includes(needle) || (r.actorId ?? "").includes(needle);
  });

  if (err) return <div className="clay-card p-6 text-sm font-bold text-red-700">{err}</div>;
  if (!rows) return <div className="clay-card p-10"><Spinner label="Loading security log…" /></div>;

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3 anim-fade-up">
        <div>
          <h1 className="flex items-center gap-2 text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#34261f]">
            <ShieldCheck size={24} className="text-[#4e8575]" /> Security log
          </h1>
          <p className="text-xs font-medium text-[#7b6c61]">
            {rows.length} recent events · IP + action only, no personal data, no form contents
          </p>
        </div>
        <div className="clay-input-pill px-4 py-2">
          <input
            className="w-56 bg-transparent text-sm font-medium outline-none"
            placeholder="Filter action / IP…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div className="clay-card overflow-hidden p-2 sm:p-3 anim-fade-up" style={{ animationDelay: "60ms" }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr className="!bg-transparent">
                <th>Time</th>
                <th>Action</th>
                <th>Actor</th>
                <th>Details</th>
                <th>IP</th>
              </tr>
            </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap text-sm text-[color:var(--color-ink-mute)]">{formatDateTime(r.createdAt)}</td>
                <td>
                  <Badge tone={toneFor(r.action)}>
                    <span className="font-mono">{r.action}</span>
                  </Badge>
                </td>
                <td className="text-sm">
                  {r.actorType}
                  {r.actorId && <span className="ml-1 font-mono text-[11px] text-[color:var(--color-ink-mute)]">{r.actorId.slice(0, 8)}</span>}
                </td>
                <td className="max-w-[280px] truncate text-xs text-[color:var(--color-ink-mute)]">
                  {r.meta ? Object.entries(r.meta).map(([k, v]) => `${k}=${v}`).join(", ") : ""}
                </td>
                <td className="font-mono text-xs text-[color:var(--color-ink-mute)]">{r.ip ?? "—"}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-[color:var(--color-ink-mute)]">
                  No events match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>

      <div className="clay-stat-sage p-4 text-xs leading-relaxed text-[#42574d]">
        <b className="text-[color:var(--color-ink-soft)]">Model:</b> bcrypt cost 12 · sessions are SHA-256 hashed 256-bit tokens (HttpOnly, SameSite=Lax, 12 h TTL) ·
        login rate limit 10 / 5 min · lock after 5 failures (15 min) · CSRF via X-Requested-With + origin check ·
        submissions AES-256-GCM at rest · share tokens single-use · this log never contains form values.
      </div>
    </div>
  );
}
