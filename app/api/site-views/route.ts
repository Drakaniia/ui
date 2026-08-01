import crypto from "crypto";

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getIdentifier, rateLimit } from "@/lib/utils";

// Rate limiter: 120 requests per minute per IP
const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

export async function POST(request: Request) {
  const identifier = getIdentifier(request);

  try {
    await limiter.check(120, identifier);
  } catch {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  if (identifier === "anonymous") {
    return NextResponse.json({ ok: true });
  }

  const ipHash = crypto.createHash("sha256").update(identifier).digest("hex");
  const today = new Date().toISOString().slice(0, 10); // "2026-08-01"

  // Try to create — unique constraint on (ipHash, date) prevents duplicates
  try {
    let path = "/";
    const body = await request.json().catch(() => null);
    if (body && typeof body.path === "string" && body.path.length <= 500) {
      path = body.path;
    }

    await prisma.siteView.create({
      data: {
        ipHash,
        path,
        date: today,
      },
    });
  } catch {
    // Silently ignore — either a duplicate (unique constraint) or DB error
  }

  return NextResponse.json({ ok: true });
}
