"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, LoaderCircle, MapPin, Search } from "lucide-react";

type GaiaStar = {
  source_id: number;
  designation?: string;
  ra: number;
  dec: number;
  parallax: number;
  parallax_error?: number;
  parallax_over_error?: number;
  pmra?: number;
  pmdec?: number;
  phot_g_mean_mag?: number;
  ref_epoch?: number;
};

const TAP_ENDPOINT = "https://gea.esac.esa.int/tap-server/tap/sync";
const ADQL = "SELECT TOP 60 source_id, designation, ra, dec, parallax, parallax_error, parallax_over_error, pmra, pmdec, phot_g_mean_mag, ref_epoch FROM gaiadr4.gaia_source WHERE parallax >= 50 AND parallax_over_error >= 10 AND unreliable_astrometry = 'false' AND phot_g_mean_mag IS NOT NULL ORDER BY parallax DESC";

function n(value: number | undefined, digits = 3) {
  return typeof value === "number" && Number.isFinite(value) ? value.toLocaleString(undefined,{maximumFractionDigits:digits}) : "Not reported";
}

export default function GaiaNeighbourhood() {
  const [stars,setStars]=useState<GaiaStar[]>([]);
  const [filter,setFilter]=useState("");
  const [selected,setSelected]=useState<GaiaStar|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  useEffect(()=>{
    const controller=new AbortController();
    async function load(){
      try{
        const url=new URL(TAP_ENDPOINT);
        url.searchParams.set("REQUEST","doQuery");
        url.searchParams.set("LANG","ADQL");
        url.searchParams.set("FORMAT","json");
        url.searchParams.set("QUERY",ADQL);
        const response=await fetch(url.toString(),{headers:{Accept:"application/json"},signal:controller.signal});
        if(!response.ok) throw new Error("The Gaia archive is temporarily unavailable.");
        const data=await response.json();
        if(!Array.isArray(data)) throw new Error("Gaia returned an unexpected response format.");
        setStars(data as GaiaStar[]);
        if(!data.length) setError("No Gaia sources matched the current quality and distance filters.");
      }catch(cause){
        if(cause instanceof Error&&cause.name==="AbortError")return;
        setError(cause instanceof Error?cause.message:"Unable to load Gaia records.");
      }finally{if(!controller.signal.aborted)setLoading(false);}
    }
    void load();
    return ()=>controller.abort();
  },[]);

  const visible=useMemo(()=>{
    const q=filter.trim().toLowerCase();
    if(!q)return stars;
    return stars.filter(star=>String(star.source_id).includes(q)||star.designation?.toLowerCase().includes(q));
  },[stars,filter]);

  return <section className="gaia-explorer" aria-labelledby="gaia-title">
    <div className="gaia-heading"><div><label>LIVE STELLAR DATA / ESA GAIA DR4</label><h2 id="gaia-title">Our nearby stellar neighbourhood</h2><p>Measured stellar positions and parallaxes from Gaia's consolidated source catalogue.</p></div><span><MapPin size={22}/></span></div>
    <div className="gaia-note">Sample query: sources with parallax ≥ 50 milliarcseconds (nominally within 20 parsecs), parallax signal-to-noise ≥ 10, and Gaia's unreliable-astrometry flag set to false. This is a filtered sample, not a complete census of nearby stars.</div>
    <div className="gaia-search"><Search size={16}/><input value={filter} onChange={event=>setFilter(event.target.value)} placeholder="Filter by Gaia source ID or designation" aria-label="Filter Gaia stars"/></div>
    {loading&&<p className="gaia-status" role="status"><LoaderCircle className="nasa-spinner" size={15}/> Querying ESA Gaia DR4…</p>}
    {error&&<p className="gaia-status gaia-error" role="status">{error}</p>}
    {!loading&&!error&&<p className="gaia-count">{visible.length} of {stars.length} Gaia sources in this sample</p>}
    {visible.length>0&&<div className="gaia-grid">{visible.map(star=><button type="button" key={star.source_id} className={selected?.source_id===star.source_id?"gaia-card active":"gaia-card"} onClick={()=>setSelected(star)} aria-pressed={selected?.source_id===star.source_id}>
      <small>GAIA DR4 · {star.ref_epoch??"EPOCH NOT REPORTED"}</small><b>{star.designation??"Gaia source "+star.source_id}</b><span>{n(1000/star.parallax,2)} parsecs · {n(3.26156*1000/star.parallax,2)} light-years</span><i>G magnitude {n(star.phot_g_mean_mag,2)}</i>
    </button>)}</div>}
    {selected&&<article className="gaia-profile"><div><label>ASTROMETRY / ESA GAIA DR4</label><h3>{selected.designation??"Gaia source "+selected.source_id}</h3><p>Catalogue source ID: {selected.source_id}</p></div><dl>
      <div><dt>Right ascension</dt><dd>{n(selected.ra,6)}°</dd></div><div><dt>Declination</dt><dd>{n(selected.dec,6)}°</dd></div>
      <div><dt>Parallax</dt><dd>{n(selected.parallax,4)} ± {n(selected.parallax_error,4)} mas</dd></div><div><dt>Derived distance</dt><dd>{n(1000/selected.parallax,3)} pc</dd></div>
      <div><dt>Proper motion RA*</dt><dd>{n(selected.pmra,3)} mas/year</dd></div><div><dt>Proper motion Dec</dt><dd>{n(selected.pmdec,3)} mas/year</dd></div>
      <div><dt>G-band magnitude</dt><dd>{n(selected.phot_g_mean_mag,3)}</dd></div><div><dt>Reference epoch</dt><dd>{n(selected.ref_epoch,2)}</dd></div>
    </dl><a href="https://gea.esac.esa.int/archive/" target="_blank" rel="noreferrer">Inspect ESA Gaia archive <ArrowUpRight size={14}/></a></article>}
    {!loading&&!error&&visible.length===0&&<p className="gaia-status">No sources match this filter.</p>}
    <p className="gaia-footnote">Distance is the simple inverse-parallax estimate (1,000/parallax in milliarcseconds), shown only for this high signal-to-noise sample; it is not a full probabilistic distance inference. Coordinates are ICRS at each source's listed reference epoch. Proper motion changes apparent sky position over time. This table does not yet propagate stars to a shared epoch or correct for radial velocity, covariance or the Gaia parallax zero point, so it is not yet used as a 3D scene layer.</p>
    <a className="gaia-source-link" href={"https://gea.esac.esa.int/tap-server/tap/sync?REQUEST=doQuery&LANG=ADQL&FORMAT=json&QUERY="+encodeURIComponent(ADQL)} target="_blank" rel="noreferrer">Open exact Gaia DR4 query <ArrowUpRight size={13}/></a>
  </section>;
}
