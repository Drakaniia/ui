import { describe, expect, test, mock, beforeEach } from "bun:test";
// mock is used via mock.module() calls below

/**
 * Tests for POST /api/session — the endpoint that receives per-page-view
 * session duration from the client-side beacon.
 */

// Track calls manually since bun:test mock module interception can be tricky
interface SiteViewData {
  ipHash: string;
  path: string;
  date: string;
  duration: number;
}

let createdRows: { data: SiteViewData }[] = [];

mock.module("@/lib/prisma", () => ({
  prisma: {
    siteView: {
      create: async (args: { data: SiteViewData }) => {
        createdRows.push(args);
        return {};
      },
    },
  },
}));

mock.module("@/lib/utils", () => ({
  getIdentifier: () => "192.168.1.1",
  rateLimit: () => ({
    check: async () => {},
  }),
}));

import { POST, _setTestLimiter } from "./route";

function makeRequest(body?: object) {
  return new Request("http://localhost/api/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe("POST /api/session", () => {
  beforeEach(() => {
    createdRows = [];
    _setTestLimiter(null);
  });

  test("returns { ok: true } with valid body", async () => {
    const res = await POST(makeRequest({ path: "/projects", duration: 42 }));
    const json = await res.json();

    expect(json.ok).toBe(true);
    expect(res.status).toBe(200);
  });

  test("inserts a site_view row with the duration value", async () => {
    await POST(makeRequest({ path: "/blog", duration: 120 }));

    expect(createdRows).toHaveLength(1);
    expect(createdRows[0]!.data.duration).toBe(120);
    expect(createdRows[0]!.data.path).toBe("/blog");
  });

  test("hashes the IP address", async () => {
    await POST(makeRequest({ path: "/", duration: 10 }));

    expect(createdRows).toHaveLength(1);
    expect(typeof createdRows[0]!.data.ipHash).toBe("string");
    expect(createdRows[0]!.data.ipHash.length).toBe(64); // SHA-256 hex length
  });

  test("defaults path to / when not provided", async () => {
    await POST(makeRequest({ duration: 5 }));

    expect(createdRows).toHaveLength(1);
    expect(createdRows[0]!.data.path).toBe("/");
  });

  test("defaults duration to 0 when not provided", async () => {
    await POST(makeRequest({ path: "/" }));

    expect(createdRows).toHaveLength(1);
    expect(createdRows[0]!.data.duration).toBe(0);
  });

  test("returns 429 when rate limit is exceeded", async () => {
    _setTestLimiter({
      check: async () => {
        throw new Error("rate limited");
      },
    });

    const res = await POST(makeRequest({ path: "/", duration: 10 }));
    const json = await res.json();

    expect(res.status).toBe(429);
    expect(json.ok).toBe(false);
    expect(createdRows).toHaveLength(0); // no DB write
  });

  test("handles missing body gracefully", async () => {
    // Construct a request with no body — use a custom Request to avoid JSON parse issues
    const req = new Request("http://localhost/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: null,
    });

    const res = await POST(req);
    const json = await res.json();

    expect(json.ok).toBe(true);
    expect(createdRows).toHaveLength(1);
    expect(createdRows[0]!.data.path).toBe("/");
    expect(createdRows[0]!.data.duration).toBe(0);
  });

  test("handles malformed JSON body gracefully", async () => {
    const req = new Request("http://localhost/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "not valid json {{{",
    });

    const res = await POST(req);
    const json = await res.json();

    expect(json.ok).toBe(true);
    expect(createdRows).toHaveLength(1);
    expect(createdRows[0]!.data.path).toBe("/");
    expect(createdRows[0]!.data.duration).toBe(0);
  });

  test("truncates path to 500 characters max", async () => {
    const longPath = "/".repeat(600);
    await POST(makeRequest({ path: longPath, duration: 10 }));

    expect(createdRows).toHaveLength(1);
    expect(createdRows[0]!.data.path.length).toBeLessThanOrEqual(500);
  });

  test("clamps negative duration to 0", async () => {
    await POST(makeRequest({ path: "/", duration: -5 }));

    expect(createdRows).toHaveLength(1);
    expect(createdRows[0]!.data.duration).toBe(0);
  });

  test("rounds fractional duration to nearest integer", async () => {
    await POST(makeRequest({ path: "/", duration: 42.7 }));

    expect(createdRows).toHaveLength(1);
    expect(createdRows[0]!.data.duration).toBe(43);
  });

  test("sets date to today's ISO date", async () => {
    await POST(makeRequest({ path: "/", duration: 10 }));

    const today = new Date().toISOString().slice(0, 10);
    expect(createdRows[0]!.data.date).toBe(today);
  });
});
