import { Schema, model, models, type Document } from "mongoose";

// Instagram DM xabarlari (CRM "Instagram xabarlar" sahifasi uchun).
export interface IInstagramMessage extends Document {
  igUserId: string; // mijozning page-scoped Instagram ID si
  pageId: string;
  direction: "in" | "out";
  text: string;
  mid?: string; // Meta xabar id (takrorlanishni oldini olish uchun)
  ts: Date;
}

const InstagramMessageSchema = new Schema<IInstagramMessage>(
  {
    igUserId: { type: String, required: true, index: true },
    pageId: { type: String, default: "" },
    direction: { type: String, enum: ["in", "out"], required: true },
    text: { type: String, default: "" },
    mid: { type: String, index: true, unique: true, sparse: true },
    ts: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const InstagramMessageModel =
  models.InstagramMessage || model<IInstagramMessage>("InstagramMessage", InstagramMessageSchema);
