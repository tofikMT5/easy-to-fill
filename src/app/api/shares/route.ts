import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { sharesTable, formsTable } from "@/db/schema";
import { requireRole } from "@/server/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });

  const rows = await db.select().from(sharesTable).where(eq(sharesTable.operatorId, auth.session.actorId)).orderBy(desc(sharesTable.createdAt)).limit(100);
  const formRows = await db.select({ code: formsTable.code, title: formsTable.title, titleHi: formsTable.titleHi }).from(formsTable);
  const formMap = new Map(formRows.map((f) => [f.code, f]));
  const now = Date.now();

  const data = rows.map((r) => {
    const form = formMap.get(r.formCode);
    let status: "active" | "used" | "expired" | "revoked";
    if (r.revokedAt) status = "revoked";
    else if (r.usedAt) status = "used";
    else if (r.expiresAt.getTime() < now) status = "expired";
    else status = "active";
    return {
      id: r.id,
      formCode: r.formCode,
      formTitle: form?.title ?? r.formCode,
      formTitleHi: form?.titleHi ?? r.formCode,
      customerName: r.customerName,
      createdAt: r.createdAt,
      expiresAt: r.expiresAt,
      usedAt: r.usedAt,
      revokedAt: r.revokedAt,
      status,
    };
  });
  return Response.json({ ok: true, data });
}
