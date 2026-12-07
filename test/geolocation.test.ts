import { afterEach, describe, expect, it, vi } from "vitest";

import {
  GeolocationError,
  getCurrentPosition,
  watchPosition,
} from "../src/index";

function position(lat: number, lng: number): GeolocationPosition {
  return {
    coords: {
      latitude: lat,
      longitude: lng,
      accuracy: 1,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
    },
    timestamp: Date.now(),
  } as GeolocationPosition;
}

function positionError(
  code: number,
  message = "boom",
): GeolocationPositionError {
  return { code, message } as GeolocationPositionError;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("getCurrentPosition", () => {
  it("resolves to coordinates on success", async () => {
    const getCurrentPositionMock = vi.fn((success: PositionCallback) =>
      success(position(1, 2)),
    );
    vi.stubGlobal("navigator", {
      geolocation: { getCurrentPosition: getCurrentPositionMock },
    });

    await expect(getCurrentPosition()).resolves.toEqual({ lat: 1, lng: 2 });
    expect(getCurrentPositionMock).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      expect.objectContaining({ enableHighAccuracy: true }),
    );
  });

  it("rejects with UNSUPPORTED when geolocation is missing", async () => {
    vi.stubGlobal("navigator", {});

    await expect(getCurrentPosition()).rejects.toMatchObject({
      name: "GeolocationError",
      code: "UNSUPPORTED",
    });
  });

  it("rejects with UNSUPPORTED when geolocation is null", async () => {
    vi.stubGlobal("navigator", { geolocation: null });

    await expect(getCurrentPosition()).rejects.toMatchObject({
      code: "UNSUPPORTED",
    });
  });

  it.each([
    [1, "PERMISSION_DENIED"],
    [2, "POSITION_UNAVAILABLE"],
    [3, "TIMEOUT"],
    [4, "UNKNOWN"],
  ])("maps browser error code %i to %s", async (code, expected) => {
    vi.stubGlobal("navigator", {
      geolocation: {
        getCurrentPosition: vi.fn(
          (_success: PositionCallback, error: PositionErrorCallback) =>
            error(positionError(code)),
        ),
      },
    });

    await expect(getCurrentPosition()).rejects.toMatchObject({
      code: expected,
    });
  });

  it("rejects when the browser returns an invalid position", async () => {
    vi.stubGlobal("navigator", {
      geolocation: {
        getCurrentPosition: vi.fn((success: PositionCallback) =>
          success(position(200, 0)),
        ),
      },
    });

    await expect(getCurrentPosition()).rejects.toBeInstanceOf(GeolocationError);
  });
});

describe("watchPosition", () => {
  it("forwards positions and stops watching on cleanup", () => {
    const clearWatch = vi.fn();
    let success: PositionCallback | undefined;
    const watch = vi.fn((callback: PositionCallback) => {
      success = callback;
      return 42;
    });
    vi.stubGlobal("navigator", {
      geolocation: { watchPosition: watch, clearWatch },
    });

    const onSuccess = vi.fn();
    const stop = watchPosition({ onSuccess });
    success?.(position(3, 4));

    expect(onSuccess).toHaveBeenCalledWith({ lat: 3, lng: 4 });

    stop();
    expect(clearWatch).toHaveBeenCalledWith(42);
  });

  it("reports unsupported environments through onError", () => {
    vi.stubGlobal("navigator", {});

    const onError = vi.fn();
    const stop = watchPosition({ onSuccess: vi.fn(), onError });

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ code: "UNSUPPORTED" }),
    );
    expect(() => stop()).not.toThrow();
  });

  it("normalizes watch errors", () => {
    let errorCallback: PositionErrorCallback | undefined;
    vi.stubGlobal("navigator", {
      geolocation: {
        watchPosition: vi.fn(
          (_success: PositionCallback, error: PositionErrorCallback) => {
            errorCallback = error;
            return 1;
          },
        ),
        clearWatch: vi.fn(),
      },
    });

    const onError = vi.fn();
    watchPosition({ onSuccess: vi.fn(), onError });
    errorCallback?.(positionError(1));

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ code: "PERMISSION_DENIED" }),
    );
  });

  it("wraps unexpected errors thrown by the success handler", () => {
    let success: PositionCallback | undefined;
    vi.stubGlobal("navigator", {
      geolocation: {
        watchPosition: vi.fn((callback: PositionCallback) => {
          success = callback;
          return 1;
        }),
        clearWatch: vi.fn(),
      },
    });

    const onError = vi.fn();
    watchPosition({
      onSuccess: () => {
        throw new Error("consumer error");
      },
      onError,
    });
    success?.(position(1, 1));

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ code: "UNKNOWN" }),
    );
  });

  it("reports invalid positions returned by the browser", () => {
    let success: PositionCallback | undefined;
    vi.stubGlobal("navigator", {
      geolocation: {
        watchPosition: vi.fn((callback: PositionCallback) => {
          success = callback;
          return 1;
        }),
        clearWatch: vi.fn(),
      },
    });

    const onError = vi.fn();
    watchPosition({ onSuccess: vi.fn(), onError });
    success?.(position(200, 0));

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ code: "POSITION_UNAVAILABLE" }),
    );
  });
});
