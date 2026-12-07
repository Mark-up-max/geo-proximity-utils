import { EARTH_RADIUS_KM, KM_PER_MILE } from "./constants";
import type { BoundingBox, Coordinates } from "./types";
import { assertNonNegativeFinite, assertValidCoordinates } from "./validate";

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Computes the great-circle distance in kilometers between two coordinates
 * using the Haversine formula.
 *
 * @throws {TypeError} If either coordinate is invalid.
 *
 * @example
 * ```ts
 * haversineDistanceKm(
 *   { lat: 3.848, lng: 11.5021 },
 *   { lat: 4.0511, lng: 9.7679 },
 * ); // ≈ 193.7
 * ```
 */
export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  assertValidCoordinates(a, "a");
  assertValidCoordinates(b, "b");

  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;

  // Clamp to [0, 1] to avoid NaN from floating-point rounding for
  // near-antipodal points, where `h` can drift slightly above 1.
  const clamped = Math.min(1, Math.max(0, h));

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(clamped));
}

/**
 * Computes the great-circle distance in statute miles between two coordinates.
 *
 * @throws {TypeError} If either coordinate is invalid.
 */
export function haversineDistanceMi(a: Coordinates, b: Coordinates): number {
  return haversineDistanceKm(a, b) / KM_PER_MILE;
}

/**
 * Computes the initial bearing (forward azimuth) in degrees from `a` to `b`,
 * normalized to the `[0, 360)` range, where 0° is north.
 *
 * @throws {TypeError} If either coordinate is invalid.
 */
export function bearing(a: Coordinates, b: Coordinates): number {
  assertValidCoordinates(a, "a");
  assertValidCoordinates(b, "b");

  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLng = toRad(b.lng - a.lng);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

  const degrees = (Math.atan2(y, x) * 180) / Math.PI;
  return (degrees + 360) % 360;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes the axis-aligned latitude/longitude bounding box that encloses a
 * circle of `radiusKm` around `origin`. Useful to pre-filter candidates in a
 * database before applying an exact distance check.
 *
 * The box is clamped to the valid coordinate ranges. Circles that cross the
 * antimeridian are returned as the full longitude span.
 *
 * @throws {TypeError} If `origin` is invalid.
 * @throws {RangeError} If `radiusKm` is not a finite, non-negative number.
 */
export function getBoundingBox(
  origin: Coordinates,
  radiusKm: number,
): BoundingBox {
  assertValidCoordinates(origin, "origin");
  assertNonNegativeFinite(radiusKm, "radiusKm");

  const angular = radiusKm / EARTH_RADIUS_KM;
  const latDelta = (angular * 180) / Math.PI;

  const cosLat = Math.cos(toRad(origin.lat));
  const lngDelta =
    Math.abs(cosLat) < 1e-12
      ? 180
      : (angular / Math.abs(cosLat)) * (180 / Math.PI);

  return {
    minLat: clamp(origin.lat - latDelta, -90, 90),
    maxLat: clamp(origin.lat + latDelta, -90, 90),
    minLng: lngDelta >= 180 ? -180 : clamp(origin.lng - lngDelta, -180, 180),
    maxLng: lngDelta >= 180 ? 180 : clamp(origin.lng + lngDelta, -180, 180),
  };
}
