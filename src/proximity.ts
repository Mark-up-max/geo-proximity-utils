import { haversineDistanceKm } from "./distance";
import { formatDistance } from "./format";
import type { Coordinates, Located, SortByProximityOptions } from "./types";
import {
  assertNonNegativeFinite,
  assertNonNegativeInteger,
  assertValidCoordinates,
} from "./validate";

type FormattingOptions = Omit<SortByProximityOptions, "limit">;

function annotate<T extends Coordinates>(
  origin: Coordinates,
  item: T,
  options: FormattingOptions,
): Located<T> {
  const distanceKm = haversineDistanceKm(origin, item);

  return {
    ...item,
    distanceKm,
    distanceLabel: formatDistance(distanceKm, options),
  };
}

function assertLimit(limit: number | undefined): void {
  if (limit !== undefined) {
    assertNonNegativeInteger(limit, "limit");
  }
}

/**
 * Sorts items by their distance to `origin`, annotating each with
 * `distanceKm` and `distanceLabel`. The input array is never mutated.
 *
 * @throws {TypeError} If the origin or any item is an invalid coordinate.
 * @throws {RangeError} If `options.limit` is not a non-negative integer.
 *
 * @example
 * ```ts
 * sortByProximity(origin, stores, { limit: 5, unit: "imperial" });
 * ```
 */
export function sortByProximity<T extends Coordinates>(
  origin: Coordinates,
  items: readonly T[],
  options: SortByProximityOptions = {},
): Array<Located<T>> {
  assertValidCoordinates(origin, "origin");
  assertLimit(options.limit);

  const { limit, ...formatting } = options;

  const sorted = items
    .map((item) => annotate(origin, item, formatting))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return limit === undefined ? sorted : sorted.slice(0, limit);
}

/**
 * Returns the items located within `radiusKm` of `origin`, sorted from nearest
 * to farthest and annotated with distance information.
 *
 * @throws {TypeError} If the origin or any item is an invalid coordinate.
 * @throws {RangeError} If `radiusKm` is invalid or `options.limit` is invalid.
 */
export function withinRadius<T extends Coordinates>(
  origin: Coordinates,
  items: readonly T[],
  radiusKm: number,
  options: SortByProximityOptions = {},
): Array<Located<T>> {
  assertValidCoordinates(origin, "origin");
  assertNonNegativeFinite(radiusKm, "radiusKm");
  assertLimit(options.limit);

  const { limit, ...formatting } = options;

  const within = items
    .map((item) => annotate(origin, item, formatting))
    .filter((item) => item.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return limit === undefined ? within : within.slice(0, limit);
}

/**
 * Returns the `count` items closest to `origin`, sorted from nearest to
 * farthest and annotated with distance information.
 *
 * @throws {TypeError} If the origin or any item is an invalid coordinate.
 * @throws {RangeError} If `count` is not a non-negative integer.
 */
export function nearest<T extends Coordinates>(
  origin: Coordinates,
  items: readonly T[],
  count = 1,
  options: FormattingOptions = {},
): Array<Located<T>> {
  assertNonNegativeInteger(count, "count");

  return sortByProximity(origin, items, { ...options, limit: count });
}
