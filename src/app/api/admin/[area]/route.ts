import { NextRequest } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { operatorsTable, ticketsTable, formsTable, submissionsTable, auditTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { checkCsrf, getClientIp } from "@/server/csrf";
import { logAudit } from "@/server/audit";
import { hashPassword, generateOneTimePassword, generateId } from "@/server/crypto";
import { z } from "zod";
import { validateFieldMap, fieldMapSchema } from "@/server/forms";
import { generateTemplatePdf } from "@/server/template-gen";
import { CATEGORIES } from "@/server/catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const operatorSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  phone: z.string().max(20).optional().or(z.literal("")),
  address: z.string().max(300).optional().or(z.literal("")),
  gst: z.string().max(30).optional().or(z.literal("")),
});

async function listOperators(adminId: string) {
  const ops = await db.select().from(operatorsTable).orderBy(desc(operatorsTable.createdAt));
  const subs = await db.select({ operatorId: submissionsTable.operatorId, id: submissionsTable.id }).from(submissionsTable);
  const tkts = await db.select({ operatorId: ticketsTable.operatorId, id: ticketsTable.id }).from(ticketsTable);
  const subCount = new Map<string, number>();
  const tktCount = new Map<string, number>();
  for (const s of subs) subCount.set(s.operatorId, (subCount.get(s.operatorId) ?? 0) + 1);
  for (const t of tkts) tktCount.set(t.operatorId, (tktCount.get(t.operatorId) ?? 0) + 1);

  const openByOp = new Map<string, number>();
  const openTickets = await db.select({ operatorId: ticketsTable.operatorId }).from(ticketsTable).where(eq(ticketsTable.status, "open"));
  for (const t of openTickets) openByOp.set(t.operatorId, (openByOp.get(t.operatorId) ?? 0) + 1);

  return {
    operators: ops.map((o) => ({
      id: o.id,
      name: o.name,
      email: o.email,
      phone: o.phone,
      address: o.address,
      gst: o.gst,
      isActive: o.isActive,
      mustChangePassword: o.mustChangePassword,
      lastLoginAt: o.lastLoginAt,
      createdAt: o.createdAt,
      submissions: subCount.get(o.id) ?? 0,
      tickets: tktCount.get(o.id) ?? 0,
      openTickets: openByOp.get(o.id) ?? 0,
    })),
  };
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ area: string }> }) {
  const { area } = await ctx.params;
  const auth = await requireRole(req, "admin");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const adminId = auth.session.actorId;

  if (area === "operators") {
    const { operators } = await listOperators(adminId);
    return Response.json({ ok: true, data: { operators } });
  }

  if (area === "tickets") {
    const status = req.nextUrl.searchParams.get("status");
    const rows = status
      ? await db.select().from(ticketsTable).where(eq(ticketsTable.status, status)).orderBy(desc(ticketsTable.createdAt)).limit(200)
      : await db.select().from(ticketsTable).orderBy(desc(ticketsTable.createdAt)).limit(200);
    const ops = await db.select({ id: operatorsTable.id, name: operatorsTable.name, email: operatorsTable.email }).from(operatorsTable);
    const opMap = new Map(ops.map((o) => [o.id, o]));
    return Response.json({
      ok: true,
      data: {
        tickets: rows.map((t) => ({
          id: t.id,
          subject: t.subject,
          message: t.message,
          status: t.status,
          reply: t.reply,
          replyAt: t.replyAt,
          createdAt: t.createdAt,
          operator: opMap.get(t.operatorId) ?? null,
        })),
      },
    });
  }

  if (area === "forms") {
    const rows = await db.select().from(formsTable).orderBy(desc(formsTable.sort));
    const subs = await db.select({ formCode: submissionsTable.formCode }).from(submissionsTable);
    const countByForm = new Map<string, number>();
    for (const s of subs) countByForm.set(s.formCode, (countByForm.get(s.formCode) ?? 0) + 1);
    return Response.json({
      ok: true,
      data: {
        categories: CATEGORIES,
        forms: rows.map((f) => ({
          code: f.code,
          title: f.title,
          titleHi: f.titleHi,
          category: f.category,
          categoryHi: f.categoryHi,
          published: f.published,
          pageCount: f.pageCount,
          templateExists: f.templateExists,
          fieldCount: f.fieldMap && Array.isArray((f.fieldMap as any).placements) ? (f.fieldMap as any).placements.length : 0,
          submissions: countByForm.get(f.code) ?? 0,
          updatedAt: f.updatedAt,
        })),
      },
    });
  }

  if (area === "audit") {
    const rows = await db.select().from(auditTable).orderBy(desc(auditTable.createdAt)).limit(200);
    return Response.json({
      ok: true,
      data: {
        audit: rows.map((a) => ({ id: a.id, action: a.action, actorType: a.actorType, actorId: a.actorId, meta: a.meta, ip: a.ip, createdAt: a.createdAt })),
      },
    });
  }

  return Response.json({ ok: false, error: "Unknown area" }, { status: 404 });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ area: string }> }) {
  const { area } = await ctx.params;
  const auth = await requireRole(req, "admin");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const adminId = auth.session.actorId;
  const cs = checkCsrf(req);
  if (!cs.ok) return Response.json({ ok: false, error: "CSRF check failed" }, { status: 403 });
  const ip = getClientIp(req);

  let body: any;
  try { body = await req.json(); } catch { return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 }); }

  if (area === "operators") {
    const parsed = operatorSchema.safeParse(body);
    if (!parsed.success) return Response.json({ ok: false, error: parsed.error.issues[0].message }, { status: 400 });
    const email = parsed.data.email.toLowerCase();
    const existing = await db.select().from(operatorsTable).where(eq(operatorsTable.email, email)).limit(1);
    if (existing[0]) return Response.json({ ok: false, error: "An operator with this email already exists" }, { status: 409 });

    const password = generateOneTimePassword(14);
    const passwordHash = await hashPassword(password);
    const id = generateId();
    await db.insert(operatorsTable).values({
      id,
      name: parsed.data.name,
      email,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      gst: parsed.data.gst || null,
      passwordHash,
      mustChangePassword: true,
    });
    await logAudit("operator.create", { actorType: "admin", actorId: adminId, ip, meta: { operatorId: id } });
    return Response.json({ ok: true, data: { id, email, password } });
  }

  if (area === "forms" && body?.op === "publish") {
    const code = String(body?.code ?? "");
    const forms = await db.select().from(formsTable).where(eq(formsTable.code, code)).limit(1);
    const form = forms[0];
    if (!form) return Response.json({ ok: false, error: "Form not found" }, { status: 404 });
    const hasMap = !!form.fieldMap && validateFieldMap(form.fieldMap).ok;
    if (body?.published && !hasMap) return Response.json({ ok: false, error: "Cannot publish — form has no valid field map" }, { status: 400 });
    await db.update(formsTable).set({ published: !!body?.published, updatedAt: new Date() }).where(eq(formsTable.code, code));
    await logAudit("form.publish", { actorType: "admin", actorId: adminId, ip, meta: { formCode: code, published: !!body?.published } });
    return Response.json({ ok: true, data: { code, published: !!body?.published } });
  }

  return Response.json({ ok: false, error: "Unknown area/op" }, { status: 404 });
}
