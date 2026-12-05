import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { submissionsTable, formsTable, sharesTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { sanitizePartialValues } from "@/server/forms";
import { getFormPlacements } from "@/lib/form-placements";
import { getFormPdfUrl } from "@/lib/form-routes";
import { encryptString, decryptString, newToken, sha256Hex, generateId } from "@/server/crypto";
import { logAudit } from "@/server/audit";
import { getClientIp, checkCsrf } from "@/server/csrf";
import { publicBaseUrl } from "@/server/config";
import { buildWhatsAppUrl, buildShareMessage } from "@/server/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function loadOwned(operatorId: string, id: string) {
  const rows = await db.select().from(submissionsTable).where(eq(submissionsTable.id, id)).limit(1);
  const sub = rows[0];
  if (!sub || sub.operatorId !== operatorId) return null;
  const forms = await db.select().from(formsTable).where(eq(formsTable.code, sub.formCode)).limit(1);
  return { sub, form: forms[0] };
}

async function decryptedValues(dataEnc: string): Promise<Record<string, string>> {
  try {
    const parsed = JSON.parse(decryptString(dataEnc));
    return parsed.values ?? {};
  } catch {
    return {};
  }
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const owner = await loadOwned(auth.session.actorId, id);
  if (!owner) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
  const values = await decryptedValues(owner.sub.dataEnc);
  const placements = getFormPlacements(owner.sub.formCode) || owner.form?.fieldMap?.placements || [];
  return Response.json({
    ok: true,
    data: {
      id: owner.sub.id,
      formCode: owner.sub.formCode,
      title: owner.form?.title ?? owner.sub.formCode,
      titleHi: owner.form?.titleHi ?? owner.sub.formCode,
      source: owner.sub.source,
      customerName: owner.sub.customerName,
      mobileLast4: owner.sub.mobileLast4,
      clientPhone: owner.sub.clientPhone,
      clientMessage: owner.sub.clientMessage,
      workStatus: owner.sub.workStatus,
      paymentStatus: owner.sub.paymentStatus,
      paymentAmount: owner.sub.paymentAmount,
      paymentRef: owner.sub.paymentRef,
      pdfUrl: getFormPdfUrl(owner.sub.formCode),
      placements,
      values,
      submittedAt: owner.sub.submittedAt,
      updatedAt: owner.sub.updatedAt,
      printedAt: owner.sub.printedAt,
      pageCount: owner.form?.pageCount ?? 1,
    },
  });
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const cs = checkCsrf(req);
  if (!cs.ok) return Response.json({ ok: false, error: "CSRF check failed" }, { status: 403 });
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const owner = await loadOwned(auth.session.actorId, id);
  if (!owner) return Response.json({ ok: false, error: "Not found" }, { status: 404 });

  let body: any;
  try { body = await req.json(); } catch { return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 }); }

  const updateFields: Record<string, any> = { updatedAt: new Date() };

  if (typeof body?.workStatus === "string" && ["pending", "in_progress", "completed"].includes(body.workStatus)) {
    updateFields.workStatus = body.workStatus;
  }

  if (typeof body?.customerName === "string" && body.customerName.trim()) {
    updateFields.customerName = body.customerName.trim().slice(0, 120);
  }

  if (body?.values && typeof body.values === "object") {
    const placements = getFormPlacements(owner.sub.formCode) || owner.form?.fieldMap?.placements || [];
    const clean = sanitizePartialValues(placements, body.values);
    updateFields.dataEnc = encryptString(JSON.stringify({ values: clean }));
  }

  await db.update(submissionsTable).set(updateFields).where(eq(submissionsTable.id, id));
  await logAudit("submission.update", { actorType: "operator", actorId: auth.session.actorId, ip: getClientIp(req), meta: { formCode: owner.sub.formCode } });
  return Response.json({ ok: true, data: { id } });
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const cs = checkCsrf(req);
  if (!cs.ok) return Response.json({ ok: false, error: "CSRF check failed" }, { status: 403 });
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const owner = await loadOwned(auth.session.actorId, id);
  if (!owner) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
  await db.delete(submissionsTable).where(eq(submissionsTable.id, id));
  await logAudit("submission.delete", { actorType: "operator", actorId: auth.session.actorId, ip: getClientIp(req), meta: { formCode: owner.sub.formCode } });
  return Response.json({ ok: true, data: { id } });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const cs = checkCsrf(req);
  if (!cs.ok) return Response.json({ ok: false, error: "CSRF check failed" }, { status: 403 });
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const owner = await loadOwned(auth.session.actorId, id);
  if (!owner) return Response.json({ ok: false, error: "Not found" }, { status: 404 });

  let body: any = {};
  try { body = await req.json().catch(() => ({})); } catch { body = {}; }

  /* mark printed */
  if (body?.op === "printed") {
    await db.update(submissionsTable).set({ printedAt: new Date() }).where(eq(submissionsTable.id, id));
    return Response.json({ ok: true, data: { id } });
  }

  /* create whatsapp share link */
  if (body?.op === "share") {
    const phone = String(body?.phone ?? "").replace(/\D/g, "");
    if (phone.length < 10) return Response.json({ ok: false, error: "Valid phone number required" }, { status: 400 });
    const days = Math.min(30, Math.max(1, Number(body?.days ?? 2)));
    const token = newToken(32);
    const tokenHash = sha256Hex(token);
    const expiresAt = new Date(Date.now() + days * 86400_000);
    const shareId = generateId();

    let phoneEnc: string | null = null;
    try {
      const { encryptString: enc } = await import("@/server/crypto");
      phoneEnc = enc(phone);
    } catch {
      phoneEnc = null;
    }

    await db.insert(sharesTable).values({
      id: shareId,
      operatorId: auth.session.actorId,
      formCode: owner.sub.formCode,
      tokenHash,
      customerName: owner.sub.customerName || null,
      customerPhoneEnc: phoneEnc,
      expiresAt,
    });
    await logAudit("share.create", { actorType: "operator", actorId: auth.session.actorId, ip: getClientIp(req), meta: { formCode: owner.sub.formCode, days } });

    const url = `${publicBaseUrl()}/f/${token}`;
    const message = buildShareMessage({ shopName: "e-Mitra kiosk", formTitle: owner.form?.title ?? owner.sub.formCode, url });
    const waUrl = buildWhatsAppUrl(phone, message);

    return Response.json({
      ok: true,
      data: { shareId, token, url, waUrl, message, expiresAt },
    });
  }

  return Response.json({ ok: false, error: "Unknown operation" }, { status: 400 });
}
