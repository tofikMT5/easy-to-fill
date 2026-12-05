import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { db } from "@/db";
import { operatorsTable, ticketsTable, formsTable, submissionsTable, auditTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { checkCsrf, getClientIp } from "@/server/csrf";
import { logAudit } from "@/server/audit";
import { hashPassword, encryptString, generateOneTimePassword, generateId } from "@/server/crypto";
import { z } from "zod";
import { validateFieldMap } from "@/server/forms";
import { CATEGORIES } from "@/server/catalog";
import { TEMPLATES_DIR } from "@/server/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const operatorSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  phone: z.string().max(20).optional().or(z.literal("")),
  address: z.string().max(300).optional().or(z.literal("")),
  gst: z.string().max(30).optional().or(z.literal("")),
  password: z.string().min(6).max(60).optional().or(z.literal("")),
});

async function listOperators() {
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
      hasSavedPassword: Boolean(o.passwordEnc),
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

  if (area === "operators") {
    const { operators } = await listOperators();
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
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (area === "operators") {
    const parsed = operatorSchema.safeParse(body);
    if (!parsed.success) return Response.json({ ok: false, error: parsed.error.issues[0].message }, { status: 400 });
    const email = parsed.data.email.toLowerCase();
    const existing = await db.select().from(operatorsTable).where(eq(operatorsTable.email, email)).limit(1);
    if (existing[0]) return Response.json({ ok: false, error: "An operator with this email already exists" }, { status: 409 });

    const customPw = parsed.data.password?.trim();
    const password = customPw && customPw.length >= 6 ? customPw : generateOneTimePassword(12);
    const passwordHash = await hashPassword(password);
    const passwordEnc = encryptString(password);
    const id = generateId();
    await db.insert(operatorsTable).values({
      id,
      name: parsed.data.name,
      email,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      gst: parsed.data.gst || null,
      passwordHash,
      passwordEnc,
      mustChangePassword: !customPw,
    });
    await logAudit("operator.create", { actorType: "admin", actorId: adminId, ip, meta: { operatorId: id } });
    return Response.json({ ok: true, data: { id, email, password } });
  }

  if (area === "forms" && body?.op === "import-pdf") {
    const rawCode = String(body?.code ?? "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 24);
    const title = String(body?.title ?? "").trim().slice(0, 140);
    const titleHi = String(body?.titleHi ?? "").trim().slice(0, 160);
    const categorySlug = String(body?.category ?? "misc").trim();
    const catObj = CATEGORIES.find((c) => c.slug === categorySlug) ?? CATEGORIES[CATEGORIES.length - 1];
    const pageCount = Math.max(1, Math.min(30, Math.round(Number(body?.pageCount ?? 1) || 1)));
    const published = Boolean(body?.published ?? true);
    const pdfBase64 = String(body?.pdfBase64 ?? "");
    const fieldMapRaw = body?.fieldMap ?? { version: 1, placements: [] };

    if (!rawCode) return Response.json({ ok: false, error: "Form code is required (e.g. 9-a)" }, { status: 400 });
    if (!title && !titleHi) return Response.json({ ok: false, error: "Form title is required" }, { status: 400 });
    if (!pdfBase64 || pdfBase64.length < 100) return Response.json({ ok: false, error: "PDF data missing" }, { status: 400 });

    const pdfBytes = Buffer.from(pdfBase64, "base64");
    if (pdfBytes.length > 10 * 1024 * 1024) {
      return Response.json({ ok: false, error: "PDF must be under 10 MB" }, { status: 400 });
    }
    if (!pdfBytes.subarray(0, 8).toString("latin1").includes("%PDF")) {
      return Response.json({ ok: false, error: "Uploaded file is not a valid PDF document" }, { status: 400 });
    }

    const v = validateFieldMap(fieldMapRaw);
    if (!v.ok || !v.parsed) {
      return Response.json({ ok: false, error: v.errors[0] ?? "Invalid field map", errors: v.errors }, { status: 400 });
    }

    // Best-effort write to disk in dev/node environments (Vercel serverless uses templatePdfBase64)
    try {
      const safe = rawCode.replace(/[^a-zA-Z0-9._-]/g, "");
      fs.mkdirSync(TEMPLATES_DIR, { recursive: true });
      fs.writeFileSync(path.join(TEMPLATES_DIR, `${safe}.pdf`), pdfBytes);
    } catch {
      // ignore read-only FS in serverless
    }

    const existing = await db.select().from(formsTable).where(eq(formsTable.code, rawCode)).limit(1);
    const sortVal = (catObj.sort ?? 12) * 100 + 50;

    if (existing[0]) {
      await db
        .update(formsTable)
        .set({
          title: title || titleHi,
          titleHi: titleHi || title,
          category: catObj.slug,
          categoryHi: catObj.hi,
          published,
          templateExists: true,
          templatePdfBase64: pdfBase64,
          pageCount,
          fieldMap: v.parsed,
          updatedAt: new Date(),
        })
        .where(eq(formsTable.code, rawCode));
    } else {
      const id = createHash("sha256").update(rawCode).digest("hex").slice(0, 24);
      await db.insert(formsTable).values({
        id,
        code: rawCode,
        title: title || titleHi,
        titleHi: titleHi || title,
        category: catObj.slug,
        categoryHi: catObj.hi,
        published,
        templateExists: true,
        templatePdfBase64: pdfBase64,
        pageCount,
        fieldMap: v.parsed,
        sort: sortVal,
      });
    }

    await logAudit("form.import_pdf", {
      actorType: "admin",
      actorId: adminId,
      ip,
      meta: { formCode: rawCode, pageCount, fields: v.parsed.placements.length, published },
    });

    return Response.json({
      ok: true,
      data: {
        code: rawCode,
        title: title || titleHi,
        titleHi: titleHi || title,
        pageCount,
        fieldCount: v.parsed.placements.length,
        published,
      },
    });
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
