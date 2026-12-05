import { NextRequest } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { formsTable, operatorsTable, sharesTable, submissionsTable } from "@/db/schema";
import { requireRole } from "@/server/session";
import { decryptString } from "@/server/crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeDecrypt(enc: string | null | undefined): string | null {
  if (!enc) return null;
  try {
    return decryptString(enc);
  } catch {
    return null;
  }
}

function normPhone10(p: string | null | undefined): string {
  if (!p) return "";
  const d = p.replace(/\D/g, "");
  return d.length > 10 ? d.slice(-10) : d;
}

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, "admin");
  if (!auth.ok) return new Response(null, { status: auth.reason === "forbidden" ? 403 : 401 });

  const [subs, shares, ops, forms] = await Promise.all([
    db.select().from(submissionsTable).orderBy(desc(submissionsTable.submittedAt)).limit(1000),
    db.select().from(sharesTable).orderBy(desc(sharesTable.createdAt)).limit(1000),
    db.select({ id: operatorsTable.id, name: operatorsTable.name, email: operatorsTable.email }).from(operatorsTable),
    db.select({ code: formsTable.code, title: formsTable.title, titleHi: formsTable.titleHi }).from(formsTable),
  ]);

  const opById = new Map(ops.map((o) => [o.id, o]));
  const formByCode = new Map(forms.map((f) => [f.code, f]));
  const shareById = new Map(shares.map((s) => [s.id, s]));

  const subCountByShare = new Map<string, number>();
  for (const s of subs) {
    if (s.shareId) subCountByShare.set(s.shareId, (subCountByShare.get(s.shareId) ?? 0) + 1);
  }

  const submittedLeads = subs
    .filter((s) => s.source === "customer" || !!s.shareId || !!s.clientPhone)
    .map((s) => {
      const op = opById.get(s.operatorId);
      const form = formByCode.get(s.formCode);
      const parentShare = s.shareId ? shareById.get(s.shareId) : undefined;
      const sentToPhoneRaw = parentShare ? safeDecrypt(parentShare.customerPhoneEnc) : null;
      const sentToPhone = normPhone10(sentToPhoneRaw) || sentToPhoneRaw;
      const clientPhone = normPhone10(s.clientPhone) || s.clientPhone || "";
      const sentToName = parentShare?.customerName ?? null;

      const isForwarded = Boolean(
        parentShare &&
          ((sentToPhone && clientPhone && sentToPhone !== clientPhone) ||
            (sentToName &&
              s.customerName &&
              sentToName.trim().toLowerCase() !== s.customerName.trim().toLowerCase()))
      );

      return {
        id: s.id,
        clientName: s.customerName || "Client",
        clientPhone,
        kioskId: s.operatorId,
        kioskName: op?.name ?? s.operatorId,
        kioskEmail: op?.email ?? "",
        formCode: s.formCode,
        formTitle: form?.title ?? s.formCode,
        formTitleHi: form?.titleHi ?? s.formCode,
        sentToName,
        sentToPhone,
        isForwarded,
        paymentStatus: s.paymentStatus || "unpaid",
        paymentAmount: s.paymentAmount ?? 0,
        workStatus: s.workStatus || "pending",
        clientMessage: s.clientMessage || "",
        submittedAt: s.submittedAt,
      };
    });

  const sentRecipients = shares
    .map((r) => {
      const op = opById.get(r.operatorId);
      const form = formByCode.get(r.formCode);
      const phoneRaw = safeDecrypt(r.customerPhoneEnc);
      const phone = normPhone10(phoneRaw) || phoneRaw || "";
      if (!phone && !r.customerName) return null;
      return {
        id: r.id,
        recipientName: r.customerName || "Direct Client",
        recipientPhone: phone,
        kioskId: r.operatorId,
        kioskName: op?.name ?? r.operatorId,
        formCode: r.formCode,
        formTitle: form?.title ?? r.formCode,
        formTitleHi: form?.titleHi ?? r.formCode,
        price: r.price ?? 0,
        submissionCount: subCountByShare.get(r.id) ?? (r.usedAt ? 1 : 0),
        createdAt: r.createdAt,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const uniquePhoneSet = new Set<string>();
  for (const lead of submittedLeads) {
    if (lead.clientPhone) uniquePhoneSet.add(lead.clientPhone);
  }
  for (const r of sentRecipients) {
    if (r.recipientPhone) uniquePhoneSet.add(r.recipientPhone);
  }

  return Response.json({
    ok: true,
    data: {
      submittedLeads,
      sentRecipients,
      stats: {
        totalSubmissions: submittedLeads.length,
        uniquePhones: uniquePhoneSet.size,
        forwardedCount: submittedLeads.filter((l) => l.isForwarded).length,
        totalSentWithPhone: sentRecipients.filter((r) => !!r.recipientPhone).length,
        totalFeeCollected: submittedLeads.reduce((acc, l) => acc + (l.paymentAmount || 0), 0),
      },
      kiosks: ops.map((o) => ({ id: o.id, name: o.name })),
    },
  });
}
