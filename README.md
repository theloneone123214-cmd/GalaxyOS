# OrbitAtlas

**Explore the universe. Understand our place in it.**

OrbitAtlas is a responsive astronomy and space-exploration website. It brings together interactive field guides, introductory science lessons and curated links to primary space-agency resources.

## Explore

- **Home** — global topic search and links to the main guides.
- **Solar System** — select planets and explore a conceptual orbital overview.
- **Deep Space** — learn about stars, nebulae, galaxies and exoplanets.
- **Missions** — browse selected NASA, ESA and ISRO missions.
- **Sky & Satellites** — understand orbit types, satellite categories and observing resources.
- **Astronomy Events** — learn about eclipses, meteor showers, planetary pairings and the Moon.
- **Learning Hub** — introductory lessons, glossary and knowledge quiz.
- **About, Contact, Privacy and Terms** — project information and feedback route.

## Technology

Next.js App Router, React, TypeScript, CSS and Lucide icons.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Quality checks

```bash
npm run typecheck
npm run build
```

GitHub Actions runs the TypeScript check before building the website on pushes to `main` and pull requests targeting `main`.

## Scientific integrity and current limitations

The current guides contain curated educational information, not live astronomical or satellite telemetry. Mission statuses and event details may change. Follow the linked official agencies and primary sources for current information. Conceptual diagrams may simplify scale, motion or appearance and are labelled where relevant.

The newsletter preview is not connected to a mailing service. There is no user account or personal dashboard feature at this stage. The sitemap and production canonical domain should be configured once a real hosting domain is selected.

## Project status

The repository contains the website source. A public production deployment and custom domain have not yet been confirmed.
