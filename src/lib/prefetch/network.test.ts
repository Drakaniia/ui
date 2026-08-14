import { describe, expect, test } from "bun:test";
import { shouldPrefetchImages } from "./network";

describe("shouldPrefetchImages", () => {
  test("allows image prefetching when there is no connection info", () => {
    expect(shouldPrefetchImages(undefined)).toBe(true);
    expect(shouldPrefetchImages(null)).toBe(true);
  });

  test("allows image prefetching on fast connections", () => {
    expect(shouldPrefetchImages({ effectiveType: "4g" })).toBe(true);
    expect(shouldPrefetchImages({ effectiveType: "3g" })).toBe(true);
    expect(shouldPrefetchImages({ effectiveType: "wifi" })).toBe(true);
  });

  test("blocks image prefetching when the user has saveData enabled", () => {
    expect(shouldPrefetchImages({ saveData: true })).toBe(false);
    expect(shouldPrefetchImages({ saveData: true, effectiveType: "4g" })).toBe(
      false,
    );
  });

  test("blocks image prefetching on slow cellular connections", () => {
    expect(shouldPrefetchImages({ effectiveType: "slow-2g" })).toBe(false);
    expect(shouldPrefetchImages({ effectiveType: "2g" })).toBe(false);
  });

  test("still allows image prefetching when effectiveType is unknown", () => {
    expect(shouldPrefetchImages({ saveData: false })).toBe(true);
    expect(shouldPrefetchImages({})).toBe(true);
  });
});
