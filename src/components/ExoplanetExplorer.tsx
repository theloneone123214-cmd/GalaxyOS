"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, LoaderCircle, Orbit, Search } from "lucide-react";

type Planet = {
  pl_name: string;
  hostname?: string;
  discoverymethod?: string;
  disc_year?: number;
  pl_orbper?: number;
  pl_rade?: number;
  pl_bmasse?: number;
  pl_orbsmax?: number;
  sy_dist?: number;
};

const TAP_URL = "https://exoplanetarchive.ipac.caltech.edu/TAP/sync";
const QUERY = "select top 40 pl_name,hostname,discoverymethod,disc_year,pl_orbper,pl_rade,pl_bmasse,pl_orbsmax,sy_dist from pscomppars where default_flag=1 order by disc_year desc";

function format(value: number | undefined, digits = 2) {
  return typeof value === "number" && Number.isFinite(value) ? value.toLocaleString(undefined, { maximumFractionDigits: digits }) : "Not reported";
}

export default function ExoplanetExplorer() {
  const [planets, setPlanets] = useState<Planet[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Planet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const url = new URL(TAP_URL);
        url.searchParams.set("query", QUERY);
        url.searchParams.set("format", "json");
        const response = await fetch(url.toString(), { headers: { Accept: "application/json" }, signal: controller.signal });
        if (!response.ok) throw new Error("NASA's Exoplanet Archive is temporarily unavailable.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("The archive returned an unexpected data format.");
        setPlanets(data as Planet[]);
        if (!data.length) setError("No confirmed-planet records were returned.");
      } catch (cause) {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Unable to load exoplanet records.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return planets;
    return planets.filter(planet => [planet.pl_name, planet.hostname, planet.discoverymethod].some(value => value?.toLowerCase().includes(term)));
  }, [planets, query]);

  return (
    <section className="exo-explorer" aria-labelledby="exo-title">
      <div className="exo-heading"><div><label>LIVE CATALOGUE / NASA EXOPLANET ARCHIVE</label><h2 id="exo-title">Worlds around other stars</h2><p>Explore a small, current sample of confirmed exoplanets and the stars they orbit.</p></div><span><Orbit size={22}/></span></div>
      <div className="exo-source-note">Source table: Planetary Systems Composite Parameters (PSCompPars). One default archive solution per planet; composite parameters may come from different publications and are not necessarily a single self-consistent measurement set.</div>
      <div className="exo-search"><Search size={16}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Filter planet, host star or discovery method" aria-label="Filter exoplanets"/></div>
      {loading && <p className="exo-status" role="status"><LoaderCircle className="nasa-spinner" size={15}/> Connecting to NASA's Exoplanet Archive…</p>}
      {error && <p className="exo-status exo-error" role="status">{error}</p>}
      {!loading && !error && <p className="exo-count">{filtered.length} of {planets.length} archive sample records</p>}
      {filtered.length>0 && <div className="exo-grid">{filtered.map(planet=><button type="button" key={planet.pl_name} className={selected?.pl_name===planet.pl_name?"exo-card active":"exo-card"} onClick={()=>setSelected(planet)} aria-pressed={selected?.pl_name===planet.pl_name}>
        <small>{planet.disc_year ?? "YEAR NOT REPORTED"} · {planet.discoverymethod ?? "METHOD NOT REPORTED"}</small><b>{planet.pl_name}</b><span>Host star · {planet.hostname ?? "Not reported"}</span><i>{typeof planet.pl_orbper==="number" ? format(planet.pl_orbper,3)+" day orbital period" : "Orbital period not reported"}</i>
      </button>)}</div>}
      {selected && <article className="exo-profile"><div><label>PLANET RECORD / NASA ARCHIVE</label><h3>{selected.pl_name}</h3><p>Orbits <strong>{selected.hostname ?? "an unlisted host star"}</strong>. Discovery: {selected.discoverymethod ?? "not reported"} ({selected.disc_year ?? "year not reported"}).</p></div><dl>
        <div><dt>Orbital period</dt><dd>{typeof selected.pl_orbper==="number"?format(selected.pl_orbper,4)+" days":"Not reported"}</dd></div>
        <div><dt>Planet radius</dt><dd>{typeof selected.pl_rade==="number"?format(selected.pl_rade,3)+" Earth radii":"Not reported"}</dd></div>
        <div><dt>Planet mass</dt><dd>{typeof selected.pl_bmasse==="number"?format(selected.pl_bmasse,3)+" Earth masses":"Not reported"}</dd></div>
        <div><dt>Orbital semi-major axis</dt><dd>{typeof selected.pl_orbsmax==="number"?format(selected.pl_orbsmax,5)+" AU":"Not reported"}</dd></div>
        <div><dt>System distance</dt><dd>{typeof selected.sy_dist==="number"?format(selected.sy_dist,2)+" parsecs":"Not reported"}</dd></div>
      </dl><a href="https://exoplanetarchive.ipac.caltech.edu/overview/" target="_blank" rel="noreferrer">Inspect NASA archive and references <ArrowUpRight size={14}/></a></article>}
      {!loading && !error && filtered.length===0 && <p className="exo-status">No matches in this 40-planet sample. Try a host-star name or discovery method.</p>}
      <p className="exo-footnote">This is a live catalogue sample, not a complete planet census. Missing values are left blank rather than estimated. These records are not placed in the 3D universe: a planet's host-star position, distance, orbital epoch and coordinate uncertainties must be validated before spatial placement. Orbital periods and sizes are data, not a scale-accurate visual model.</p>
      <a className="exo-api-link" href={TAP_URL+"?query="+encodeURIComponent(QUERY)+"&format=json"} target="_blank" rel="noreferrer">Open the exact TAP query <ArrowUpRight size={13}/></a>
    </section>
  );
}
