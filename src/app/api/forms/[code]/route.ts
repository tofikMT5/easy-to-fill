import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { formsTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { deriveUIFields, validateFieldMap } from "@/server/forms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const auth = await requireRole(req, "operator");
  if (!auth.ok) {
    if (auth.reason === "forbidden") return new Response(null, { status: 403 });
    return new Response(null, { status: 401 });
  }

  const rows = await db.select().from(formsTable).where(eq(formsTable.code, code)).limit(1);
  const form = rows[0];
  if (!form) return Response.json({ ok: false, error: "Form not found" }, { status: 404 });
  if (!form.published) return Response.json({ ok: false, error: "Form is not available for online filling" }, { status: 403 });

  const mapValidation = form.fieldMap ? validateFieldMap(form.fieldMap) : { ok: false, errors: ["no map"] };
  if (!mapValidation.ok || !mapValidation.parsed) {
    return Response.json({ ok: false, error: "Form has no valid field map" }, { status: 400 });
  }

  const placements = mapValidation.parsed.placements;
  const uiFields = deriveUIFields(placements);

  return Response.json({
    ok: true,
    data: {
      code: form.code,
      title: form.title,
      titleHi: form.titleHi,
      category: form.category,
      categoryHi: form.categoryHi,
      pageCount: form.pageCount,
      fieldMap: mapValidation.parsed,
      uiFields,
    },
  });
}
