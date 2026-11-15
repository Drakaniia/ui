import { afterEach, describe, expect, test } from "bun:test";

import { fetchContributions } from "./get-cached-contributions";

const realFetch = globalThis.fetch;

type FetchImpl = (url: string, init?: RequestInit) => Promise<Response>;

function mockFetch(impl: FetchImpl) {
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
    Promise.resolve(impl(String(input), init))) as typeof globalThis.fetch;
}

afterEach(() => {
  globalThis.fetch = realFetch;
});

/**
 * `fetchContributions` is the callback handed to `unstable_cache`, and it must
 * *reject* rather than return `[]` on failure: `unstable_cache` only writes a
 * result once its callback resolves, so a rejection leaves the cache untouched
 * and the next render retries. Returning `[]` here would instead cache "no
 * activity" for the whole revalidate window. The degrade-to-`[]` behaviour
 * lives in `getCachedContributions`, outside the cache boundary.
 */
describe("fetchContributions", () => {
  test("returns the fetched contributions", async () => {
    const activity = { count: 3, date: "2026-09-28", level: 2 };
    mockFetch(async () => Response.json({ contributions: [activity] }));

    expect(await fetchContributions("Drakaniia")).toEqual([activity]);
  });

  test("returns an empty graph when the API omits contributions", async () => {
    mockFetch(async () => Response.json({}));

    expect(await fetchContributions("Drakaniia")).toEqual([]);
  });

  test("rejects on a non-ok response", async () => {
    mockFetch(async () => new Response("nope", { status: 500 }));

    expect(fetchContributions("Drakaniia")).rejects.toThrow(
      "GitHub contributions API responded 500",
    );
  });

  test("rejects when the upstream API is unreachable", async () => {
    // Regression: this rejection used to abort prerendering the home page.
    mockFetch(async () => {
      throw new TypeError("fetch failed", {
        cause: Object.assign(new Error("ETIMEDOUT"), { code: "ETIMEDOUT" }),
      });
    });

    expect(fetchContributions("Drakaniia")).rejects.toThrow("fetch failed");
  });

  test("aborts a hung request", async () => {
    mockFetch(async (_url, init) => {
      const signal = init?.signal as AbortSignal | undefined;
      if (!signal) throw new Error("expected the request to be bounded");
      return new Promise<Response>((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(new Error("aborted")), {
          once: true,
        });
      });
    });

    expect(fetchContributions("Drakaniia")).rejects.toThrow("aborted");
  }, 10_000);
});
