import { contactFormSchema } from "@/features/contact/lib/validations";
import { getIdentifier, rateLimit } from "@/lib/utils";
import { escape } from "html-escaper";
import { NextResponse } from "next/server";

// Rate limiter: 5 requests per minute per IP
const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

const FORMSPREE_ENDPOINT = "https://formspree.io/f/";

export async function POST(request: Request) {
  try {
    // Rate limiting check
    const identifier = getIdentifier(request);
    try {
      await limiter.check(5, identifier); // 5 requests per minute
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

    const { email, message, name } = result.data;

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
