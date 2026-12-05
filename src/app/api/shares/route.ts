import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { sharesTable, formsTable, submissionsTable, operatorsTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { encryptString, decryptString, newToken, sha256Hex, generateId } from "@/server/crypto";
import { publicBaseUrl } from "@/server/config";
import { checkCsrf, getClientIp } from "@/server/csrf";
import { logAudit } from "@/server/audit";
import { buildWhatsAppUrl } from "@/server/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeDecrypt(cipher?: string | null): string | null {
  if (!cipher) return null;
  try {
    return decryptString(cipher);
  } catch {
    return null;
  }
}

function normPhone10(p?: string | null): string {
  if (!p) return "";
  const d = p.replace(/\D/g, "");
  return d.length >= 10 ? d.slice(-10) : d;
}

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });

  const operatorId = auth.session.actorId;
  const view = req.nextUrl.searchParams.get("view");
  const base = publicBaseUrl(req.headers.get("origin") || undefined);

  const [rows, formRows, subRows] = await Promise.all([
    db.select().from(sharesTable).where(eq(sharesTable.operatorId, operatorId)).orderBy(desc(sharesTable.createdAt)).limit(150),
    db.select({ code: formsTable.code, title: formsTable.title, titleHi: formsTable.titleHi }).from(formsTable),
    db.select().from(submissionsTable).where(eq(submissionsTable.operatorId, operatorId)).orderBy(desc(submissionsTable.submittedAt)).limit(250),
  ]);

  const formMap = new Map(formRows.map((f) => [f.code, f]));
  const shareById = new Map(rows.map((r) => [r.id, r]));
  const subCountByShare = new Map<string, number>();

  for (const s of subRows) {
    if (s.shareId) {
      subCountByShare.set(s.shareId, (subCountByShare.get(s.shareId) || 0) + 1);
    }
  }

  const now = Date.now();
  const sentLinks = rows.map((r) => {
    const form = formMap.get(r.formCode);
    const plainToken = safeDecrypt(r.tokenEnc);
    const customerPhone = safeDecrypt(r.customerPhoneEnc);
    let status: "active" | "used" | "expired" | "revoked";
    if (r.revokedAt) status = "revoked";
    else if (r.expiresAt.getTime() < now) status = "expired";
    else if (r.usedAt && !r.multiUse) status = "used";
    else status = "active";

    return {
      id: r.id,
      formCode: r.formCode,
      formTitle: form?.title ?? r.formCode,
      formTitleHi: form?.titleHi ?? r.formCode,
      customerName: r.customerName,
      customerPhone: null,
      shareUrl: plainToken ? `${base}/f/${plainToken}` : null,
      price: r.price ?? 50,
      multiUse: r.multiUse ?? true,
      note: r.note ?? null,
      submissionCount: subCountByShare.get(r.id) ?? (r.usedAt ? 1 : 0),
      createdAt: r.createdAt,
      expiresAt: r.expiresAt,
      usedAt: r.usedAt,
      revokedAt: r.revokedAt,
      status,
    };
  });

  // Backward-compatible array response when ?view=hub is not passed
  if (view !== "hub") {
    return Response.json({ ok: true, data: sentLinks });
  }

  const clientOrders = subRows
    .filter((s) => s.source === "customer" || !!s.shareId)
    .map((s) => {
      const form = formMap.get(s.formCode);
      const parentShare = s.shareId ? shareById.get(s.shareId) : undefined;
      const sentToPhone = parentShare ? safeDecrypt(parentShare.customerPhoneEnc) : null;
      const sentToName = parentShare?.customerName ?? null;

      const sentPhone10 = normPhone10(sentToPhone);
      const clientPhone10 = normPhone10(s.clientPhone);
      const isForwarded = Boolean(
        parentShare &&
          ((sentPhone10 && clientPhone10 && sentPhone10 !== clientPhone10) ||
            (sentToName && s.customerName && sentToName.trim().toLowerCase() !== s.customerName.trim().toLowerCase()))
      );

      return {
        id: s.id,
        formCode: s.formCode,
        formTitle: form?.title ?? s.formCode,
        formTitleHi: form?.titleHi ?? s.formCode,
        shareId: s.shareId,
        sentToName,
        sentToPhone: null,
        clientName: s.customerName || "Client",
        clientPhone: null,
        clientMessage: s.clientMessage,
        workStatus: (s.workStatus || "pending") as "pending" | "in_progress" | "completed",
        paymentStatus: (s.paymentStatus || "unpaid") as "unpaid" | "paid",
        paymentAmount: s.paymentAmount ?? 0,
        paymentRef: s.paymentRef,
        isForwarded,
        submittedAt: s.submittedAt,
        updatedAt: s.updatedAt,
      };
    });

  return Response.json({ ok: true, data: { sentLinks, clientOrders } });
}

export async function POST(req: NextRequest) {
  const cs = checkCsrf(req);
  if (!cs.ok) return Response.json({ ok: false, error: "CSRF check failed" }, { status: 403 });

  const auth = await requireRole(req, "operator");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const formCode = String(body?.formCode ?? "").trim();
  const customerName = String(body?.customerName ?? "").trim().slice(0, 120);
  const customerPhoneRaw = String(body?.customerPhone ?? "").trim();
  const customerPhoneDigits = customerPhoneRaw.replace(/\D/g, "");
  const note = String(body?.note ?? "").trim().slice(0, 400);
  const priceNum = Math.max(0, Math.min(50000, Math.round(Number(body?.price ?? 50) || 0)));

  if (!formCode) {
    return Response.json({ ok: false, error: "Please select a form / कृपया फ़ॉर्म चुनें" }, { status: 400 });
  }
  if (customerPhoneDigits && customerPhoneDigits.length < 10) {
    return Response.json({ ok: false, error: "Enter valid 10-digit WhatsApp number" }, { status: 400 });
  }

  const forms = await db.select().from(formsTable).where(eq(formsTable.code, formCode)).limit(1);
  const form = forms[0];
  if (!form) return Response.json({ ok: false, error: "Form not found" }, { status: 404 });

  const ops = await db.select().from(operatorsTable).where(eq(operatorsTable.id, auth.session.actorId)).limit(1);
  const shopName = ops[0]?.name ?? "Rajasthan eMitra";

  const token = newToken(18);
  const tokenHash = sha256Hex(token);
  const shareId = `shr_${generateId().replace(/-/g, "").slice(0, 20)}`;
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days valid

  await db.insert(sharesTable).values({
    id: shareId,
    operatorId: auth.session.actorId,
    formCode,
    tokenHash,
    tokenEnc: encryptString(token),
    customerName: customerName || null,
    customerPhoneEnc: customerPhoneDigits ? encryptString(customerPhoneDigits) : null,
    price: priceNum,
    multiUse: true,
    note: note || null,
    expiresAt,
  });

  const url = `${publicBaseUrl(req.headers.get("origin") || undefined)}/f/${token}`;
  const greetingName = customerName ? ` ${customerName} जी` : " जी";
  const feeLine = priceNum > 0 ? `\nफ़ॉर्म शुल्क: ₹${priceNum}` : "";
  const noteLine = note ? `\nनोट: ${note}` : "";
  const msg =
    `नमस्ते${greetingName},\n\n` +
    `${shopName} (Rajasthan eMitra) की ओर से आपका "${form.titleHi}" फ़ॉर्म लिंक भेजा गया है।${feeLine}${noteLine}\n\n` +
    `इस लिंक को खोलकर अपना नाम, नंबर व जानकारी भरें और सबमिट करें:\n${url}\n\n` +
    `धन्यवाद`;

  const whatsappUrl = buildWhatsAppUrl(customerPhoneDigits || "", msg);

  await logAudit("share.create", {
    actorType: "operator",
    actorId: auth.session.actorId,
    ip: getClientIp(req),
    meta: { formCode, shareId, price: priceNum },
  });

  return Response.json({
    ok: true,
    data: {
      id: shareId,
      token,
      url,
      whatsappUrl,
      price: priceNum,
      formCode,
      formTitleHi: form.titleHi,
    },
  });
}
