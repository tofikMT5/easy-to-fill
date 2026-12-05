import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import fs from "node:fs";
import path from "node:path";
import { db } from "@/db";
import { formsTable } from "@/db/schema";
import { TEMPLATES_DIR } from "@/server/config";
import { pdfResponse } from "@/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;

  const rows = await db.select().from(formsTable).where(eq(formsTable.code, code)).limit(1);
  const form = rows[0];
  if (!form || !form.templateExists) return Response.json({ ok: false, error: "No template" }, { status: 404 });

  const safe = code.replace(/[^a-zA-Z0-9._-]/g, "");

  // Prefer DB-stored PDF bytes so newly imported PDFs work across serverless deployments (e.g. Vercel)
  if (form.templatePdfBase64) {
    try {
      const bytes = Buffer.from(form.templatePdfBase64, "base64");
      return pdfResponse(bytes, `${safe}.pdf`);
    } catch {
      // fall through to disk fallback
    }
  }

  try {
    const file = path.join(TEMPLATES_DIR, `${safe}.pdf`);
    const bytes = fs.readFileSync(file);
    return pdfResponse(bytes, `${safe}.pdf`);
  } catch {
    return Response.json({ ok: false, error: "Template file missing" }, { status: 404 });
  }
}
