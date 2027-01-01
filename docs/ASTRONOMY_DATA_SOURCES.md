# OrbitAtlas astronomy data research

Research checked: 31 December 2026.

This research identifies public archives for extending OrbitAtlas from the Solar System to the observable universe. It separates real measurements, telescope images, simulations and artist impressions.

## Exploreable science domains

- Solar System: planets, dwarf planets, moons, asteroids, comets and spacecraft.
- Stars: single/multiple/variable stars, stellar remnants and stellar associations.
- Star clusters: open and globular clusters.
- Interstellar space: emission/reflection/dark nebulae, star-forming regions and supernova remnants.
- Compact/high-energy objects: white dwarfs, neutron stars, pulsars, magnetars, black holes, X-ray binaries, quasars and active galactic nuclei.
- Exoplanets and host-star systems, with confirmed planets separated from candidates.
- Galaxies: spiral, elliptical, lenticular, irregular, dwarf, interacting and active galaxies.
- Galaxy groups, clusters, superclusters, walls, filaments, cosmic voids and the cosmic web.
- Cosmology: cosmic microwave background, gravitational lensing and dark-matter/large-scale-structure reconstructions.

## NASA sources

### NASA Eyes — https://science.nasa.gov/eyes/
Browser-based 3D applications include Eyes on the Solar System, Eyes on Asteroids and Eyes on Exoplanets. NASA says Eyes on Exoplanets contains more than 5,500 confirmed systems and can run in a browser on mobile devices. Treat this as a reference experience and comparison target; it is a separate app, not a drop-in scene API.

### NASA Exoplanet Archive — https://exoplanetarchive.ipac.caltech.edu/
Provides confirmed planet and planetary-system records, host-star measurements, spectra, light curves, and survey/candidate tables. It has a TAP query interface and tables such as PS and PSCompPars. Use confirmed/candidate status, units, uncertainties and literature references. Composite values can come from different publications, so do not imply every field is a single internally consistent measurement.
TAP guide: https://exoplanetarchive.ipac.caltech.edu/docs/TAP/usingTAP.html

### NASA/IPAC Extragalactic Database (NED) — https://ned.ipac.caltech.edu/
A major source for galaxies and other extragalactic objects: positions, redshifts, distances, cross-identifications, images, spectra and references. Use the current NED API; legacy APIs are deprecated and do not access later ingested material. Follow automated-query limits.
API guide: https://ned.ipac.caltech.edu/Documents/Guides/Interface

### SIMBAD (CDS, Strasbourg) — https://simbad.cds.unistra.fr/simbad/
An actively maintained, literature-based identification service for astronomical objects outside the Solar System. It provides identifiers, positions, magnitudes, proper motions, parallaxes, redshifts/velocities and classifications where available. SIMBAD explicitly says it is a heterogeneous meta-compilation, not a uniform catalogue; use it for name resolution/cross-identification and link to the underlying data papers/catalogues.

### MAST — https://archive.stsci.edu/
The Mikulski Archive for Space Telescopes serves Hubble, Webb and other missions through portals, APIs and Virtual Observatory services. Webb's unprocessed observations are in MAST; raw FITS products generally require specialist processing. For a phone-first app, prefer public science-ready image products, cutouts and thumbnails.
API guide: https://jwst-docs.stsci.edu/accessing-jwst-data/mast-api-access

### NASA Image and Video Library — https://images.nasa.gov/
Searchable image/video content with a REST API rooted at https://images-api.nasa.gov. Useful for image cards, object profile galleries and mission/science-release media. Retain credits and captions; do not mix mission hardware imagery into deep-sky results.

### NASA Scientific Visualization Studio — https://science.nasa.gov/svs/
Offers downloadable scientific stills, visualizations and video. Its FAQ says most content is public domain unless item-specific exceptions are noted; some visualizations include licensed music, so the visual may be reusable without that audio. Particularly useful content includes galaxy fly-throughs and cosmic-web simulations. These are good educational layers, not a replacement for measured interactive catalogues.
FAQ: https://science.nasa.gov/svs/svs-faq/

### HEASARC — https://heasarc.gsfc.nasa.gov/
NASA's archive for extreme-ultraviolet, X-ray and gamma-ray astronomy, including Chandra. Useful for high-energy observations of stars, supernova remnants, galaxy clusters and active galactic nuclei.

### LAMBDA — https://lambda.gsfc.nasa.gov/
NASA's archive for cosmic microwave background data and products from missions/experiments such as WMAP, Planck, ACT and SPT. Useful for a separate cosmology map layer; a CMB map is a whole-sky radiation map, not a set of individually clickable galaxies.

### NASA 3D Resources — https://science.nasa.gov/3d-resources/
Some planetary bodies and spacecraft have real 3D assets. For example, NASA publishes a Moon model derived from Lunar Reconnaissance Orbiter imagery and topography in GLB/USDZ formats. Do not assume every nebula or galaxy has a real measured 3D mesh.
Moon model source: https://science.nasa.gov/svs/moon-3d-models-for-web-ar-and-animation/

## ESA and international data providers

### Gaia Data Release 4 (ESA) — https://gea.esac.esa.int/archive/
Released 2 December 2026. Gaia DR4 contains around 2.8 billion processed sources and expands the available astrometry, photometry, spectra, radial velocities and time-series products. This is the strongest recent foundation for a measured Milky Way star field. Query a bounded, magnitude-limited sample; do not attempt to load the 400-TB-scale release into a browser.
Documentation: https://gea.esac.esa.int/archive/documentation/GDR4/

### Euclid DR1 / IRSA — https://irsa.ipac.caltech.edu/
Euclid DR1 Foundation was released 12 November 2026. The archive exposes images, catalogues and spectra through interactive tools, APIs/Virtual Observatory protocols and cloud storage. IRSA reports about 1.8 PB for DR1, so use targeted catalogue searches and image cutouts rather than bulk downloads.
Access guide: https://irsa.ipac.caltech.edu/euclid-archive-documentation/data-access/

### DESI DR1 — https://data.desi.lbl.gov/public/dr1/
Contains spectra and catalogues for more than 18 million unique targets, including galaxies, quasars and stars, plus large-scale-structure products. Released under CC BY 4.0 with required attribution and acknowledgement.
Data guide: https://data.desi.lbl.gov/doc/releases/dr1/

### NOIRLab Astro Data Lab — https://datalab.noirlab.edu/
The NOIRLab Source Catalog DR2 contains over 3.9 billion unique objects and 68 billion measurements over about 35,000 square degrees. Useful for stellar streams, dwarf galaxies, variable sources, proper motions and deep-sky source samples. Query small subsets.

### Sloan Digital Sky Survey (SDSS) DR18 — https://www.sdss.org/dr18/
Provides public imaging and spectroscopy; SkyServer offers SQL and notebook access. DR18 includes SDSS-V targeting catalogues and Black Hole Mapper spectra. Useful for galaxies, quasars, spectra and redshift distributions.

### ESO Science Archive — https://archive.eso.org/
Provides public observations and processed products including images, spectra, interferometric data and survey products after applicable proprietary periods. Useful for ground-based observations and cross-checking objects.

### Aladin Lite / HiPS (CDS) — https://cds-astro.github.io/aladin-lite/
An embeddable browser sky atlas for hierarchical progressive sky surveys, with overlays/catalogues including SIMBAD and NED. Excellent as a separate evidence-rich sky-survey mode and for checking object positions. Important: a sky atlas is a projection on the celestial sphere, not a physical 3D map.
Overview: https://virtualadin.cds.unistra.fr/

## Recommended product structure and scientific safeguards

1. Use a curated initial catalogue plus bounded live lookups, not a full archive download.
2. Build a navigable hierarchy: Solar System → local stellar neighbourhood → Milky Way → Local Group → galaxy clusters/superclusters → cosmic web/observable universe. Exoplanet systems branch from their host stars.
3. Use measured coordinates where available. Gaia provides stellar astrometry/parallax; NED, DESI and SDSS provide extragalactic positions/redshifts; the Exoplanet Archive provides planet/system properties.
4. Redshift-derived distances depend on cosmological assumptions and can be affected by peculiar velocities. Display measured redshift separately from inferred distance and show uncertainty.
5. Clearly label each visualization as observed image, measured catalogue position, reconstructed/simulated structure or artist's impression. A 2D telescope image is not a 3D scan.
6. Every profile should show source, catalogue/release, retrieval/observation date where available, object identifier, image credit and source link. Keep candidate/confirmed status clear.
7. Mobile-first: load only visible/nearby objects, use compressed models and thumbnails, cap particles and detail, and fetch additional records only after zoom-in. Avoid sending FITS cubes or huge archive files to Android.
8. Respect credits and licences. NASA media is generally available for factual/educational use subject to its media guidelines, but NASA logos/insignia are protected and third-party content may have different terms. SVS content is generally public domain unless noted. DESI DR1 requires CC BY 4.0 attribution. Follow Euclid and other archive citation requirements.

## Suggested integration order

1. NASA Image Library + NASA SVS for rich image/media content and reliable credits.
2. NASA Exoplanet Archive for genuine exoplanet systems.
3. Gaia DR4 for a measured Milky Way star map.
4. NED + DESI DR1 + SDSS for galaxies, quasars, redshifts and large-scale structure.
5. Aladin Lite/HiPS as an optional real-sky survey panel.
6. Euclid, MAST and HEASARC for deep imagery, spectra and multi-wavelength layers.

## Key science references

- NASA universe overview: https://science.nasa.gov/universe/
- NASA galaxies and large-scale structures: https://science.nasa.gov/universe/galaxies/large-scale-structures/
- NASA astrophysics data centres: https://science.nasa.gov/astrophysics/data/
- NASA Eyes applications: https://science.nasa.gov/eyes/
- NASA image/media usage: https://www.nasa.gov/nasa-brand-center/images-and-media/
- ESA Gaia DR4: https://gea.esac.esa.int/archive/documentation/GDR4/
- Euclid IRSA access: https://irsa.ipac.caltech.edu/euclid-archive-documentation/data-access/
- DESI DR1: https://data.desi.lbl.gov/doc/releases/dr1/
- NOIRLab Source Catalog: https://datalab.noirlab.edu/data/nsc
- SDSS DR18: https://www.sdss.org/dr18/
- SIMBAD: https://simbad.cds.unistra.fr/simbad/
- NASA/IPAC NED API: https://ned.ipac.caltech.edu/Documents/Guides/Interface
- Aladin Lite: https://cds-astro.github.io/aladin-lite/


## Implemented NASA image gallery (OrbitAtlas)

The Deep Space page now includes a client-side search against the NASA Image and Video Library endpoint, `https://images-api.nasa.gov/search`, restricted to image media. It requests 12 results per page and uses the archive's result metadata and preview links. The UI supports suggested object searches, paginated loading, expandable metadata, and an in-page image viewer.

Implementation safeguards:
- Each card preserves the archive title, NASA ID, available centre/creator/date/keywords and description.
- The viewer links back to the NASA detail record; the app does not claim the archive result is a confirmed image of the similarly named catalogue object.
- Search results may include mission hardware, visualisations or third-party content. Users must inspect the original archive record and its credit/rights notes.
- Fields such as instrument, observation programme and filter are not assumed to exist in every search record. They must only be displayed when supplied by a specific source record.
- Preview links are convenience renditions, not scientific source data. Do not use them to infer physical 3D structure or measured coordinates.
- Pagination is incremental and intended to avoid loading a large archive response at once. A failed later-page request should leave already loaded results visible.
- The viewer supports Escape-key dismissal and a visible close control.

This is a live public archive integration, but successful TypeScript/build checks do not verify external API availability, image hotlink behaviour, content correctness or Android browser interaction. Those still require runtime/device testing.


## Implemented ESA Gaia DR4 stellar sample (OrbitAtlas)

The Deep Space page now queries the ESA Gaia DR4 TAP service for a bounded sample of up to 60 nearby stellar sources from `gaiadr4.gaia_source`. The ADQL query selects source identifiers/designations, ICRS right ascension and declination, parallax and its uncertainty/significance, proper motion, G-band magnitude and reference epoch. It filters to parallax >= 50 mas, parallax_over_error >= 10, a false unreliable_astrometry flag and non-null G magnitude, then orders by parallax descending.

The interface calculates a simple distance estimate of 1,000/parallax mas in parsecs and displays the value alongside the raw astrometric measurements. This inverse-parallax estimate is suitable only as a transparent approximation for the selected high signal-to-noise subset; it is not a Bayesian distance posterior. It is not used to place stars in the 3D scene. Proper motion, radial velocity, covariance, reference epoch propagation and parallax systematics must be handled before a scientifically defensible shared-epoch spatial layer can be built.

Gaia DR4's main `gaia_source` table is a consolidated high-quality subset. Its parameters may be selected from different processing modules, so it is not necessarily a homogeneous single-pipeline catalogue. Check the DR4 known-issues list and source-level provenance before high-precision scientific use. The query is deliberately capped and loads only a small sample for mobile performance.

Runtime caveat: the code's automated build verifies compilation only. The live ESA TAP endpoint, JSON response format, CORS policy and Android image/browser behaviour still require runtime testing.
