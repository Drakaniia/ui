import "server-only"

import crypto from "crypto"
import { headers } from "next/headers"
import { prisma } from "@/lib/prisma"

/**
 * Records a site-wide page view. Deduplicates by IP hash per day
 * (matching the PostView pattern: unique constraint on ipHash + date,
 * silently catches duplicate violations).
 *
 * Renders as a server component in the root layout — returns null
 * so it has no visual output. Errors never crash the page.
 */
export async function TrackPageView() {
  try {
    const headersList = await headers()

    // Extract IP from proxy/CDN headers (same pattern as getIdentifier)
    const ip =
      headersList.get("cf-connecting-ip") ??
      headersList.get("x-real-ip") ??
      headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "anonymous"

    if (ip === "anonymous") return null

    const ipHash = crypto.createHash("sha256").update(ip).digest("hex")
    const today = new Date().toISOString().slice(0, 10) // "2026-08-01"

    // Try to create — unique constraint on (ipHash, date) prevents duplicates
    await prisma.siteView.create({
      data: {
        ipHash,
        path: "/",
        date: today,
      },
    })
  } catch {
    // Silently ignore — either a duplicate (unique constraint) or DB error
  }

  return null
}
