import { NextRequest } from "next/server";
import { desc, eq, and } from "drizzle-orm";
import { db } from "@/db";
import { submissionsTable, formsTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { validateValues, validateFieldMap } from "@/server/forms";
import { encryptString } from "@/server/crypto";
import { logAudit } from "@/server/audit";
import { getClientIp } from "@/server/csrf";
import { last4 } from "@/server/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });

  const operatorId = auth.session.actorId;
  const rows = await db
    .select()
    .from(submissionsTable)
    .where(eq(submissionsTable.operatorId, operatorId))
    .orderBy(desc(submissionsTable.submittedAt))
    .limit(200);

  const data = rows.map((r) => ({
    id: r.id,
    formCode: r.formCode,
    source: r.source,
    customerName: r.customerName,
    mobileLast4: r.mobileLast4,
    printedAt: r.printedAt,
    submittedAt: r.submittedAt,
    updatedAt: r.updatedAt,
  }));
  return Response.json({ ok: true, data });
}

export async function POST(req: NextRequest) {
  try {
    return await postInner(req);
  } catch (e: any) {
    console.error("SUBMISSIONS POST ERROR:", e);
    return Response.json({ ok: false, error: "server error: " + (e?.message ?? String(e)) }, { status: 500 });
  }
}

async function postInner(req: NextRequest) {
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });
  const operatorId = auth.session.actorId;

  let body: any;
  try { body = await req.json(); } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const code = String(body?.formCode ?? "");
  const values: Record<string, any> = body?.values ?? {};
  const customerName = String(body?.customerName ?? "").trim().slice(0, 120);
  const source = body?.source === "customer" ? "customer" : "operator";

  const forms = await db.select().from(formsTable).where(eq(formsTable.code, code)).limit(1);
  const form = forms[0];
  if (!form) return Response.json({ ok: false, error: "Form not found" }, { status: 404 });
  if (!form.fieldMap) return Response.json({ ok: false, error: "Form is not fillable" }, { status: 400 });

  const v = validateFieldMap(form.fieldMap);
  if (!v.ok || !v.parsed) return Response.json({ ok: false, error: "Form has no valid field map" }, { status: 500 });
  const { values: clean, errors } = validateValues(v.parsed.placements, values);
  if (errors.length) return Response.json({ ok: false, error: errors[0], errors }, { status: 400 });

  const mobile = clean.mobile ?? "";
  const dataEnc = encryptString(JSON.stringify({ values: clean }));
  const id = `sub_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

  await db.insert(submissionsTable).values({
    id,
    operatorId,
    formCode: code,
    source,
    customerName: customerName || clean.name || "",
    mobileLast4: last4(mobile) || null,
    dataEnc,
  });

  await logAudit("submission.create", { actorType: source === "customer" ? "public" : "operator", actorId: source === "customer" ? undefined : operatorId, ip: getClientIp(req), meta: { formCode: code, source } });

  return Response.json({ ok: true, data: { id } });
}
