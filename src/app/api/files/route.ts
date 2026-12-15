import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { UPLOAD_DIR, mutate, newId, now, read } from "@/lib/db";
import type { Asset } from "@/lib/types";

const MAX = 25 * 1024 * 1024;
const ALLOWED = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

function pdfPageInches(buf: Buffer) {
  const m = buf.toString("latin1").match(/\/MediaBox\s*\[\s*([\d.\-]+)\s+([\d.\-]+)\s+([\d.\-]+)\s+([\d.\-]+)\s*\]/);
  if (!m) return null;
  const [x0, y0, x1, y1] = m.slice(1).map(Number);
  return { w: Math.round(((x1 - x0) / 72) * 1000) / 1000, h: Math.round(((y1 - y0) / 72) * 1000) / 1000 };
}

export async function GET() {
  return NextResponse.json(read().assets);
}

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "Files must be 25 MB or smaller." }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Upload a PDF, JPG, PNG or WebP file." }, { status: 400 });
  const id = newId("file");
  const safe = file.name.replace(/[^\w.\-]+/g, "_").slice(-80);
  const storedAs = `${id}-${safe}`;
  const buf = Buffer.from(await file.arrayBuffer());
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, storedAs), buf);
  const width = Number(form.get("width")) || null;
  const height = Number(form.get("height")) || null;
  const asset: Asset = {
    id,
    name: file.name,
    mime: file.type,
    size: file.size,
    storedAs,
    width,
    height,
    pdfPageInches: file.type === "application/pdf" ? pdfPageInches(buf) : null,
    createdAt: now(),
  };
  mutate((db) => db.assets.unshift(asset));
  return NextResponse.json(asset);
}
