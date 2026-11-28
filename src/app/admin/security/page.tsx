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

  if (err) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-[color:var(--color-error)]">{err}</p>;
  if (!rows) return <Spinner label="Loading security log…" />;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <ShieldCheck size={22} className="text-[color:var(--color-pine)]" /> Security log
          </h1>
          <p className="mt-1 text-sm text-[color:var(--color-ink-mute)]">
            {rows.length} recent events · IP + action only, no personal data, no form contents
          </p>
        </div>
        <input
          className="input w-56"
          placeholder="Filter action / IP…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="card overflow-hidden">
        <table className="tbl">
          <thead>
            <tr>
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

      <div className="card p-4 text-xs leading-relaxed text-[color:var(--color-ink-mute)]">
        <b className="text-[color:var(--color-ink-soft)]">Model:</b> bcrypt cost 12 · sessions are SHA-256 hashed 256-bit tokens (HttpOnly, SameSite=Lax, 12 h TTL) ·
        login rate limit 10 / 5 min · lock after 5 failures (15 min) · CSRF via X-Requested-With + origin check ·
        submissions AES-256-GCM at rest · share tokens single-use · this log never contains form values.
      </div>
    </div>
  );
}
