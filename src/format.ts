import { FEET_PER_KM, KM_PER_MILE, METERS_PER_KM } from "./constants";
import type { FormatDistanceOptions } from "./types";
import { assertNonNegativeFinite, assertNonNegativeInteger } from "./validate";

function formatNumber(
  value: number,
  locale: string | undefined,
  options: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

function formatMetric(
  km: number,
  locale: string | undefined,
  precision: number | undefined,
): string {
  if (km < 1) {
    const meters = Math.round(km * METERS_PER_KM);
    return `${formatNumber(meters, locale, { maximumFractionDigits: 0 })} m`;
  }

  const digits = precision ?? 1;
  return `${formatNumber(km, locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })} km`;
}

function formatImperial(
  km: number,
  locale: string | undefined,
  precision: number | undefined,
): string {
  const miles = km / KM_PER_MILE;

  if (miles < 0.1) {
    const feet = Math.round(km * FEET_PER_KM);
    return `${formatNumber(feet, locale, { maximumFractionDigits: 0 })} ft`;
  }

  const digits = precision ?? 1;
  return `${formatNumber(miles, locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })} mi`;
}

/**
 * Formats a distance given in kilometers into a human-readable string, e.g.
 * `"350 m"`, `"2.4 km"`, `"328 ft"` or `"1.2 mi"`.
 *
 * @param km - Distance in kilometers. Must be finite and non-negative.
 * @param options - Unit system, locale and decimal precision.
 *
 * @throws {TypeError} If `km` is not a finite number.
 * @throws {RangeError} If `km` is negative or `precision` is invalid.
 *
 * @example
 * ```ts
 * formatDistance(0.35);                          // "350 m"
 * formatDistance(2.4);                           // "2.4 km"
 * formatDistance(2.4, { locale: "fr-FR" });      // "2,4 km"
 * formatDistance(2.4, { unit: "imperial" });     // "1.5 mi"
 * ```
 */
export function formatDistance(
  km: number,
  options: FormatDistanceOptions = {},
): string {
  if (!Number.isFinite(km)) {
    throw new TypeError("distance must be a finite number.");
  }
  assertNonNegativeFinite(km, "distance");

  const { unit = "metric", locale, precision } = options;

  if (precision !== undefined) {
    assertNonNegativeInteger(precision, "precision");
  }

  return unit === "imperial"
    ? formatImperial(km, locale, precision)
    : formatMetric(km, locale, precision);
}
