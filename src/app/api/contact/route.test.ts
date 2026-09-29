import { afterEach, beforeEach, describe, expect, test } from "bun:test";

/**
 * Tests for POST /api/contact — the endpoint that handles contact form
 * submissions with Turnstile CAPTCHA verification before forwarding to Formspree.
 *
 * Follows the repo convention from app/api/session/route.test.ts: the rate
 * limiter is controlled through the route's `_setTestLimiter` injection point,
 * and the client IP comes from request headers (no module mocking needed).
 */

import { _setTestLimiter, POST } from "./route";

const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const VALID_BODY = {
  name: "Test User",
  email: "test@example.com",
  message: "This is a test message with enough characters.",
  turnstileToken: "dummy-token-xxxx",
};

function makeRequest(body?: unknown, ip = "192.168.1.1") {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

type SiteverifyBehavior =
  | "ok"
  | "fail"
  | "http-error"
  | "invalid-json"
  | "network-error";
type FormspreeBehavior = "ok" | "fail" | "http-error" | "network-error";

interface FetchPlan {
  siteverify?: { behavior: SiteverifyBehavior; status?: number };
  formspree?: { behavior: FormspreeBehavior; status?: number };
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * Builds a fetch stub that routes on URL. Records every call so tests can
 * assert payloads and call ordering.
 */
function createFetch(plan: FetchPlan = {}) {
  const calls: Array<{ url: string; init: RequestInit }> = [];

  const fetcher = (async (
    input: string | URL | Request,
    init?: RequestInit,
  ): Promise<Response> => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    calls.push({ url, init: init ?? {} });

    if (url.includes("siteverify")) {
      const behavior = plan.siteverify?.behavior ?? "ok";
      switch (behavior) {
        case "network-error":
          throw new Error("simulated network failure");
        case "http-error":
          return new Response("upstream error", {
            status: plan.siteverify?.status ?? 503,
          });
        case "invalid-json":
          return new Response("<html>not json</html>", { status: 200 });
        case "fail":
          return jsonResponse({
            success: false,
            "error-codes": ["invalid-input-response"],
          });
        default:
          return jsonResponse({ success: true, action: "contact" });
      }
    }

    if (url.includes("formspree")) {
      const behavior = plan.formspree?.behavior ?? "ok";
      switch (behavior) {
        case "network-error":
          throw new Error("simulated network failure");
        case "http-error":
          return jsonResponse(
            { errors: [{ message: "form not found" }] },
            plan.formspree?.status ?? 404,
          );
        case "fail":
          return jsonResponse({ ok: false, errors: [{ message: "spam" }] });
        default:
          return jsonResponse({ ok: true });
      }
    }

    throw new Error(`Unexpected fetch URL: ${url}`);
  }) as typeof fetch;

  return { fetcher, calls };
}

const envKeys = ["TURNSTILE_SECRET_KEY", "FORMSPREE_FORM_ID"] as const;

let originalEnv: Record<string, string | undefined>;

beforeEach(() => {
  originalEnv = {
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    FORMSPREE_FORM_ID: process.env.FORMSPREE_FORM_ID,
  };
  process.env.TURNSTILE_SECRET_KEY = "test-secret-key";
  process.env.FORMSPREE_FORM_ID = "test-form-id";
  // Default: no rate limiting unless a test opts in.
  _setTestLimiter({ check: async () => {} });
});

afterEach(() => {
  _setTestLimiter(null);
  for (const key of envKeys) {
    if (originalEnv[key] !== undefined) {
      process.env[key] = originalEnv[key];
    } else {
      delete process.env[key];
    }
  }
});

describe("POST /api/contact — validation & env errors", () => {
  test("returns 400 when turnstileToken is missing from body", async () => {
    const { name, email, message } = VALID_BODY;
    const { fetcher, calls } = createFetch();
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest({ name, email, message }));
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error).toContain("CAPTCHA");
    // Validation must fail before any external call happens.
    expect(calls).toHaveLength(0);
  });

  test("returns 400 when turnstileToken is an empty string", async () => {
    const { fetcher, calls } = createFetch();
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest({ ...VALID_BODY, turnstileToken: "" }));

    expect(res.status).toBe(400);
    expect(calls).toHaveLength(0);
  });

  test("returns 400 for invalid fields before calling Siteverify", async () => {
    const { fetcher, calls } = createFetch();
    globalThis.fetch = fetcher;

    const res = await POST(
      makeRequest({ ...VALID_BODY, email: "not-an-email" }),
    );

    expect(res.status).toBe(400);
    const siteverifyCall = calls.find((call) =>
      call.url.includes("siteverify"),
    );
    expect(siteverifyCall).toBeUndefined();
  });

  test("returns 429 when rate limit is exceeded and skips Siteverify", async () => {
    _setTestLimiter({
      check: async () => {
        throw new Error("rate limited");
      },
    });
    const { fetcher, calls } = createFetch();
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest(VALID_BODY));
    const json = await res.json();

    expect(res.status).toBe(429);
    expect(json.error).toBe("Too many requests. Please try again later.");
    expect(calls).toHaveLength(0);
  });

  test("returns 503 when TURNSTILE_SECRET_KEY is missing", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    const { fetcher, calls } = createFetch();
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest(VALID_BODY));
    const json = await res.json();

    expect(res.status).toBe(503);
    expect(json.error).toBe(
      "Contact form is not configured. Please try again later.",
    );
    expect(calls).toHaveLength(0);
  });

  test("returns 503 when FORMSPREE_FORM_ID is missing", async () => {
    delete process.env.FORMSPREE_FORM_ID;
    const { fetcher, calls } = createFetch();
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest(VALID_BODY));
    const json = await res.json();

    expect(res.status).toBe(503);
    expect(json.error).toBe(
      "Contact form is not configured. Please try again later.",
    );
    // Turnstile succeeded, but Formspree was never contacted.
    const siteverifyCall = calls.find((call) =>
      call.url.includes("siteverify"),
    );
    expect(siteverifyCall).toBeDefined();
    expect(
      calls.find((call) => call.url.includes("formspree")),
    ).toBeUndefined();
  });
});

describe("POST /api/contact — Turnstile verification", () => {
  test("calls Siteverify with secret, response, remoteip and JSON content type", async () => {
    const { fetcher, calls } = createFetch();
    globalThis.fetch = fetcher;

    const ip = "203.0.113.42";
    await POST(makeRequest(VALID_BODY, ip));

    const siteverifyCall = calls.find((call) =>
      call.url.includes("siteverify"),
    );
    expect(siteverifyCall).toBeDefined();
    expect(siteverifyCall!.url).toBe(SITEVERIFY_URL);
    expect(siteverifyCall!.init!.headers).toEqual({
      "Content-Type": "application/json",
    });

    const body = JSON.parse(siteverifyCall!.init!.body as string);
    expect(body.secret).toBe("test-secret-key");
    expect(body.response).toBe("dummy-token-xxxx");
    expect(body.remoteip).toBe(ip);
  });

  test("returns 403 when Siteverify rejects the token", async () => {
    const { fetcher, calls } = createFetch({
      siteverify: { behavior: "fail" },
    });
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest(VALID_BODY));
    const json = await res.json();

    expect(res.status).toBe(403);
    expect(json.error).toBe("Verification failed. Please try again.");
    expect(
      calls.find((call) => call.url.includes("formspree")),
    ).toBeUndefined();
  });

  test("fails closed with 403 when Siteverify returns a non-2xx response", async () => {
    const { fetcher, calls } = createFetch({
      siteverify: { behavior: "http-error", status: 500 },
    });
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest(VALID_BODY));
    const json = await res.json();

    expect(res.status).toBe(403);
    expect(json.error).toBe("Verification failed. Please try again.");
    expect(
      calls.find((call) => call.url.includes("formspree")),
    ).toBeUndefined();
  });

  test("fails closed with 403 when Siteverify returns a non-JSON body", async () => {
    const { fetcher } = createFetch({
      siteverify: { behavior: "invalid-json" },
    });
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest(VALID_BODY));

    expect(res.status).toBe(403);
  });

  test("fails closed with 403 when the Siteverify network call throws", async () => {
    const { fetcher } = createFetch({
      siteverify: { behavior: "network-error" },
    });
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest(VALID_BODY));

    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe(
      "Verification failed. Please try again.",
    );
  });
});

describe("POST /api/contact — Formspree forwarding", () => {
  test("forwards to Formspree after successful Turnstile verification", async () => {
    const { fetcher, calls } = createFetch();
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest(VALID_BODY));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      success: true,
      message: "Message sent successfully",
    });

    const formspreeCall = calls.find((call) => call.url.includes("formspree"));
    expect(formspreeCall).toBeDefined();
    expect(formspreeCall!.url).toBe("https://formspree.io/f/test-form-id");
  });

  test("sanitizes user input (XSS escaping) before forwarding", async () => {
    const { fetcher, calls } = createFetch();
    globalThis.fetch = fetcher;

    await POST(
      makeRequest({
        ...VALID_BODY,
        name: '<img src=x onerror="alert(1)">Jane',
        message: "Hello <script>alert('xss')</script> world message",
      }),
    );

    const formspreeCall = calls.find((call) => call.url.includes("formspree"));
    const body = JSON.parse(formspreeCall!.init!.body as string);
    expect(body.name).toBe(
      "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;Jane",
    );
    expect(body.message).toContain("&lt;script&gt;");
    expect(body.email).toBe("test@example.com");
  });

  test("does not leak the Turnstile token to Formspree", async () => {
    const { fetcher, calls } = createFetch();
    globalThis.fetch = fetcher;

    await POST(makeRequest(VALID_BODY));

    const formspreeCall = calls.find((call) => call.url.includes("formspree"));
    const body = JSON.parse(formspreeCall!.init!.body as string);
    expect(body.turnstileToken).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain("dummy-token-xxxx");
  });

  test("returns 500 when Formspree responds with an error", async () => {
    const { fetcher } = createFetch({ formspree: { behavior: "fail" } });
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest(VALID_BODY));
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.error).toBe("Failed to send email. Please try again later.");
  });

  test("returns 500 when Formspree responds with a non-2xx status", async () => {
    const { fetcher } = createFetch({
      formspree: { behavior: "http-error", status: 404 },
    });
    globalThis.fetch = fetcher;

    const res = await POST(makeRequest(VALID_BODY));

    expect(res.status).toBe(500);
  });
});
