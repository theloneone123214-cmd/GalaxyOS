# GalaxyOS — Space Explorer

GalaxyOS is now an astronomy and space-exploration app, not a launcher theme or wallpaper.

## Product direction
- Immersive, dark space navigation with searchable celestial objects.
- Solar System exploration and object information.
- Time Machine controls for historical and future-date orbital visualization.
- Source-backed scientific data, satellite tracking and deep-space catalogues as subsequent milestones.

## Scientific integrity
The current screen is an **illustrative orbital prototype**. Planet sizes, distances and orbital phases are not scale-accurate or live positions. The timeline animates a simplified periodic model; it is not connected to live ephemerides yet.

Planned authoritative integrations:
- NASA/JPL Horizons: https://ssd-api.jpl.nasa.gov/doc/horizons.html
- NASA APIs: https://api.nasa.gov/
- ISRO: https://www.isro.gov.in/
- ESA Gaia Archive: https://gea.esac.esa.int/archive/

Live satellite positions will use a maintained orbital data source with timestamps. Distant galaxies and stars will use catalogue observations and measured proper motions where available, not fictitious real-time movement.

## Build
The GitHub Actions workflow builds a debug APK on pushes to main, pull requests, or manual dispatch.
With JDK 17 and Android SDK 35: `gradle --no-daemon :app:assembleDebug`.
APK: `app/build/outputs/apk/debug/app-debug.apk`.

## Milestones
1. Interactive Solar System and time controls (current prototype).
2. JPL Horizons-backed positions, object detail and date/time queries.
3. Satellite tracker with source timestamps and orbital freshness.
4. Star, nebula, exoplanet and galaxy catalogues.
5. Deep-space navigation, education and observation layers.
