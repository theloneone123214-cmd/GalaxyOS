"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, ArrowUpRight, Clock3, Globe2, Orbit, RefreshCw, Satellite, ShieldCheck } from "lucide-react";

type TrackPoint = { latitude: number; longitude: number; altitude_km: number; speed_km_s: number; time: string };
type IssData = {
  name: string;
  norad_id: number;
  international_designator: string;
  element_epoch: string;
  calculated_at: string;
  current: TrackPoint;
  ground_track: TrackPoint[];
};
const formatTime = (value: string) => new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "medium", timeZone: "UTC", timeZoneName: "short" }).format(new Date(value));
const mapX = (longitude: number) => ((longitude + 180) / 360) * 720;
const mapY = (latitude: number) => ((90 - latitude) / 180) * 300;

export default function IssTrackerPage() {
  const [data, setData] = useState<IssData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/iss", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "ISS tracking data could not be loaded.");
      setData(result as IssData);
      setUpdatedAt(new Date().toISOString());
    } catch (err) {
      setError(err instanceof Error ? err.message : "ISS tracking data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 60_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const trackPath = useMemo(() => {
    if (!data) return "";
    return data.ground_track.map((point, index) => `${index ? "L" : "M"} ${mapX(point.longitude).toFixed(1)} ${mapY(point.latitude).toFixed(1)}`).join(" ");
  }, [data]);

  return <main id="main-content" className="universe-page iss-tracker-page">
    <header className="universe-header">
      <Link className="brand" href="/"><span className="brand-icon"><Orbit/></span><span>ORBIT<span>ATLAS</span><small>EXPLORE THE UNIVERSE</small></span></Link>
      <nav className="universe-nav" aria-label="Main navigation"><Link href="/solar-system">Solar System</Link><Link href="/deep-space">Deep Space</Link><Link href="/missions">Missions</Link><Link href="/sky-satellites">Sky & Satellites</Link><Link href="/astronomy-events">Events</Link><Link href="/learn">Learn</Link></nav>
      <Link className="back-home" href="/sky-satellites"><ArrowLeft size={15}/> Field guide</Link>
    </header>

    <section className="iss-tracker-hero">
      <div className="universe-kicker"><span/> LIVE ORBITAL TRACKER / NORAD 25544</div>
      <h1>Above us,<br/><em>right now.</em></h1>
      <p>Follow the International Space Station using current orbital elements and SGP4 propagation. Explore its calculated position and the path it is projected to follow over the next 90 minutes.</p>
      <div className="iss-tracker-actions"><button type="button" onClick={() => void load()} disabled={loading}><RefreshCw size={15} className={loading ? "space-spin" : ""}/>{loading ? "Updating…" : "Refresh position"}</button><span><i/> {loading && !data ? "CONNECTING TO ORBITAL DATA" : "AUTOMATIC UPDATE · 60 SECONDS"}</span></div>
      {error && <p className="iss-tracker-error" role="alert">{error} <button onClick={() => void load()}>Retry</button></p>}
    </section>

    {loading && !data && <div className="space-weather-loading" role="status">Retrieving current ISS orbital elements and calculating its position…</div>}
    {data && <>
      <section className="iss-live-overview">
        <article className="iss-live-primary">
          <div className="space-card-eyebrow"><Satellite size={16}/> INTERNATIONAL SPACE STATION <span><i/> ORBITAL DATA</span></div>
          <div className="iss-live-position"><strong>{data.current.latitude.toFixed(2)}°</strong><span>LATITUDE</span><strong>{data.current.longitude.toFixed(2)}°</strong><span>LONGITUDE</span></div>
          <div className="iss-live-foot"><span><Globe2 size={14}/> {data.current.altitude_km.toLocaleString()} km altitude</span><span><Activity size={14}/> {data.current.speed_km_s.toFixed(2)} km/s</span></div>
        </article>
        <article className="iss-live-meta"><div><Clock3/><span>POSITION CALCULATED</span><b>{formatTime(data.calculated_at)}</b></div><div><Orbit/><span>ORBITAL ELEMENT EPOCH</span><b>{formatTime(data.element_epoch)}</b></div><div><ShieldCheck/><span>PROPAGATION MODEL</span><b>SGP4 / satellite.js</b></div></article>
      </section>

      <section className="iss-ground-section">
        <div className="space-section-heading"><div><span>WHERE IT IS HEADING</span><h2>Next 90 minutes</h2></div><small>CALCULATED GROUND TRACK · NOT A VISIBILITY MAP</small></div>
        <p className="space-section-intro">The line shows the station’s projected sub-satellite path over Earth. It is split at the map boundary to avoid drawing a false line across the map when longitude wraps around.</p>
        <div className="iss-map-shell">
          <svg className="iss-ground-map" viewBox="0 0 720 300" role="img" aria-label="Equirectangular map showing the ISS projected ground track for the next 90 minutes">
            <defs><pattern id="iss-grid" width="60" height="50" patternUnits="userSpaceOnUse"><path d="M 60 0 L 0 0 0 50" fill="none" stroke="#7ca6ca" strokeOpacity=".17" strokeWidth="1"/></pattern></defs>
            <rect width="720" height="300" fill="#0b1a2a"/><rect width="720" height="300" fill="url(#iss-grid)"/>
            <path d="M0 75H720 M0 150H720 M0 225H720 M180 0V300 M360 0V300 M540 0V300" stroke="#8fb7dc" strokeOpacity=".12" strokeDasharray="3 5"/>
            <g fill="#1b3850" stroke="#41647e" strokeWidth="1" opacity=".82">
              <path d="M25 55l25-18 44 5 19 21-13 17-29 4-9 20-20-4-7-21-20-4z M105 112l24 8 18 34-13 45-18 32-16-24 4-37-13-31z M178 45l25-20 48 3 33 22-8 21-36 8-20 20-32-9-19-25z M225 112l33-9 30 24-8 40-19 32-22-20-12-35z M320 48l36-20 48 7 22 26-19 20-34-4-21 20-31-15z M365 125l39-16 39 19 4 37-26 37-31-14-14-32z M450 48l32-21 40 5 22 24-18 22-40-2-24 11z M493 120l27-9 28 20-4 39-20 29-22-21-12-35z M585 60l30-19 46 13 16 26-25 16-34-10-22 9z"/>
            </g>
            {data.ground_track.slice(1).map((point, index) => {
              const previous = data.ground_track[index];
              if (Math.abs(point.longitude - previous.longitude) > 180) return null;
              return <line key={point.time} x1={mapX(previous.longitude)} y1={mapY(previous.latitude)} x2={mapX(point.longitude)} y2={mapY(point.latitude)} stroke="#8fd3ff" strokeWidth="2.5" strokeLinecap="round" opacity=".82"/>;
            })}
            <circle cx={mapX(data.current.longitude)} cy={mapY(data.current.latitude)} r="7" fill="#e8f7ff" stroke="#63c4ff" strokeWidth="3"/>
            <circle cx={mapX(data.current.longitude)} cy={mapY(data.current.latitude)} r="15" fill="none" stroke="#63c4ff" strokeOpacity=".45"/>
            <g fill="#8fa9c1" fontSize="9" fontFamily="monospace"><text x="8" y="15">90°N</text><text x="8" y="155">0°</text><text x="8" y="294">90°S</text><text x="8" y="288">180°W</text><text x="350" y="288">0°</text><text x="680" y="288">180°E</text></g>
          </svg>
          <div className="iss-map-legend"><span><i/> Current sub-satellite point</span><span><b/> Projected path</span><small>Simple equirectangular projection · coordinates in WGS-84-style geodetic form</small></div>
        </div>
      </section>

      <section className="iss-track-data">
        <div className="space-section-heading"><div><span>POSITION SAMPLES</span><h2>Along the orbit</h2></div><small>{data.ground_track.length} CALCULATED POINTS</small></div>
        <div className="iss-sample-grid">{data.ground_track.filter((_, index) => index % 5 === 0).map(point => <article key={point.time}><span>{new Date(point.time).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" })}</span><b>{point.latitude.toFixed(1)}°, {point.longitude.toFixed(1)}°</b><small>{point.altitude_km.toFixed(0)} km altitude</small></article>)}</div>
      </section>
    </>}

    <section className="iss-tracker-caveat">
      <ShieldCheck size={20}/><div><b>What this tracker can — and cannot — tell you</b><p>Positions are calculated from CelesTrak general-perturbations orbital elements using the SGP4 model. Orbital elements are refreshed from CelesTrak no more than once per two hours in accordance with its published guidance; the displayed position is propagated for the current time using the cached elements. Accuracy degrades as orbital elements age, and this is not a precision navigation product.</p><p>The ground track is not an overhead visibility or pass prediction. Seeing the ISS depends on observer location, local time, sunlight, weather and horizon obstructions. Use NASA Spot the Station for location-specific sighting opportunities.</p></div>
    </section>
    <section className="space-weather-links"><a href="https://celestrak.org/NORAD/documentation/gp-data-formats.php" target="_blank" rel="noreferrer">CelesTrak orbital data documentation <ArrowUpRight size={14}/></a><a href="https://spotthestation.nasa.gov/" target="_blank" rel="noreferrer">NASA Spot the Station <ArrowUpRight size={14}/></a><a href="https://github.com/shashwatak/satellite-js" target="_blank" rel="noreferrer">satellite.js SGP4 library <ArrowUpRight size={14}/></a></section>
  </main>;
}
