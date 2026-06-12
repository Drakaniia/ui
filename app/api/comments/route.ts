import { DATABASE_DISABLED_MESSAGE } from "@/lib/database-disabled";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json({ error: "Slug is required" }, { status: 400 });
  }

  return NextResponse.json([]);
}

export async function POST() {
  return NextResponse.json(
    { error: DATABASE_DISABLED_MESSAGE },
    { status: 503 },
  );
}
