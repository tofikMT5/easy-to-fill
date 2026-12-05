import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sharesTable, formsTable, operatorsTable, submissionsTable } from "@/db/schema";
import { sha256Hex, encryptString } from "@/server/crypto";
import { validateFieldMap, deriveUIFields, sanitizePartialValues } from "@/server/forms";
import { getFormPlacements } from "@/lib/form-placements";
import { getFormPdfUrl } from "@/lib/form-routes";
import { logAudit } from "@/server/audit";
import { getClientIp } from "@/server/csrf";
import { rateLimit, sweepRateLimits } from "@/server/rate-limit";
import { last4 } from "@/server/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Status = "active" | "used" | "expired" | "revoked" | "invalid";

async function resolve(token: string): Promise<{
  share: any;
  status: Status;
  form?: any;
  operator?: any;
}> {
  const rows = await db.select().from(sharesTable).where(eq(sharesTable.tokenHash, sha256Hex(token))).limit(1);
  const share = rows[0];
  if (!share) return { share: null, status: "invalid" };
  const now = Date.now();
  let status: Status = "active";
  if (share.revokedAt) status = "revoked";
  else if (share.expiresAt.getTime() < now) status = "expired";
  else if (share.usedAt && !share.multiUse) status = "used";

  const forms = await db.select().from(formsTable).where(eq(formsTable.code, share.formCode)).limit(1);
  const form = forms[0];
  const ops = await db.select().from(operatorsTable).where(eq(operatorsTable.id, share.operatorId)).limit(1);
  const operator = ops[0];
  return { share, status, form, operator };
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const { share, status, form, operator } = await resolve(token);
  if (status !== "active") {
    return Response.json({ ok: false, error: status, code: status }, { status: 410 });
  }

  const authenticPlacements = getFormPlacements(share.formCode);
  let placements = authenticPlacements;
  if (!placements) {
    const v = form?.fieldMap ? validateFieldMap(form.fieldMap) : { ok: false as const, errors: ["no map"] };
    if (!v.ok || !v.parsed) {
      return Response.json({ ok: false, error: "Form has no valid map", code: "badform" }, { status: 400 });
    }
    placements = v.parsed.placements;
  }

  return Response.json({
    ok: true,
    data: {
      status: "active",
      formCode: share.formCode,
      title: form?.title ?? share.formCode,
      titleHi: form?.titleHi ?? share.formCode,
      categoryHi: form?.categoryHi ?? "",
      shopName: operator?.name ?? "Rajasthan eMitra",
      shopPhone: operator?.phone ?? null,
      sentToName: share.customerName ?? "",
      price: share.price ?? 50,
      multiUse: share.multiUse ?? true,
      note: share.note ?? "",
      expiresAt: share.expiresAt,
      pageCount: form?.pageCount ?? 1,
      pdfUrl: getFormPdfUrl(share.formCode),
      fieldMap: { version: 1, placements },
      uiFields: deriveUIFields(placements as any),
    },
  });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  sweepRateLimits();
  const ip = getClientIp(req);
  const rl = rateLimit({ key: `public-fill:${ip}`, limit: 25, windowMs: 60 * 60_000 });
  if (!rl.ok) return Response.json({ ok: false, error: "Too many attempts, try later", code: "rate_limited" }, { status: 429 });

  const { share, status, form } = await resolve(token);
  if (status !== "active") return Response.json({ ok: false, error: status, code: status }, { status: 410 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const values: Record<string, any> = body?.values ?? {};
  const clientName = String(body?.clientName ?? body?.customerName ?? "").trim().slice(0, 120);
  const clientPhoneRaw = String(body?.clientPhone ?? "").trim();
  const clientPhoneDigits = clientPhoneRaw.replace(/\D/g, "");
  const clientMessage = String(body?.clientMessage ?? "").trim().slice(0, 1000);
  const paymentConfirmed = body?.paymentConfirmed === true;
  const paymentRef = String(body?.paymentRef ?? "").trim().slice(0, 80);

  if (clientName.length < 2) {
    return Response.json({ ok: false, error: "कृपया अपना पूरा नाम दर्ज करें (Your Name is required)" }, { status: 400 });
  }
  if (clientPhoneDigits.length < 10) {
    return Response.json({ ok: false, error: "कृपया सही 10 अंकों का WhatsApp/मोबाइल नंबर दर्ज करें" }, { status: 400 });
  }

  const price = share.price ?? 50;
  if (price > 0 && !paymentConfirmed) {
    return Response.json({ ok: false, error: `Please complete ₹${price} payment before submitting` }, { status: 402 });
  }

  const authenticPlacements = getFormPlacements(share.formCode);
  const placements = authenticPlacements || form?.fieldMap?.placements || [];
  const clean = sanitizePartialValues(placements, values);

  const dataEnc = encryptString(JSON.stringify({ values: clean }));
  const subId = `sub_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const finalPayRef = price > 0 ? paymentRef || `PAY-${Date.now().toString(36).toUpperCase()}` : "FREE";

  await db.insert(submissionsTable).values({
    id: subId,
    operatorId: share.operatorId,
    formCode: share.formCode,
    source: "customer",
    customerName: clientName,
    mobileLast4: last4(clientPhoneDigits) || null,
    shareId: share.id,
    clientPhone: clientPhoneDigits.slice(-10),
    clientMessage: clientMessage || null,
    workStatus: "pending",
    paymentStatus: "paid",
    paymentAmount: price,
    paymentRef: finalPayRef,
    dataEnc,
  });

  await db.update(sharesTable).set({ usedAt: new Date(), usedSubmissionId: subId }).where(eq(sharesTable.id, share.id));
  await logAudit("share.fill", {
    actorType: "public",
    ip,
    meta: { formCode: share.formCode, shareId: share.id, subId, paymentAmount: price },
  });

  return Response.json({
    ok: true,
    data: {
      id: subId,
      paymentAmount: price,
      paymentRef: finalPayRef,
      clientName,
    },
  });
}
