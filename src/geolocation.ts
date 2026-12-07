import type { Coordinates } from "./types";
import { isValidCoordinates } from "./validate";

/**
 * Normalized geolocation failure codes.
 */
export type GeolocationErrorCode =
  | "PERMISSION_DENIED"
  | "POSITION_UNAVAILABLE"
  | "TIMEOUT"
  | "UNSUPPORTED"
  | "UNKNOWN";

/**
 * Error thrown/rejected by the geolocation helpers, exposing a stable `code`
 * that is independent of the browser-specific `GeolocationPositionError`.
 */
export class GeolocationError extends Error {
  public readonly code: GeolocationErrorCode;
  public readonly cause?: unknown;

  constructor(code: GeolocationErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = "GeolocationError";
    this.code = code;
    this.cause = cause;
  }
}

const DEFAULT_POSITION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 10000,
};

const ERROR_MESSAGES: Record<GeolocationErrorCode, string> = {
  PERMISSION_DENIED: "Geolocation permission was denied.",
  POSITION_UNAVAILABLE: "The current position is unavailable.",
  TIMEOUT: "The geolocation request timed out.",
  UNSUPPORTED: "Geolocation is not supported in this environment.",
  UNKNOWN: "An unknown geolocation error occurred.",
};

function getGeolocation(): Geolocation | undefined {
  if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
    return undefined;
  }
  return navigator.geolocation ?? undefined;
}

function toCoordinates(position: GeolocationPosition): Coordinates {
  const coordinates: Coordinates = {
    lat: position.coords.latitude,
    lng: position.coords.longitude,
  };

  if (!isValidCoordinates(coordinates)) {
    throw new GeolocationError(
      "POSITION_UNAVAILABLE",
      "The browser returned an invalid position.",
    );
  }

  return coordinates;
}

function normalizeError(error: GeolocationPositionError): GeolocationError {
  switch (error.code) {
    case 1:
      return new GeolocationError("PERMISSION_DENIED", error.message, error);
    case 2:
      return new GeolocationError("POSITION_UNAVAILABLE", error.message, error);
    case 3:
      return new GeolocationError("TIMEOUT", error.message, error);
    default:
      return new GeolocationError("UNKNOWN", error.message, error);
  }
}

/**
 * Promisified wrapper around `navigator.geolocation.getCurrentPosition`.
 *
 * Rejects with a {@link GeolocationError} (stable `code`) when geolocation is
 * unsupported, denied, unavailable, or times out.
 *
 * @example
 * ```ts
 * try {
 *   const { lat, lng } = await getCurrentPosition();
 * } catch (error) {
 *   if (error instanceof GeolocationError && error.code === "PERMISSION_DENIED") {
 *     // handle denial
 *   }
 * }
 * ```
 */
export function getCurrentPosition(
  options: PositionOptions = DEFAULT_POSITION_OPTIONS,
): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    const geolocation = getGeolocation();

    if (!geolocation) {
      reject(new GeolocationError("UNSUPPORTED", ERROR_MESSAGES.UNSUPPORTED));
      return;
    }

    geolocation.getCurrentPosition(
      (position) => {
        try {
          resolve(toCoordinates(position));
        } catch (error) {
          reject(error);
        }
      },
      (error) => reject(normalizeError(error)),
      options,
    );
  });
}

/**
 * Handlers accepted by {@link watchPosition}.
 */
export interface WatchPositionHandlers {
  /** Called whenever a new position is available. */
  onSuccess: (coordinates: Coordinates) => void;
  /** Called when an error occurs. */
  onError?: (error: GeolocationError) => void;
}

/**
 * Wraps `navigator.geolocation.watchPosition` and returns an unsubscribe
 * function that stops watching.
 *
 * @example
 * ```ts
 * const stop = watchPosition({
 *   onSuccess: ({ lat, lng }) => console.log(lat, lng),
 *   onError: (error) => console.error(error.code),
 * });
 * // later
 * stop();
 * ```
 */
export function watchPosition(
  handlers: WatchPositionHandlers,
  options: PositionOptions = DEFAULT_POSITION_OPTIONS,
): () => void {
  const geolocation = getGeolocation();

  if (!geolocation) {
    handlers.onError?.(
      new GeolocationError("UNSUPPORTED", ERROR_MESSAGES.UNSUPPORTED),
    );
    return () => {
      /* no-op: nothing to clear */
    };
  }

  const watchId = geolocation.watchPosition(
    (position) => {
      try {
        handlers.onSuccess(toCoordinates(position));
      } catch (error) {
        handlers.onError?.(
          error instanceof GeolocationError
            ? error
            : new GeolocationError("UNKNOWN", ERROR_MESSAGES.UNKNOWN, error),
        );
      }
    },
    (error) => handlers.onError?.(normalizeError(error)),
    options,
  );

  return () => geolocation.clearWatch(watchId);
}
