# geo-proximity-utils

Zero-dependency TypeScript utilities for browser geolocation, Haversine distance calculation, proximity sorting & filtering, bounding boxes, bearing, and human-readable distance formatting.

- **Zero runtime dependencies** — tiny and tree-shakeable.
- **Type-safe** — written in strict TypeScript, ships its own types.
- **Dual format** — ESM and CommonJS builds with sourcemaps.
- **Input validation** — invalid coordinates and options throw explicit errors instead of failing silently.
- **SSR-safe** — geolocation helpers gracefully reject with a stable error code outside the browser.
- **Localized output** — distance strings use `Intl.NumberFormat`.

## Installation

```bash
npm install geo-proximity-utils
```

Works with Node.js ≥ 18, all modern browsers, and any bundler (Vite, webpack, esbuild, Rollup…).

## Quick start

```ts
import {
  haversineDistanceKm,
  formatDistance,
  sortByProximity,
} from "geo-proximity-utils";

const yaounde = { lat: 3.848, lng: 11.5021 };
const douala = { lat: 4.0511, lng: 9.7679 };

haversineDistanceKm(yaounde, douala); // ≈ 193.7
formatDistance(193.7); // "193.7 km"

const stores = [
  { id: "a", lat: 3.87, lng: 11.51, name: "Bastos" },
  { id: "b", lat: 3.9, lng: 11.48, name: "Mvog-Mbi" },
];

const nearby = sortByProximity(yaounde, stores, { limit: 5 });
// [{ id, lat, lng, name, distanceKm, distanceLabel }, ...] sorted nearest-first
```

## API

### Types

| Type                     | Description                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| `Coordinates`            | `{ lat: number; lng: number }` in decimal degrees.                                          |
| `DistanceUnit`           | `"metric" \| "imperial"`.                                                                   |
| `FormatDistanceOptions`  | `{ unit?, locale?, precision? }`.                                                           |
| `SortByProximityOptions` | `FormatDistanceOptions & { limit? }`.                                                       |
| `Located<T>`             | `T & { distanceKm: number; distanceLabel: string }`.                                        |
| `BoundingBox`            | `{ minLat, maxLat, minLng, maxLng }`.                                                       |
| `GeolocationErrorCode`   | `"PERMISSION_DENIED" \| "POSITION_UNAVAILABLE" \| "TIMEOUT" \| "UNSUPPORTED" \| "UNKNOWN"`. |

### Distance

#### `haversineDistanceKm(a, b): number`

Great-circle distance in kilometers between two coordinates.

```ts
haversineDistanceKm({ lat: 3.848, lng: 11.5021 }, { lat: 4.0511, lng: 9.7679 });
// 193.69...
```

#### `haversineDistanceMi(a, b): number`

Same distance expressed in statute miles.

#### `bearing(a, b): number`

Initial bearing (forward azimuth) in degrees, normalized to `[0, 360)`, where `0` is north.

```ts
bearing({ lat: 0, lng: 0 }, { lat: 0, lng: 1 }); // 90
```

#### `getBoundingBox(origin, radiusKm): BoundingBox`

Latitude/longitude box enclosing a circle of `radiusKm`. Useful to pre-filter candidates in a database before an exact distance check.

```ts
getBoundingBox(yaounde, 10);
// { minLat, maxLat, minLng, maxLng }
```

### Formatting

#### `formatDistance(km, options?): string`

Human-readable distance. Sub-kilometer values render in meters (feet for imperial); larger values in kilometers (miles).

```ts
formatDistance(0.35); // "350 m"
formatDistance(2.4); // "2.4 km"
formatDistance(2.4, { locale: "fr-FR" }); // "2,4 km"
formatDistance(2.4, { unit: "imperial" }); // "1.5 mi"
formatDistance(2.4, { precision: 2 }); // "2.40 km"
```

### Proximity

#### `sortByProximity(origin, items, options?): Located<T>[]`

Returns a new array sorted nearest-first, each item annotated with `distanceKm` and `distanceLabel`. The input is never mutated.

```ts
sortByProximity(origin, stores, { limit: 5, unit: "imperial" });
```

#### `withinRadius(origin, items, radiusKm, options?): Located<T>[]`

Returns items within `radiusKm`, sorted nearest-first.

```ts
withinRadius(origin, stores, 5); // stores within 5 km
```

#### `nearest(origin, items, count?, options?): Located<T>[]`

Returns the `count` closest items (defaults to `1`).

```ts
nearest(origin, stores, 3);
```

### Geolocation (browser)

#### `getCurrentPosition(options?): Promise<Coordinates>`

Promisified `navigator.geolocation.getCurrentPosition`. Rejects with a `GeolocationError` when unsupported, denied, unavailable, or timed out.

```ts
import { getCurrentPosition, GeolocationError } from "geo-proximity-utils";

try {
  const { lat, lng } = await getCurrentPosition();
  console.log(lat, lng);
} catch (error) {
  if (error instanceof GeolocationError && error.code === "PERMISSION_DENIED") {
    // ask the user to enable location access
  }
}
```

#### `watchPosition(handlers, options?): () => void`

Wraps `navigator.geolocation.watchPosition`. Returns an unsubscribe function.

```ts
const stop = watchPosition({
  onSuccess: ({ lat, lng }) => console.log(lat, lng),
  onError: (error) => console.error(error.code),
});

// later
stop();
```

#### `GeolocationError`

A subclass of `Error` with a stable `code` and an original `cause`.

### Validation

#### `isValidCoordinates(value): value is Coordinates`

Narrows any value to `Coordinates`, checking finite ranges (`lat ∈ [-90, 90]`, `lng ∈ [-180, 180]`).

#### `assertValidCoordinates(value, name?): asserts value is Coordinates`

Throws a `TypeError` when the value is not a valid coordinate.

### Constants

`EARTH_RADIUS_KM`, `KM_PER_MILE`, `METERS_PER_KM`, `FEET_PER_KM`.

## Behavior & guarantees

- All distance and option inputs are validated; invalid values throw `TypeError` or `RangeError`.
- `sortByProximity`, `withinRadius` and `nearest` never mutate their inputs.
- Distances use the Haversine formula (mean Earth radius), accurate to roughly 0.5%.
- Geolocation functions never touch `navigator` when it is undefined, so importing the package is SSR-safe.

## Development

```bash
npm install
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run test         # vitest run
npm run test:coverage
npm run build        # tsup (ESM + CJS + types)
npm run format       # prettier --write .
```

## License

MIT © Mark William Enguene Mbala — see [LICENSE](./LICENSE).
