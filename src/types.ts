/**
 * A geographic point expressed in decimal degrees.
 */
export interface Coordinates {
  /** Latitude in decimal degrees, between -90 and 90. */
  lat: number;
  /** Longitude in decimal degrees, between -180 and 180. */
  lng: number;
}

/**
 * Measurement system used when formatting a distance.
 */
export type DistanceUnit = "metric" | "imperial";

/**
 * Options accepted by {@link formatDistance}.
 */
export interface FormatDistanceOptions {
  /** Measurement system. Defaults to `"metric"`. */
  unit?: DistanceUnit;
  /** BCP 47 locale used for number formatting (e.g. `"fr-FR"`). */
  locale?: string;
  /** Fixed number of decimal places for the major unit. Defaults to `1`. */
  precision?: number;
}

/**
 * Options accepted by {@link sortByProximity} and {@link nearest}.
 */
export interface SortByProximityOptions extends FormatDistanceOptions {
  /** Maximum number of items to return. Must be a non-negative integer. */
  limit?: number;
}

/**
 * An item annotated with its computed distance to an origin.
 */
export type Located<T> = T & {
  /** Distance from the origin in kilometers. */
  distanceKm: number;
  /** Human-readable distance, e.g. `"350 m"` or `"2.4 km"`. */
  distanceLabel: string;
};

/**
 * An axis-aligned latitude/longitude box.
 */
export interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}
