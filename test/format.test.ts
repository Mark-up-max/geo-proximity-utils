import { describe, expect, it } from "vitest";

import { formatDistance } from "../src/index";

describe("formatDistance", () => {
  it("formats sub-kilometer distances in meters", () => {
    expect(formatDistance(0.35)).toBe("350 m");
    expect(formatDistance(0.999)).toBe("999 m");
    expect(formatDistance(0)).toBe("0 m");
  });

  it("formats kilometers with one decimal by default", () => {
    expect(formatDistance(2.4, { locale: "en-US" })).toBe("2.4 km");
  });

  it("respects the precision option", () => {
    expect(formatDistance(2.4, { locale: "en-US", precision: 2 })).toBe(
      "2.40 km",
    );
    expect(formatDistance(1234.4, { locale: "en-US", precision: 0 })).toBe(
      "1,234 km",
    );
  });

  it("localizes numbers", () => {
    expect(formatDistance(2.4, { locale: "fr-FR" })).toBe("2,4 km");
  });

  it("formats imperial distances in miles", () => {
    expect(
      formatDistance(1.609344, { locale: "en-US", unit: "imperial" }),
    ).toBe("1.0 mi");
  });

  it("formats very short imperial distances in feet", () => {
    expect(formatDistance(0.1, { locale: "en-US", unit: "imperial" })).toBe(
      "328 ft",
    );
  });

  it("rejects non-finite input", () => {
    expect(() => formatDistance(Number.NaN)).toThrow(TypeError);
    expect(() => formatDistance(Number.POSITIVE_INFINITY)).toThrow(TypeError);
  });

  it("rejects negative distances", () => {
    expect(() => formatDistance(-1)).toThrow(RangeError);
  });

  it("rejects invalid precision", () => {
    expect(() => formatDistance(1, { precision: -1 })).toThrow(RangeError);
    expect(() => formatDistance(1, { precision: 1.5 })).toThrow(RangeError);
  });
});
