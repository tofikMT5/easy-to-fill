import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sharesTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { checkCsrf, getClientIp } from "@/server/csrf";
import { logAudit } from "@/server/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const cs = checkCsrf(req);
  if (!cs.ok) return Response.json({ ok: false, error: "CSRF check failed" }, { status: 403 });
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });

  let body: any = {};
  try { body = await req.json(); } catch { body = {}; }
  if (body?.op !== "revoke") return Response.json({ ok: false, error: "Unknown operation" }, { status: 400 });

  const rows = await db.select().from(sharesTable).where(eq(sharesTable.id, id)).limit(1);
  const share = rows[0];
  if (!share || share.operatorId !== auth.session.actorId) return Response.json({ ok: false, error: "Not found" }, { status: 404 });

  if (!share.revokedAt) {
    await db.update(sharesTable).set({ revokedAt: new Date() }).where(eq(sharesTable.id, id));
    await logAudit("share.revoke", { actorType: "operator", actorId: auth.session.actorId, ip: getClientIp(req), meta: { formCode: share.formCode } });
  }
  return Response.json({ ok: true, data: { id } });
}
