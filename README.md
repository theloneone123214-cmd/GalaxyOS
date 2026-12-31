# OrbitAtlas

**Explore the universe. Understand our place in it.**

OrbitAtlas is a responsive astronomy and space-exploration website. It brings together interactive field guides, introductory science lessons and curated links to primary space-agency resources.

## Explore

- **Home** — global topic search and links to the main guides.
- **Solar System** — select planets and explore a conceptual orbital overview.
- **Deep Space** — learn about stars, nebulae, galaxies and exoplanets.
- **Missions** — browse selected NASA, ESA and ISRO missions.
- **Sky & Satellites** — understand orbit types, satellite categories and observing resources.
- **Live ISS Tracker** — calculate the International Space Station’s current sub-satellite position and 90-minute projected ground track from CelesTrak orbital elements using SGP4. Orbital elements are cached in line with CelesTrak’s two-hour refresh guidance.
- **Astronomy Events** — learn about eclipses, meteor showers, planetary pairings and the Moon.
- **Learning Hub** — introductory lessons, glossary and knowledge quiz.
- **Daily Discovery** — NASA Astronomy Picture of the Day, with date selection, image/video support, explanation and credits.
- **Sky Conditions** — opt-in local cloud cover, visibility, precipitation and hourly outlook from Open-Meteo; sunrise, sunset and twilight times; plus Moon phase, illuminated fraction and next new/full Moon times from the Astronomy Engine ephemeris. After opt-in location sharing, it calculates the next moonrise and moonset within a 24-hour search window; these are ephemeris estimates, not visibility guarantees.
- **Dark Skies** — an interactive Bortle 1–9 guide to light pollution, skyglow, observing expectations and practical night-vision tips. It does not claim to measure a visitor’s local sky brightness.
- **Space Weather** — live NOAA SWPC planetary K-index observations and outlook, latest solar-wind speed, official geomagnetic/radio/radiation scale snapshot and recent NOAA bulletins. Feeds fail independently so a partial upstream outage does not hide available data. Data is validated and cached briefly; the page preserves observed, estimated and predicted labels.
- **About, Contact, Privacy and Terms** — project information and feedback route.

## Technology

Next.js 15.5.31 (security-patched Maintenance LTS), React 19.3.1, TypeScript, CSS and Lucide icons. Framework and React runtime versions are pinned explicitly to keep CI and deployments reproducible; review vendor security releases before each deployment.

## NASA APOD configuration

The APOD server route uses NASA’s current APOD Basic WordPress JSON endpoint. It does not require an API key. NASA’s legacy `api.nasa.gov/planetary/apod` endpoint was retired in December 2026; this project uses the replacement service and its dated-entry route.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Security baseline

The Next.js application disables the framework-identifying response header and applies baseline browser security headers: MIME-sniffing protection, frame denial, strict-origin referrer handling and a restrictive permissions policy. Geolocation remains available to the site because the Sky Conditions feature requests it only after an explicit visitor action. These headers are a baseline, not a substitute for a production security review or a tailored Content Security Policy. Next.js is pinned to 15.5.31, the December 15, 2026 security release; React and React DOM are pinned together at 19.3.1. Re-check the official security advisories and supported release line before deploying.

## Quality checks

```bash
npm run typecheck
npm run build
```

GitHub Actions runs the TypeScript check before building the website on pushes to `main` and pull requests targeting `main`.

## Scientific integrity and current limitations

The current guides contain curated educational information, not live astronomical or satellite telemetry. The ISS tracker is the exception: it calculates a live position and projected ground track from cached public orbital elements using SGP4, but is not a precision navigation or location-specific visibility service. Sky Conditions uses live weather and solar-twilight services when location is explicitly shared; Moon phase, illumination and local Moon rise/set times are calculated with the Astronomy Engine library (MIT license), including its standard atmospheric-refraction model; actual visibility depends on local horizon and atmospheric conditions. Space Weather uses public NOAA SWPC feeds; Kp is a global geomagnetic index, not a local aurora forecast. Mission statuses and event details may change. Follow the linked official agencies and primary sources for current information. Conceptual diagrams may simplify scale, motion or appearance and are labelled where relevant.

The newsletter preview is not connected to a mailing service. There is no user account or personal dashboard feature at this stage. The sitemap and production canonical domain should be configured once a real hosting domain is selected.

## Project status

The repository contains the website source. A public production deployment and custom domain have not yet been confirmed.
