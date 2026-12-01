import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/mongodb";
import { InstagramMessageModel } from "@/models/InstagramMessage";
import { TargetLeadModel } from "@/models/TargetLead";

export const dynamic = "force-dynamic";

// Suhbatlar ro'yxati: har bir Instagram foydalanuvchi bo'yicha oxirgi xabar + bog'langan lid.
export async function GET() {
  await connectToDB();
  const rows = await InstagramMessageModel.aggregate([
    { $sort: { ts: -1 } },
    {
      $group: {
        _id: "$igUserId",
        lastText: { $first: "$text" },
        lastDirection: { $first: "$direction" },
        lastTs: { $first: "$ts" },
        total: { $sum: 1 },
        incoming: { $sum: { $cond: [{ $eq: ["$direction", "in"] }, 1, 0] } },
      },
    },
    { $sort: { lastTs: -1 } },
    { $limit: 200 },
  ]);

  const ids = rows.map((r) => String(r._id));
  const leads = await TargetLeadModel.find({ pageScopedUserId: { $in: ids } })
    .select("fullName phone status pageScopedUserId igUsername")
    .lean();
  const byId = new Map(leads.map((l: any) => [String(l.pageScopedUserId), l]));

  return NextResponse.json({
    conversations: rows.map((r) => {
      const lead: any = byId.get(String(r._id));
      return {
        igUserId: String(r._id),
        lastText: r.lastText,
        lastDirection: r.lastDirection,
        lastTs: r.lastTs,
        total: r.total,
        incoming: r.incoming,
        lead: lead
          ? { fullName: lead.fullName, phone: lead.phone, status: lead.status, igUsername: lead.igUsername }
          : null,
      };
    }),
  });
}
