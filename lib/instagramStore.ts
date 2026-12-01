// Instagram DM xabarini bazaga yozish. Xato bo'lsa ham webhook'ni to'xtatmaydi.
import { connectToDB } from "@/lib/mongodb";
import { InstagramMessageModel } from "@/models/InstagramMessage";

export async function saveInstagramMessage(m: {
  igUserId: string;
  pageId?: string;
  direction: "in" | "out";
  text: string;
  mid?: string;
  ts?: number;
}) {
  try {
    if (!m.igUserId) return;
    await connectToDB();
    const doc = {
      igUserId: m.igUserId,
      pageId: m.pageId || "",
      direction: m.direction,
      text: m.text || "",
      ts: m.ts ? new Date(m.ts) : new Date(),
    };
    if (m.mid) {
      await InstagramMessageModel.updateOne({ mid: m.mid }, { $setOnInsert: { ...doc, mid: m.mid } }, { upsert: true });
    } else {
      await InstagramMessageModel.create(doc);
    }
  } catch (e) {
    console.error("❌ saveInstagramMessage xato:", e);
  }
}
