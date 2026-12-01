import { NextResponse, type NextRequest } from "next/server";
import { connectToDB } from "@/lib/mongodb";
import { InstagramMessageModel } from "@/models/InstagramMessage";

export const dynamic = "force-dynamic";

// Bitta suhbat xabarlari (eskidan yangiga).
export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId") || "";
  if (!userId) return NextResponse.json({ error: "userId kerak" }, { status: 400 });
  await connectToDB();
  const msgs = await InstagramMessageModel.find({ igUserId: userId })
    .sort({ ts: 1 })
    .limit(500)
    .select("direction text ts")
    .lean();
  return NextResponse.json({ messages: msgs });
}
