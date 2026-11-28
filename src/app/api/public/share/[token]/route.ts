import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sharesTable, formsTable, operatorsTable, submissionsTable } from "@/db/schema";
import { sha256Hex, decryptString } from "@/server/crypto";
import { validateValues, validateFieldMap, deriveUIFields } from "@/server/forms";
import { encryptString, newToken } from "@/server/crypto";
import { logAudit } from "@/server/audit";
import { getClientIp } from "@/server/csrf";
import { rateLimit, sweepRateLimits } from "@/server/rate-limit";
import { last4 } from "@/server/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Status = "active" | "used" | "expired" | "revoked" | "invalid";

async function resolve(req: NextRequest, token: string): Promise<{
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
  else if (share.usedAt) status = "used";
  else if (share.expiresAt.getTime() < now) status = "expired";

  const forms = await db.select().from(formsTable).where(eq(formsTable.code, share.formCode)).limit(1);
  const form = forms[0];
  const ops = await db.select().from(operatorsTable).where(eq(operatorsTable.id, share.operatorId)).limit(1);
  const operator = ops[0];
  return { share, status, form, operator };
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const { share, status, form, operator } = await resolve(req, token);
  if (status !== "active") {
    return Response.json({ ok: false, error: status, code: status }, { status: 410 });
  }
  const v = form?.fieldMap ? validateFieldMap(form.fieldMap) : { ok: false as const, errors: ["no map"] };
  if (!v.ok || !v.parsed) return Response.json({ ok: false, error: "Form has no valid map", code: "badform" }, { status: 400 });

  return Response.json({
    ok: true,
    data: {
      status: "active",
      formCode: share.formCode,
      title: form?.title ?? share.formCode,
      titleHi: form?.titleHi ?? share.formCode,
      categoryHi: form?.categoryHi ?? "",
      shopName: operator?.name ?? "e-Mitra kiosk",
      customerName: share.customerName ?? "",
      expiresAt: share.expiresAt,
      pageCount: form?.pageCount ?? 1,
      fieldMap: v.parsed,
      uiFields: deriveUIFields(v.parsed.placements),
    },
  });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  sweepRateLimits();
  const ip = getClientIp(req);
  const rl = rateLimit({ key: `public-fill:${ip}`, limit: 8, windowMs: 60 * 60_000 });
  if (!rl.ok) return Response.json({ ok: false, error: "Too many attempts, try later", code: "rate_limited" }, { status: 429 });

  const { share, status, form } = await resolve(req, token);
  if (status !== "active") return Response.json({ ok: false, error: status, code: status }, { status: 410 });

  let body: any;
  try { body = await req.json(); } catch { return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 }); }
  const values: Record<string, any> = body?.values ?? {};
  const customerName = String(body?.customerName ?? share.customerName ?? "").trim().slice(0, 120);

  const v = validateFieldMap(form.fieldMap);
  if (!v.ok || !v.parsed) return Response.json({ ok: false, error: "Form has no valid map" }, { status: 400 });
  const { values: clean, errors } = validateValues(v.parsed.placements, values);
  if (errors.length) return Response.json({ ok: false, error: errors[0], errors }, { status: 400 });

  const mobile = clean.mobile ?? "";
  const dataEnc = encryptString(JSON.stringify({ values: clean }));
  const subId = `sub_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

  await db.insert(submissionsTable).values({
    id: subId,
    operatorId: share.operatorId,
    formCode: share.formCode,
    source: "customer",
    customerName: customerName || clean.name || "",
    mobileLast4: last4(mobile) || null,
    dataEnc,
  });
  await db.update(sharesTable).set({ usedAt: new Date(), usedSubmissionId: subId }).where(eq(sharesTable.id, share.id));
  await logAudit("share.fill", { actorType: "public", ip, meta: { formCode: share.formCode } });

  return Response.json({ ok: true, data: { id: subId } });
}
