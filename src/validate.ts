import type { Coordinates } from "./types";

/**
 * Returns `true` when `value` is a well-formed geographic coordinate:
 * finite `lat`/`lng` numbers within the WGS 84 valid ranges.
 */
export function isValidCoordinates(value: unknown): value is Coordinates {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const { lat, lng } = value as Record<string, unknown>;

  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Throws a {@link TypeError} if `value` is not a valid {@link Coordinates}.
 */
export function assertValidCoordinates(
  value: unknown,
  name = "coordinates",
): asserts value is Coordinates {
  if (!isValidCoordinates(value)) {
    throw new TypeError(
      `${name} must be a valid coordinate: { lat: [-90, 90], lng: [-180, 180] } with finite numbers.`,
    );
  }
}

/**
 * Throws a {@link RangeError} unless `value` is a finite, non-negative number.
 */
export function assertNonNegativeFinite(
  value: number,
  name: string,
): asserts value is number {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite, non-negative number.`);
  }
}

/**
 * Throws a {@link RangeError} unless `value` is a non-negative integer.
 */
export function assertNonNegativeInteger(
  value: number,
  name: string,
): asserts value is number {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative integer.`);
  }
}
