# geo-proximity-utils

Zero-dependency TypeScript utilities for browser geolocation, Haversine distance calculation, proximity sorting, and human-readable distance formatting.

## Installation

```bash
npm install geo-proximity-utils
```

## Usage

```ts
import {
  getCurrentPosition,
  haversineDistanceKm,
  sortByProximity,
  formatDistance,
} from "geo-proximity-utils";

const yaounde = { lat: 3.848, lng: 11.5021 };
const douala = { lat: 4.0511, lng: 9.7679 };

console.log(formatDistance(haversineDistanceKm(yaounde, douala))); // "206.3 km"
```

## License

MIT © Mark William Enguene Mbala
