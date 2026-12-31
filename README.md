# OrbitAtlas

**Explore the universe. Understand our place in it.**

OrbitAtlas is being rebuilt as a mobile-first, immersive 3D cosmic explorer. The primary experience is designed around moving between cosmic scales rather than browsing a conventional collection of astronomy pages.

## Immersive experience

Open the experience at `/experience` to explore the current interactive prototype:

- **Observable-universe overview** — select illustrative representations of the Milky Way and Andromeda.
- **Galaxy view** — inspect a spiral-galaxy scene; in the Milky Way view, select the approximate Solar System location in the Orion Arm.
- **Solar System** — explore the Sun, planets and selected natural satellites.
- **Direct manipulation** — drag to rotate the view, pinch or scroll to zoom, select objects to focus, and use the back/reset controls to navigate.
- **Motion controls** — pause orbital animation or change its playback speed.

The 3D galaxy representations are artistic navigation models, not measured maps. The Solar System marker, scene distances, orbital paths, body sizes and speeds are compressed or illustrative and are not to scale. The current galaxy overview is not a catalogue of observed galaxies, and the Andromeda scene is not a scientific reconstruction.

## Scientific data direction

The project records a research and integration plan in [ASTRONOMY_DATA_SOURCES.md](./ASTRONOMY_DATA_SOURCES.md). Candidate primary sources include NASA Exoplanet Archive, NASA/IPAC Extragalactic Database, ESA Gaia Archive, MAST, SIMBAD, VizieR, JPL Horizons, NASA 3D Resources and NASA Scientific Visualization Studio.

Future data-driven layers must preserve source attribution, units, coordinate frames, observation epochs, uncertainties and licensing. A sky position must not be presented as a true 3D location without a defensible distance estimate. Observations, derived catalogue values, simulations and artistic illustrations must be visually distinguished.

## Technology

Next.js 15.5.31, React 19.3.1, TypeScript, Three.js, React Three Fiber, Drei, CSS and Lucide icons.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 and choose the immersive experience. For Android, run the development server in Termux with `--hostname 127.0.0.1`, then open `http://localhost:3000` in Chrome on the same device.

## Quality checks

```bash
npm run typecheck
npm run build
```

GitHub Actions runs the TypeScript check before building the website on pushes to `main` and pull requests targeting `main`.

## Development status

The immersive rebuild is being developed on the `immersive-universe-rebuild` branch and tracked in draft pull request #1. It has not been merged or deployed. CI success verifies the repository checks, not real-device rendering or touch interaction; Android browser testing remains necessary before treating the experience as release-ready.
