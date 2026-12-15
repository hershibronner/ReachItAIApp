import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { UPLOAD_DIR, mutate, read } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const { id } = await params;
  const asset = read().assets.find((a) => a.id === id);
  if (!asset) return new NextResponse("Not found", { status: 404 });
  const p = path.join(UPLOAD_DIR, asset.storedAs);
  if (!fs.existsSync(p)) return new NextResponse("File missing", { status: 404 });
  return new NextResponse(fs.readFileSync(p), {
    headers: { "Content-Type": asset.mime, "Content-Disposition": `inline; filename="${asset.name.replace(/"/g, "")}"`, "X-Content-Type-Options": "nosniff" },
  });
}

export async function DELETE(_: Request, { params }: Ctx) {
  const { id } = await params;
  const res = mutate((db) => {
    const asset = db.assets.find((a) => a.id === id);
    if (!asset) return 404;
    if (db.submissions.some((s) => s.fileId === id)) return 409;
    db.assets = db.assets.filter((a) => a.id !== id);
    for (const c of db.campaigns) for (const l of c.lines) if (l.fileId === id) l.fileId = null;
    fs.rmSync(path.join(UPLOAD_DIR, asset.storedAs), { force: true });
    return 200;
  });
  if (res === 409) return NextResponse.json({ error: "This file was submitted to a publication and is kept for the record." }, { status: 409 });
  return NextResponse.json({ ok: res === 200 }, { status: res });
}
