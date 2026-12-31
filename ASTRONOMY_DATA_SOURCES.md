# Astronomy data and asset integration plan

This document records primary and specialist sources for expanding OrbitAtlas beyond the Solar System. It is a research and implementation guide, not a claim that every listed dataset is already integrated.

## Core object and position catalogues

| Source | Best use in OrbitAtlas | Integration notes |
|---|---|---|
| NASA/JPL Solar System Dynamics — Horizons | Ephemerides for planets, natural satellites, small bodies and spacecraft | Use observer- and time-specific vectors; cache server-side and preserve time scale and reference frame. https://ssd.jpl.nasa.gov/horizons/ |
| NASA/JPL Small-Body Database | Asteroid and comet identifiers, orbital elements and physical parameters | Treat orbital elements as epoch-dependent; expose uncertainty and data epoch. https://ssd.jpl.nasa.gov/tools/sbdb_query.html |
| NASA Exoplanet Archive | Confirmed exoplanets, host stars and measured parameters | Keep discovery status and parameter reference/uncertainty. https://exoplanetarchive.ipac.caltech.edu/ |
| NASA/IPAC NED | Extragalactic object names, redshifts, distances, classifications and references | Distances may be model-dependent; do not treat redshift as a direct distance without a cosmology assumption. https://ned.ipac.caltech.edu/ |
| ESA Gaia Archive | Milky Way star astrometry, photometry and motion | Respect release/version, parallax uncertainty, quality flags and extinction. https://gea.esac.esa.int/archive/ |
| CDS SIMBAD | Cross-identifications, object types, coordinates and bibliography | Use as an object-resolution layer; preserve source identifiers and references. https://simbad.cds.unistra.fr/ |
| VizieR | Published astronomical catalogues | Record catalogue identifier, publication and column units. https://vizier.cds.unistra.fr/ |

## Telescope imagery and observations

| Source | Best use | Integration notes |
|---|---|---|
| Mikulski Archive for Space Telescopes (MAST) | Hubble, JWST, TESS, Kepler and other mission observations | Query by object/coordinates; show observation, instrument, filter, product type and credit. https://mast.stsci.edu/ |
| NASA SkyView | Multi-wavelength cutouts of sky regions | Label wavelength/survey and distinguish processed survey images from natural-colour photographs. https://skyview.gsfc.nasa.gov/ |
| ESA Hubble and Webb releases | Curated, credited telescope images and explanations | Follow each asset's credit and usage notes. https://esahubble.org/ and https://esawebb.org/ |
| NASA Image and Video Library | NASA mission imagery, videos and captions | Verify asset metadata, credit and rights before reuse. https://images.nasa.gov/ |
| NASA Scientific Visualization Studio | Science visualizations, simulations and explainers | Label visualizations as models/illustrations where appropriate. https://svs.gsfc.nasa.gov/ |

## 3D models and visual references

- NASA 3D Resources: https://nasa3d.arc.nasa.gov/ — downloadable models and textures. Check the individual asset's metadata and usage notes.
- NASA Eyes: https://eyes.nasa.gov/ — interaction reference for exploring spacecraft and the Solar System; do not copy its branding or interface.
- NASA Solar System Exploration: https://solarsystem.nasa.gov/ — reference material for planetary bodies and missions.
- OpenSpace: https://www.openspaceproject.com/ — open-source astronomy visualization platform and a useful reference for multi-scale navigation. Review its data and asset licensing before reuse.
- Aladin Lite: https://aladin.cds.unistra.fr/AladinLite/ — browser-based sky atlas and survey imagery reference.

## Proposed OrbitAtlas data model

Each displayed object should have:
- Stable internal ID and source-native identifiers.
- Display name, aliases and object class.
- Coordinates with reference frame, epoch and units.
- Distance with method, uncertainty and provenance when available.
- Physical properties with units, uncertainty and source citation.
- Image/3D asset metadata: creator, source URL, credit, license/usage note and representation type.
- Observation date and catalogue/release version.
- A representation label: measured, derived, simulated, or illustrative.

## Scientific and engineering safeguards

1. Never invent a precise 3D location from a 2D sky coordinate alone. Distance and uncertainty are required.
2. Never treat artistic renders, NASA visualizations and telescope observations as interchangeable.
3. Preserve units, coordinate frames, epochs, uncertainty and source references.
4. Do not imply a complete catalogue when the UI shows a curated subset.
5. Use server-side caching and bounded queries; do not query large catalogues on every camera frame.
6. Keep API keys server-side and respect provider rate limits and terms.
7. Use compressed navigation scales across astronomical distances and label them clearly.
8. Verify each asset's individual license/credit; public availability does not automatically mean unrestricted reuse.

## Implementation sequence

1. Complete and validate the interactive Solar System.
2. Add a Milky Way overview based on Gaia data, with uncertainty-aware nearby-star positions.
3. Add a curated Local Group catalogue from NED/SIMBAD.
4. Add deep-space image panels using MAST, SkyView and NASA image metadata.
5. Add exoplanet systems from the NASA Exoplanet Archive.
6. Connect JPL Horizons for date-aware Solar System positions.
7. Expand to larger structures only when distance and coordinate provenance can be displayed responsibly.
