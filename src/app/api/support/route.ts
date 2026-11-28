import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { ticketsTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { checkCsrf, getClientIp } from "@/server/csrf";
import { logAudit } from "@/server/audit";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ticketSchema = z.object({
  subject: z.string().min(3).max(120),
  message: z.string().min(5).max(4000),
});

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const rows = await db.select().from(ticketsTable).where(eq(ticketsTable.operatorId, auth.session.actorId)).orderBy(desc(ticketsTable.createdAt)).limit(50);
  return Response.json({
    ok: true,
    data: rows.map((t) => ({
      id: t.id,
      subject: t.subject,
      message: t.message,
      status: t.status,
      reply: t.reply,
      replyAt: t.replyAt,
      createdAt: t.createdAt,
    })),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const cs = checkCsrf(req);
  if (!cs.ok) return Response.json({ ok: false, error: "CSRF check failed" }, { status: 403 });

  let body: any;
  try { body = await req.json(); } catch { return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 }); }
  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) return Response.json({ ok: false, error: parsed.error.issues[0].message }, { status: 400 });

  const id = `tkt_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  await db.insert(ticketsTable).values({
    id,
    operatorId: auth.session.actorId,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });
  await logAudit("ticket.create", { actorType: "operator", actorId: auth.session.actorId, ip: getClientIp(req) });
  return Response.json({ ok: true, data: { id } });
}
