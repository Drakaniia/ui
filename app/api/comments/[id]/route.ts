import { DATABASE_DISABLED_MESSAGE } from "@/lib/database-disabled";
import { NextResponse } from "next/server";

export async function DELETE() {
  return NextResponse.json(
    { error: DATABASE_DISABLED_MESSAGE },
    { status: 503 },
  );
}
