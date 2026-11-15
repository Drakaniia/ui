import crypto from "crypto";

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getIdentifier, rateLimit } from "@/lib/utils";

// Rate limiter: 120 requests per minute per IP
const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

// Injectable limiter for testing — overridden via module mock.
let overrideLimiter: {
  check: (limit: number, id: string) => Promise<void>;
} | null = null;

/** @internal Set a custom limiter for tests. */
export function _setTestLimiter(
  l: { check: (limit: number, id: string) => Promise<void> } | null,
) {
  overrideLimiter = l;
}

export async function POST(request: Request) {
  const l = overrideLimiter ?? limiter;
  const identifier = getIdentifier(request);

  try {
    await l.check(120, identifier);
  } catch {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  if (identifier === "anonymous") {
    return NextResponse.json({ ok: true });
  }

  const ipHash = crypto.createHash("sha256").update(identifier).digest("hex");

  try {
    let path = "/";
    let duration = 0;

    const body = await request.json().catch(() => null);
    if (body && typeof body === "object") {
      if (typeof body.path === "string" && body.path.length <= 500) {
        path = body.path;
      }
      if (typeof body.duration === "number" && Number.isFinite(body.duration)) {
        duration = Math.max(0, Math.round(body.duration));
      }
    }

    await prisma.siteView.create({
      data: {
        ipHash,
        path,
        date: new Date().toISOString().slice(0, 10),
        duration,
      },
    });
  } catch {
    // Silently ignore — either a duplicate or DB error
  }

  return NextResponse.json({ ok: true });
}
