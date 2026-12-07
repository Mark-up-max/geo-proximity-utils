import { describe, expect, it } from "vitest";

import {
  bearing,
  getBoundingBox,
  haversineDistanceKm,
  haversineDistanceMi,
} from "../src/index";

const yaounde = { lat: 3.848, lng: 11.5021 };
const douala = { lat: 4.0511, lng: 9.7679 };

describe("haversineDistanceKm", () => {
  it("returns 0 for identical points", () => {
    expect(haversineDistanceKm(yaounde, { ...yaounde })).toBe(0);
  });

  it("computes a known distance", () => {
    expect(haversineDistanceKm(yaounde, douala)).toBeCloseTo(193.7, 0);
  });

  it("is symmetric", () => {
    expect(haversineDistanceKm(yaounde, douala)).toBeCloseTo(
      haversineDistanceKm(douala, yaounde),
      10,
    );
  });

  it("handles antipodal points without producing NaN", () => {
    const distance = haversineDistanceKm(
      { lat: 0, lng: 0 },
      { lat: 0, lng: 180 },
    );
    expect(Number.isNaN(distance)).toBe(false);
    expect(distance).toBeCloseTo(Math.PI * 6371, 0);
  });

  it("throws on invalid coordinates", () => {
    expect(() => haversineDistanceKm({ lat: 100, lng: 0 }, yaounde)).toThrow(
      TypeError,
    );
    expect(() => haversineDistanceKm(yaounde, { lat: 0, lng: 200 })).toThrow(
      TypeError,
    );
    expect(() =>
      haversineDistanceKm({ lat: Number.NaN, lng: 0 }, yaounde),
    ).toThrow(TypeError);
    expect(() => haversineDistanceKm(null as never, yaounde)).toThrow(
      TypeError,
    );
  });
});

describe("haversineDistanceMi", () => {
  it("returns the distance in miles", () => {
    expect(haversineDistanceMi(yaounde, douala)).toBeCloseTo(
      193.7 / 1.609344,
      0,
    );
  });
});

describe("bearing", () => {
  it("returns 0 when heading north", () => {
    expect(bearing({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(0, 5);
  });

  it("returns 90 when heading east", () => {
    expect(bearing({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(90, 5);
  });

  it("normalizes the result into [0, 360)", () => {
    const result = bearing({ lat: 0, lng: 0 }, { lat: -1, lng: -1 });
    expect(result).toBeGreaterThanOrEqual(0);
    expect(result).toBeLessThan(360);
  });

  it("throws on invalid coordinates", () => {
    expect(() => bearing({ lat: 91, lng: 0 }, { lat: 0, lng: 0 })).toThrow(
      TypeError,
    );
  });
});

describe("getBoundingBox", () => {
  it("encloses the origin and stays within valid ranges", () => {
    const box = getBoundingBox(yaounde, 50);

    expect(box.minLat).toBeLessThan(yaounde.lat);
    expect(box.maxLat).toBeGreaterThan(yaounde.lat);
    expect(box.minLng).toBeLessThan(yaounde.lng);
    expect(box.maxLng).toBeGreaterThan(yaounde.lng);
    expect(box.minLat).toBeGreaterThanOrEqual(-90);
    expect(box.maxLat).toBeLessThanOrEqual(90);
    expect(box.minLng).toBeGreaterThanOrEqual(-180);
    expect(box.maxLng).toBeLessThanOrEqual(180);
  });

  it("spans all longitudes near the poles", () => {
    const box = getBoundingBox({ lat: 90, lng: 0 }, 10);
    expect(box.minLng).toBe(-180);
    expect(box.maxLng).toBe(180);
    expect(box.maxLat).toBe(90);
  });

  it("clamps very large radii to valid ranges", () => {
    const box = getBoundingBox(yaounde, 50000);
    expect(box.minLat).toBe(-90);
    expect(box.maxLat).toBe(90);
  });

  it("validates the radius", () => {
    expect(() => getBoundingBox(yaounde, -1)).toThrow(RangeError);
    expect(() => getBoundingBox(yaounde, Number.POSITIVE_INFINITY)).toThrow(
      RangeError,
    );
  });

  it("validates the origin", () => {
    expect(() => getBoundingBox({ lat: 0, lng: 181 }, 10)).toThrow(TypeError);
  });
});
