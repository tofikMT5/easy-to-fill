import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { submissionsTable, formsTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { validateFieldMap } from "@/server/forms";
import { decryptString } from "@/server/crypto";
import { fillPdf, loadTemplate } from "@/server/pdf";
import { pdfResponse } from "@/server/api";
import { logAudit } from "@/server/audit";
import { getClientIp } from "@/server/csrf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });

  const rows = await db.select().from(submissionsTable).where(eq(submissionsTable.id, id)).limit(1);
  const sub = rows[0];
  if (!sub || sub.operatorId !== auth.session.actorId) {
    return Response.json({ ok: false, error: "Not found" }, { status: 404 });
  }
  const forms = await db.select().from(formsTable).where(eq(formsTable.code, sub.formCode)).limit(1);
  const form = forms[0];
  if (!form?.fieldMap) return Response.json({ ok: false, error: "Not fillable" }, { status: 400 });

  const v = validateFieldMap(form.fieldMap);
  if (!v.ok || !v.parsed) return Response.json({ ok: false, error: "Invalid map" }, { status: 500 });

  let values: Record<string, string> = {};
  try {
    const parsed = JSON.parse(decryptString(sub.dataEnc));
    values = parsed.values ?? {};
  } catch {
    values = {};
  }

  const template = await loadTemplate(sub.formCode);
  if (!template) return Response.json({ ok: false, error: "Template missing" }, { status: 404 });

  const out = await fillPdf({ templateBytes: template, fieldMap: v.parsed, values });

  await db.update(submissionsTable).set({ printedAt: new Date() }).where(eq(submissionsTable.id, id));
  await logAudit("submission.print", { actorType: "operator", actorId: auth.session.actorId, ip: getClientIp(req), meta: { formCode: sub.formCode } });

  return pdfResponse(out, `${sub.formCode}-${id.slice(0, 8)}.pdf`);
}
