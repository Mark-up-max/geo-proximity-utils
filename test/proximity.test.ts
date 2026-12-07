import { describe, expect, it } from "vitest";

import { nearest, sortByProximity, withinRadius } from "../src/index";

const origin = { lat: 0, lng: 0 };
const near = { id: "near", lat: 0, lng: 1 };
const mid = { id: "mid", lat: 0, lng: 1.5 };
const far = { id: "far", lat: 0, lng: 2 };
const items = [far, near, mid];

describe("sortByProximity", () => {
  it("sorts ascending by distance and annotates each item", () => {
    const result = sortByProximity(origin, items);

    expect(result.map((item) => item.id)).toEqual(["near", "mid", "far"]);
    expect(result[0].distanceKm).toBeCloseTo(111.19, 0);
    expect(typeof result[0].distanceLabel).toBe("string");
  });

  it("does not mutate the input array", () => {
    const copy = [...items];
    sortByProximity(origin, items);
    expect(items).toEqual(copy);
  });

  it("applies limit and formatting options", () => {
    const result = sortByProximity(origin, items, {
      limit: 2,
      unit: "imperial",
    });

    expect(result).toHaveLength(2);
    expect(result[0].distanceLabel).toMatch(/mi$/);
  });

  it("accepts a zero limit", () => {
    expect(sortByProximity(origin, items, { limit: 0 })).toHaveLength(0);
  });

  it("validates the limit", () => {
    expect(() => sortByProximity(origin, items, { limit: -1 })).toThrow(
      RangeError,
    );
    expect(() => sortByProximity(origin, items, { limit: 1.5 })).toThrow(
      RangeError,
    );
  });

  it("validates the origin", () => {
    expect(() => sortByProximity({ lat: 200, lng: 0 }, items)).toThrow(
      TypeError,
    );
  });
});

describe("withinRadius", () => {
  it("filters items by radius and sorts them", () => {
    const result = withinRadius(origin, items, 130);
    expect(result.map((item) => item.id)).toEqual(["near"]);
  });

  it("applies the limit after filtering", () => {
    const result = withinRadius(origin, items, 300, { limit: 2 });
    expect(result.map((item) => item.id)).toEqual(["near", "mid"]);
  });

  it("validates the radius", () => {
    expect(() => withinRadius(origin, items, -1)).toThrow(RangeError);
  });

  it("validates the limit", () => {
    expect(() => withinRadius(origin, items, 10, { limit: -1 })).toThrow(
      RangeError,
    );
  });
});

describe("nearest", () => {
  it("returns the closest items", () => {
    expect(nearest(origin, items, 2).map((item) => item.id)).toEqual([
      "near",
      "mid",
    ]);
  });

  it("defaults to a single item", () => {
    expect(nearest(origin, items).map((item) => item.id)).toEqual(["near"]);
  });

  it("validates the count", () => {
    expect(() => nearest(origin, items, -1)).toThrow(RangeError);
    expect(() => nearest(origin, items, 1.2)).toThrow(RangeError);
  });
});
