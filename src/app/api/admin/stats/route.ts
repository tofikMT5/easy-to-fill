import { NextRequest } from "next/server";
import { desc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { operatorsTable, submissionsTable, sharesTable, ticketsTable, formsTable, auditTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { CATEGORIES } from "@/server/catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, "admin");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });

  const [ops, subs, shares, tickets, forms] = await Promise.all([
    db.select().from(operatorsTable),
    db.select().from(submissionsTable),
    db.select().from(sharesTable),
    db.select().from(ticketsTable),
    db.select().from(formsTable),
  ]);

  const since = new Date(Date.now() - 7 * 86400_000);
  const recentSubs = subs.filter((s) => s.submittedAt >= since);
  const byDay: Record<string, number> = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000);
    byDay[d.toISOString().slice(0, 10)] = 0;
  }
  for (const s of recentSubs) {
    const key = s.submittedAt.toISOString().slice(0, 10);
    if (key in byDay) byDay[key]++;
  }

  const formByCode = new Map(forms.map((f) => [f.code, f]));
  const byForm: Record<string, number> = {};
  for (const s of subs) byForm[s.formCode] = (byForm[s.formCode] ?? 0) + 1;
  const topForms = Object.entries(byForm)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([code, n]) => ({ code, title: formByCode.get(code)?.title ?? code, count: n }));

  const byCategory: Record<string, number> = {};
  for (const f of forms) byCategory[f.category] = (byCategory[f.category] ?? 0) + 1;

  const recentAudit = await db.select().from(auditTable).orderBy(desc(auditTable.createdAt)).limit(12);

  return Response.json({
    ok: true,
    data: {
      operators: ops.length,
      activeOperators: ops.filter((o) => o.isActive).length,
      submissions: subs.length,
      submissionsLast7: recentSubs.length,
      shares: shares.length,
      sharesActive: shares.filter((s) => !s.revokedAt && !s.usedAt && s.expiresAt > new Date()).length,
      ticketsOpen: tickets.filter((t) => t.status === "open").length,
      ticketsAnswered: tickets.filter((t) => t.status === "answered").length,
      forms: forms.length,
      published: forms.filter((f) => f.published).length,
      byDay: Object.entries(byDay).map(([day, count]) => ({ day, count })),
      byCategory: CATEGORIES.map((c) => ({ slug: c.slug, hi: c.hi, en: c.en, count: byCategory[c.slug] ?? 0 })),
      topForms,
      recentAudit: recentAudit.map((a) => ({ id: a.id, action: a.action, actorType: a.actorType, meta: a.meta, createdAt: a.createdAt, ip: a.ip })),
    },
  });
}
