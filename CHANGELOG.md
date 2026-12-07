# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-07

### Added

- `withinRadius` and `nearest` proximity helpers.
- `getBoundingBox` for latitude/longitude pre-filtering.
- `bearing` and `haversineDistanceMi`.
- `watchPosition` with an unsubscribe function.
- Normalized `GeolocationError` with stable `code` values.
- `isValidCoordinates` and `assertValidCoordinates` validation helpers.
- Distance/option validation (`TypeError` / `RangeError`).
- Localized and configurable `formatDistance` (`unit`, `locale`, `precision`).
- Imperial unit support (miles/feet).
- Test suite (Vitest), coverage thresholds, ESLint, Prettier.
- Continuous integration workflow.
- Full documentation, `LICENSE`, `CONTRIBUTING.md` and this changelog.

### Fixed

- Haversine result could be `NaN` for near-antipodal points due to floating-point
  rounding; the intermediate value is now clamped.
- Broken package entry points: the `module` field pointed to a file that was
  never generated. The package now ships proper ESM/CJS builds with an
  `exports` map and bundled type declarations.

### Changed

- Source split into focused modules (distance, format, proximity, geolocation,
  validation, constants, types). The public API is unchanged and additive.
- Build now uses `tsup`.

## [1.0.0] - 2026-12-07

### Added

- Initial release: `haversineDistanceKm`, `formatDistance`, `sortByProximity`
  and `getCurrentPosition`.
