import { DATABASE_DISABLED_MESSAGE } from "@/lib/database-disabled";
import { NextResponse } from "next/server";

function authDisabledResponse() {
  return NextResponse.json(
    { error: DATABASE_DISABLED_MESSAGE },
    { status: 503 },
  );
}

export const GET = authDisabledResponse;
export const POST = authDisabledResponse;
