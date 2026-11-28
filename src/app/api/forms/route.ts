import { NextRequest } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { formsTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { CATEGORIES } from "@/server/catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, "operator");
  if (!auth.ok) {
    if (auth.reason === "forbidden") return new Response(null, { status: 403 });
    return new Response(null, { status: 401 });
  }

  const rows = await db.select().from(formsTable).orderBy(asc(formsTable.code));

  const list = rows
    .filter((r) => r.published && r.fieldMap && Array.isArray((r.fieldMap as any).placements))
    .map((r) => ({
      code: r.code,
      title: r.title,
      titleHi: r.titleHi,
      category: r.category,
      categoryHi: r.categoryHi,
      pageCount: r.pageCount,
      fieldCount: (r.fieldMap as any).placements.length,
    }));

  return Response.json({ ok: true, data: { categories: CATEGORIES, forms: list } });
}
