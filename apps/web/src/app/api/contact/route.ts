import { contactFormSchema } from "@/features/contact/lib/validations";
import { getIdentifier, rateLimit } from "@/lib/utils";
import { escape } from "html-escaper";
import { NextResponse } from "next/server";

// Rate limiter: 5 requests per minute per IP
const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

// Injectable limiter for testing — overridden via _setTestLimiter.
let overrideLimiter: {
  check: (limit: number, id: string) => Promise<void>;
} | null = null;

/** @internal Set a custom limiter for tests. */
export function _setTestLimiter(
  l: { check: (limit: number, id: string) => Promise<void> } | null,
) {
  overrideLimiter = l;
}

const FORMSPREE_ENDPOINT = "https://formspree.io/f/";
const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function POST(request: Request) {
  try {
    // Rate limiting check
    const identifier = getIdentifier(request);
    const activeLimiter = overrideLimiter ?? limiter;
    try {
      await activeLimiter.check(5, identifier); // 5 requests per minute
    } catch {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 },
      );
    }

    const body = await request.json();

    // Validate input using Zod schema
    const result = contactFormSchema.safeParse(body);

    if (!result.success) {
      const errorMessage = result.error.issues
        .map((issue) => issue.message)
        .join(", ");
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    const { email, message, name, turnstileToken } = result.data;

    // --- Turnstile verification ---
    // Only send remoteip when it's a real IP; a malformed value (e.g. the
    // "anonymous" fallback) can make Siteverify reject the whole request.
    const isValidIp =
      /^(\d{1,3}\.){3}\d{1,3}$/.test(identifier) ||
      /^[0-9a-fA-F:]+$/.test(identifier);
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    if (!turnstileSecret) {
      console.error("TURNSTILE_SECRET_KEY is not configured");
      return NextResponse.json(
        { error: "Contact form is not configured. Please try again later." },
        { status: 503 },
      );
    }

    // Fail closed: any transport error, non-2xx response, or unparseable
    // body from Siteverify is treated as a failed verification.
    let turnstileData: { success?: boolean; "error-codes"?: string[] } | null =
      null;
    try {
      const turnstileResult = await fetch(SITEVERIFY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          secret: turnstileSecret,
          response: turnstileToken,
          ...(isValidIp ? { remoteip: identifier } : {}),
        }),
      });
      if (!turnstileResult.ok) {
        throw new Error(`Turnstile siteverify HTTP ${turnstileResult.status}`);
      }
      turnstileData = (await turnstileResult.json()) as {
        success?: boolean;
        "error-codes"?: string[];
      };
    } catch (error) {
      console.error("Turnstile siteverify request failed:", error);
    }

    if (turnstileData?.success !== true) {
      console.error(
        "Turnstile verification failed:",
        turnstileData?.["error-codes"],
      );
      return NextResponse.json(
        { error: "Verification failed. Please try again." },
        { status: 403 },
      );
    }

    // Sanitize user input to prevent XSS
    const sanitizedName = escape(name);
    const sanitizedEmail = escape(email);
    const sanitizedMessage = escape(message);

    const formId = process.env.FORMSPREE_FORM_ID;
    if (!formId) {
      return NextResponse.json(
        { error: "Contact form is not configured. Please try again later." },
        { status: 503 },
      );
    }

    // Forward the submission to Formspree, which emails it to the inbox
    // confirmed on the form (alistairybaez574@gmail.com). No sending domain
    // is required — Formspree handles delivery.
    const response = await fetch(`${FORMSPREE_ENDPOINT}${formId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: sanitizedName,
        email: sanitizedEmail,
        message: sanitizedMessage,
        _subject: `New Contact Form Submission from ${sanitizedName}`,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.ok !== true) {
      const formspreeError = Array.isArray(data.errors)
        ? data.errors[0]?.message
        : undefined;
      console.error(
        "Failed to forward contact email:",
        formspreeError ?? response.statusText,
      );
      return NextResponse.json(
        { error: "Failed to send email. Please try again later." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Message sent successfully",
    });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      {
        error: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 },
    );
  }
}
