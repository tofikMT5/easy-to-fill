import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import fs from "node:fs";
import path from "node:path";
import { db } from "@/db";
import { operatorsTable, ticketsTable, formsTable, submissionsTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { checkCsrf, getClientIp } from "@/server/csrf";
import { logAudit } from "@/server/audit";
import { hashPassword, encryptString, decryptString, generateOneTimePassword } from "@/server/crypto";
import { z } from "zod";
import { validateFieldMap, sampleValue } from "@/server/forms";
import { getFormPlacements } from "@/lib/form-placements";
import { CATEGORIES } from "@/server/catalog";
import { TEMPLATES_DIR } from "@/server/config";
import { fillPdf } from "@/server/pdf";
import { pdfResponse } from "@/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const patchOperatorSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  email: z.string().email().max(120).optional(),
  phone: z.string().max(20).optional().or(z.literal("")),
  address: z.string().max(300).optional().or(z.literal("")),
  gst: z.string().max(30).optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});

function safeDecrypt(cipher?: string | null): string | null {
  if (!cipher) return null;
  try {
    return decryptString(cipher);
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ area: string; id: string }> }) {
  const { area, id } = await ctx.params;
  const auth = await requireRole(req, "admin");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });

  if (area === "operators") {
    const rows = await db.select().from(operatorsTable).where(eq(operatorsTable.id, id)).limit(1);
    const o = rows[0];
    if (!o) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
    const subs = await db.select().from(submissionsTable).where(eq(submissionsTable.operatorId, id)).orderBy(desc(submissionsTable.submittedAt)).limit(30);
    const tkts = await db.select().from(ticketsTable).where(eq(ticketsTable.operatorId, id)).orderBy(desc(ticketsTable.createdAt)).limit(20);
    const subsCount = await db.select().from(submissionsTable).where(eq(submissionsTable.operatorId, id));
    const formsUsed = await db.select({ formCode: submissionsTable.formCode }).from(submissionsTable).where(eq(submissionsTable.operatorId, id));
    const formMap = new Map<string, number>();
    for (const f of formsUsed) formMap.set(f.formCode, (formMap.get(f.formCode) ?? 0) + 1);
    return Response.json({
      ok: true,
      data: {
        operator: {
          id: o.id,
          name: o.name,
          email: o.email,
          phone: o.phone,
          address: o.address,
          gst: o.gst,
          isActive: o.isActive,
          mustChangePassword: o.mustChangePassword,
          savedPassword: safeDecrypt(o.passwordEnc),
          lastLoginAt: o.lastLoginAt,
          createdAt: o.createdAt,
        },
        submissionsTotal: subsCount.length,
        topForms: Object.entries(formMap).sort((a, b) => b[1] - a[1]).slice(0, 6),
        submissions: subs.map((s) => ({ id: s.id, formCode: s.formCode, customerName: s.customerName, source: s.source, submittedAt: s.submittedAt, printedAt: s.printedAt })),
        tickets: tkts.map((t) => ({ id: t.id, subject: t.subject, status: t.status, createdAt: t.createdAt, reply: t.reply })),
      },
    });
  }

  if (area === "forms") {
    const rows = await db.select().from(formsTable).where(eq(formsTable.code, id)).limit(1);
    const f = rows[0];
    if (!f) return Response.json({ ok: false, error: "Not found" }, { status: 404 });

    // If built-in authentic form only had key placeholders in DB, enrich with real placements for visual editing
    let fieldMap = f.fieldMap;
    const firstPlacement = fieldMap?.placements?.[0];
    if (!firstPlacement || typeof firstPlacement.x !== "number") {
      const authentic = getFormPlacements(f.code);
      if (authentic) {
        fieldMap = { version: 1, placements: authentic };
      }
    }

    return Response.json({
      ok: true,
      data: {
        code: f.code,
        title: f.title,
        titleHi: f.titleHi,
        category: f.category,
        categoryHi: f.categoryHi,
        published: f.published,
        pageCount: f.pageCount,
        templateExists: f.templateExists,
        fieldMap,
      },
    });
  }

  if (area === "tickets") {
    const rows = await db.select().from(ticketsTable).where(eq(ticketsTable.id, id)).limit(1);
    const t = rows[0];
    if (!t) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
    const ops = await db.select().from(operatorsTable).where(eq(operatorsTable.id, t.operatorId)).limit(1);
    return Response.json({ ok: true, data: { ticket: { ...t }, operator: ops[0] ?? null } });
  }

  return Response.json({ ok: false, error: "Unknown area" }, { status: 404 });
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ area: string; id: string }> }) {
  const { area, id } = await ctx.params;
  const auth = await requireRole(req, "admin");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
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
    const parsed = patchOperatorSchema.safeParse(body);
    if (!parsed.success) return Response.json({ ok: false, error: parsed.error.issues[0].message }, { status: 400 });
    const rows = await db.select().from(operatorsTable).where(eq(operatorsTable.id, id)).limit(1);
    const o = rows[0];
    if (!o) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
    const email = parsed.data.email?.toLowerCase();
    if (email && email !== o.email) {
      const dup = await db.select().from(operatorsTable).where(eq(operatorsTable.email, email)).limit(1);
      if (dup[0]) return Response.json({ ok: false, error: "Email already in use" }, { status: 409 });
    }
    await db
      .update(operatorsTable)
      .set({
        name: parsed.data.name,
        email,
        phone: parsed.data.phone === undefined ? undefined : parsed.data.phone || null,
        address: parsed.data.address === undefined ? undefined : parsed.data.address || null,
        gst: parsed.data.gst === undefined ? undefined : parsed.data.gst || null,
        isActive: parsed.data.isActive,
        updatedAt: new Date(),
      })
      .where(eq(operatorsTable.id, id));
    await logAudit("operator.update", { actorType: "admin", actorId: auth.session.actorId, ip, meta: { operatorId: id, fields: Object.keys(parsed.data) } });
    return Response.json({ ok: true, data: { id } });
  }

  if (area === "forms") {
    const rows = await db.select().from(formsTable).where(eq(formsTable.code, id)).limit(1);
    const f = rows[0];
    if (!f) return Response.json({ ok: false, error: "Not found" }, { status: 404 });

    const updateFields: Record<string, any> = { updatedAt: new Date() };

    if (typeof body?.title === "string" && body.title.trim()) {
      updateFields.title = body.title.trim().slice(0, 140);
    }
    if (typeof body?.titleHi === "string" && body.titleHi.trim()) {
      updateFields.titleHi = body.titleHi.trim().slice(0, 160);
    }
    if (typeof body?.category === "string") {
      const catObj = CATEGORIES.find((c) => c.slug === body.category);
      if (catObj) {
        updateFields.category = catObj.slug;
        updateFields.categoryHi = catObj.hi;
      }
    }
    if (typeof body?.pageCount === "number" && body.pageCount >= 1 && body.pageCount <= 30) {
      updateFields.pageCount = Math.round(body.pageCount);
    }
    if (typeof body?.published === "boolean") {
      updateFields.published = body.published;
    }

    if (body?.fieldMap) {
      const v = validateFieldMap(body.fieldMap);
      if (!v.ok || !v.parsed) return Response.json({ ok: false, error: v.errors[0] ?? "Invalid field map", errors: v.errors }, { status: 400 });
      updateFields.fieldMap = v.parsed;
    }

    await db.update(formsTable).set(updateFields).where(eq(formsTable.code, id));
    await logAudit("form.update", {
      actorType: "admin",
      actorId: auth.session.actorId,
      ip,
      meta: { formCode: f.code, published: updateFields.published ?? f.published },
    });
    return Response.json({ ok: true, data: { code: f.code } });
  }

  return Response.json({ ok: false, error: "Unknown area" }, { status: 404 });
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ area: string; id: string }> }) {
  const { area, id } = await ctx.params;
  const auth = await requireRole(req, "admin");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const cs = checkCsrf(req);
  if (!cs.ok) return Response.json({ ok: false, error: "CSRF check failed" }, { status: 403 });
  const ip = getClientIp(req);

  if (area === "forms") {
    const rows = await db.select().from(formsTable).where(eq(formsTable.code, id)).limit(1);
    if (!rows[0]) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
    await db.delete(formsTable).where(eq(formsTable.code, id));
    await logAudit("form.delete", { actorType: "admin", actorId: auth.session.actorId, ip, meta: { formCode: id } });
    return Response.json({ ok: true, data: { code: id } });
  }

  return Response.json({ ok: false, error: "Unknown area" }, { status: 404 });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ area: string; id: string }> }) {
  const { area, id } = await ctx.params;
  const auth = await requireRole(req, "admin");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const cs = checkCsrf(req);
  if (!cs.ok) return Response.json({ ok: false, error: "CSRF check failed" }, { status: 403 });
  const ip = getClientIp(req);

  let body: any = {};
  try {
    body = await req.json().catch(() => ({}));
  } catch {
    body = {};
  }

  if (area === "operators") {
    const rows = await db.select().from(operatorsTable).where(eq(operatorsTable.id, id)).limit(1);
    const o = rows[0];
    if (!o) return Response.json({ ok: false, error: "Not found" }, { status: 404 });

    if (body?.op === "get-credentials") {
      return Response.json({
        ok: true,
        data: {
          id: o.id,
          name: o.name,
          email: o.email,
          savedPassword: safeDecrypt(o.passwordEnc),
          mustChangePassword: o.mustChangePassword,
        },
      });
    }

    if (body?.op === "reset-password" || body?.op === "set-password") {
      const customPw = typeof body?.password === "string" ? body.password.trim() : "";
      if (body?.op === "set-password" && customPw.length < 6) {
        return Response.json({ ok: false, error: "Password must be at least 6 characters" }, { status: 400 });
      }
      const password = customPw.length >= 6 ? customPw : generateOneTimePassword(12);
      const h = await hashPassword(password);
      const enc = encryptString(password);
      await db
        .update(operatorsTable)
        .set({
          passwordHash: h,
          passwordEnc: enc,
          mustChangePassword: body?.op === "reset-password" && !customPw,
          failedAttempts: 0,
          lockUntil: null,
        })
        .where(eq(operatorsTable.id, id));
      if (body?.op === "reset-password") {
        const { revokeSessionsFor } = await import("@/server/session");
        await revokeSessionsFor("operator", id);
      }
      await logAudit("operator.reset_password", { actorType: "admin", actorId: auth.session.actorId, ip, meta: { operatorId: id } });
      return Response.json({ ok: true, data: { password } });
    }

    return Response.json({ ok: false, error: "Unknown op" }, { status: 400 });
  }

  if (area === "tickets") {
    const rows = await db.select().from(ticketsTable).where(eq(ticketsTable.id, id)).limit(1);
    const t = rows[0];
    if (!t) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
    if (body?.op === "reply") {
      const reply = String(body?.reply ?? "").trim();
      if (reply.length < 3) return Response.json({ ok: false, error: "Reply too short" }, { status: 400 });
      await db.update(ticketsTable).set({ reply, status: "answered", replyAt: new Date(), updatedAt: new Date() }).where(eq(ticketsTable.id, id));
      await logAudit("ticket.reply", { actorType: "admin", actorId: auth.session.actorId, ip, meta: { ticketId: id } });
      return Response.json({ ok: true, data: { id } });
    }
    if (body?.op === "close") {
      await db.update(ticketsTable).set({ status: "closed", updatedAt: new Date() }).where(eq(ticketsTable.id, id));
      await logAudit("ticket.close", { actorType: "admin", actorId: auth.session.actorId, ip, meta: { ticketId: id } });
      return Response.json({ ok: true, data: { id } });
    }
    return Response.json({ ok: false, error: "Unknown op" }, { status: 400 });
  }

  if (area === "forms") {
    if (body?.op === "test-print") {
      const rows = await db.select().from(formsTable).where(eq(formsTable.code, id)).limit(1);
      const f = rows[0];
      if (!f) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
      const fm = body?.fieldMap ?? f.fieldMap;
      if (!fm) return Response.json({ ok: false, error: "No field map to print" }, { status: 400 });
      const v = validateFieldMap(fm);
      if (!v.ok || !v.parsed) return Response.json({ ok: false, error: v.errors[0] ?? "Invalid map" }, { status: 400 });

      const values: Record<string, string> = {};
      const seen = new Set<string>();
      for (const p of v.parsed.placements) {
        if (seen.has(p.key)) continue;
        seen.add(p.key);
        if (p.type === "checkbox") values[p.key] = "true";
        else if (p.type === "select") values[p.key] = (p.options?.[0]?.value) ?? "";
        else if (p.type !== "static" && p.type !== "tick") values[p.key] = sampleValue(p);
      }
      const safe = f.code.replace(/[^a-zA-Z0-9._-]/g, "");
      const templateBytes = f.templatePdfBase64
        ? Buffer.from(f.templatePdfBase64, "base64")
        : fs.readFileSync(path.join(TEMPLATES_DIR, `${safe}.pdf`));
      const out = await fillPdf({ templateBytes, fieldMap: v.parsed, values });
      await logAudit("form.test_print", { actorType: "admin", actorId: auth.session.actorId, ip, meta: { formCode: f.code } });
      return pdfResponse(out, `${f.code}-test.pdf`);
    }
    return Response.json({ ok: false, error: "Unknown op" }, { status: 400 });
  }

  return Response.json({ ok: false, error: "Unknown area" }, { status: 404 });
}
