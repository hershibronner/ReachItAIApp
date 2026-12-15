import { NextResponse } from "next/server";
import { mutate, read } from "@/lib/db";
import type { Settings } from "@/lib/types";

export async function GET() {
  return NextResponse.json(read().settings);
}

export async function PUT(req: Request) {
  const s = (await req.json()) as Partial<Settings>;
  const out = mutate((db) => {
    db.settings = {
      businessName: String(s.businessName ?? db.settings.businessName).slice(0, 120),
      category: String(s.category ?? db.settings.category),
      defaultMarkets: Array.isArray(s.defaultMarkets) ? s.defaultMarkets.map(String) : db.settings.defaultMarkets,
      contactName: String(s.contactName ?? db.settings.contactName).slice(0, 120),
      contactEmail: String(s.contactEmail ?? db.settings.contactEmail).slice(0, 200),
    };
    return db.settings;
  });
  return NextResponse.json(out);
}
