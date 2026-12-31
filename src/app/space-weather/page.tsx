"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, ArrowUpRight, Globe2, Orbit, RefreshCw, Satellite, ShieldAlert, Sun, Waves } from "lucide-react";

type KpPoint = { time_tag: string; Kp: number; a_running?: number; station_count?: number };
type ForecastPoint = { time_tag: string; kp: number; observed: "observed" | "estimated" | "predicted"; noaa_scale?: string | null };
type SpaceWeather = {
  kp: KpPoint[];
  forecast: ForecastPoint[];
  solarWind: { speed: number; time: string | null } | null;
  scales: Record<string, { DateStamp?: string; TimeStamp?: string; G?: { Scale?: string | null; Text?: string | null }; R?: { Scale?: string | null; Text?: string | null }; S?: { Scale?: string | null; Text?: string | null } }> | null;
  warnings?: string[];
  alerts?: { product_id: string; issue_datetime: string; message: string }[];
  fetched_at: string;
};

const formatTime = (value: string) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" }).format(new Date(value));
const stormLevel = (kp: number) => kp >= 9 ? "G5 · Extreme" : kp >= 8 ? "G4 · Severe" : kp >= 7 ? "G3 · Strong" : kp >= 6 ? "G2 · Moderate" : kp >= 5 ? "G1 · Minor" : "Below storm level";
const kpContext = (kp: number) => kp >= 5 ? "Geomagnetic storm threshold reached. Aurora activity may expand, but visibility depends strongly on location, darkness and local conditions." : kp >= 4 ? "Geomagnetic activity is elevated. High-latitude aurora regions may see changing conditions." : "Geomagnetic activity is relatively quiet. This does not rule out aurora, especially at high latitudes.";

export default function SpaceWeatherPage() {
  const [data, setData] = useState<SpaceWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/space-weather");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Space-weather data could not be loaded.");
      setData(result as SpaceWeather);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Space-weather data could not be loaded.");
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const latest = data?.kp[data.kp.length - 1];
  const currentScale = data?.scales?.["0"];
  const forecast = data?.forecast || [];

  return <main id="main-content" className="universe-page space-weather-page">
    <header className="universe-header">
      <Link className="brand" href="/"><span className="brand-icon"><Orbit/></span><span>ORBIT<span>ATLAS</span><small>EXPLORE THE UNIVERSE</small></span></Link>
      <nav className="universe-nav" aria-label="Main navigation"><Link href="/solar-system">Solar System</Link><Link href="/deep-space">Deep Space</Link><Link href="/missions">Missions</Link><Link href="/sky-satellites">Sky & Satellites</Link><Link href="/astronomy-events">Events</Link><Link href="/learn">Learn</Link></nav>
      <Link className="back-home" href="/"><ArrowLeft size={15}/> Home</Link>
    </header>
    <section className="space-weather-hero">
      <div className="universe-kicker"><span/> THE SUN–EARTH CONNECTION</div>
      <h1>Weather in<br/><em>space.</em></h1>
      <p>Follow geomagnetic activity, solar-wind speed and NOAA’s short-range planetary K-index outlook. Space weather can affect satellites, radio systems and aurora activity on Earth.</p>
      <div className="space-weather-actions"><button type="button" onClick={() => void load()} disabled={loading}><RefreshCw size={16} className={loading ? "space-spin" : ""}/>{loading ? "Updating…" : "Refresh data"}</button><span>NOAA SWPC · Public data · No API key</span></div>
      {error && <p className="space-weather-error" role="alert">{error} <button type="button" onClick={() => void load()}>Try again</button></p>}
    </section>
    {loading && !data && <div className="space-weather-loading" role="status">Connecting to NOAA space-weather data…</div>}
    {data && <>
      {data.warnings && data.warnings.length > 0 && <div className="space-weather-warning" role="status"><ShieldAlert size={16}/><div><strong>Partial data availability</strong><p>{data.warnings.join(" ")}</p>Available NOAA feeds are still shown below.</div></div>}
      <section className="space-weather-overview">
        <article className="space-kp-card">
          <div className="space-card-eyebrow"><Activity size={16}/> PLANETARY K-INDEX <span>Latest reported</span></div>
          {latest ? <><div className="space-kp-value">{latest.Kp.toFixed(2)}<small>/ 9</small></div><h2>{stormLevel(latest.Kp)}</h2><p>{kpContext(latest.Kp)}</p><small className="space-data-time">Index interval: {formatTime(latest.time_tag)} UTC</small></> : <p>No valid K-index data is currently available.</p>}
        </article>
        <article className="space-wind-card">
          <div className="space-card-eyebrow"><Waves size={16}/> SOLAR-WIND SPEED</div>
          {data.solarWind ? <><div className="space-wind-value">{data.solarWind.speed.toLocaleString()}<small> km/s</small></div><p>Measured near the Earth–Sun L1 region and reported by NOAA’s data service.</p><small className="space-data-time">{data.solarWind.time ? `Measurement: ${formatTime(data.solarWind.time)}` : "Timestamp unavailable"}</small></> : <p>Solar-wind speed is currently unavailable.</p>}
        </article>
        <article className="space-scales-card">
          <div className="space-card-eyebrow"><ShieldAlert size={16}/> NOAA SPACE-WEATHER SCALES</div>
          {currentScale ? <div className="space-scale-list"><div><span>Geomagnetic (G)</span><strong>{currentScale.G?.Scale ?? "—"} <small>{currentScale.G?.Text ?? "No scale"}</small></strong></div><div><span>Radio blackout (R)</span><strong>{currentScale.R?.Scale ?? "—"} <small>{currentScale.R?.Text ?? "No scale"}</small></strong></div><div><span>Solar radiation (S)</span><strong>{currentScale.S?.Scale ?? "—"} <small>{currentScale.S?.Text ?? "No scale"}</small></strong></div></div> : <p>Current scale summary is unavailable.</p>}
          <small className="space-data-time">NOAA scale snapshot · {currentScale?.DateStamp || "Time unavailable"} {currentScale?.TimeStamp || ""} UTC</small>
        </article>
      </section>
      {data.alerts && data.alerts.length > 0 && <section className="space-alerts-section">
        <div className="space-section-heading"><div><span>OFFICIAL SPACE WEATHER BULLETINS</span><h2>Recent NOAA alerts & warnings</h2></div><small>NEWEST FIRST</small></div>
        <div className="space-alert-list">{data.alerts.slice(0, 6).map((alert, index) => <article key={`${alert.product_id}-${alert.issue_datetime}-${index}`}><div><span>{alert.product_id}</span><small>{formatTime(alert.issue_datetime.replace(" ", "T") + "Z")}</small></div><p>{alert.message.split("\\n").filter(Boolean).slice(1, 4).join(" ") || alert.message.split("\\n")[0]}</p><details><summary>Read bulletin</summary><pre>{alert.message}</pre></details></article>)}</div>
        <p className="space-section-intro">These are recent bulletins, not necessarily all currently active. Check each bulletin’s validity period and the official NOAA page before acting on it.</p>
      </section>}
      <section className="space-forecast-section">
        <div className="space-section-heading"><div><span>WHAT COMES NEXT</span><h2>Planetary K-index outlook</h2></div><small>3-HOURLY INTERVALS · UTC</small></div>
        <p className="space-section-intro">NOAA distinguishes observed, estimated and predicted intervals. Labels are preserved below so forecasts are not mistaken for measurements.</p>
        <div className="space-forecast-grid">{forecast.filter(point => point.observed !== "observed").slice(0, 16).map(point => <article key={point.time_tag} className="space-forecast-item"><span>{formatTime(point.time_tag)}</span><strong>{point.kp.toFixed(2)}</strong><small>{point.observed}{point.noaa_scale ? ` · ${point.noaa_scale}` : ""}</small><div className="space-kp-track"><i style={{ width: `${Math.max(0, Math.min(100, point.kp / 9 * 100))}%` }}/></div></article>)}</div>
      </section>
      <section className="space-kp-history">
        <div className="space-section-heading"><div><span>RECENT ACTIVITY</span><h2>Observed geomagnetic conditions</h2></div><small>LAST {data.kp.length} VALID VALUES</small></div>
        <div className="space-history-list">{data.kp.slice(-12).map(point => <div key={point.time_tag}><span>{formatTime(point.time_tag)}</span><strong>{point.Kp.toFixed(2)}</strong><div className="space-kp-track"><i style={{ width: `${Math.max(0, Math.min(100, point.Kp / 9 * 100))}%` }}/></div><small>{point.Kp >= 5 ? "Storm threshold" : "Below storm threshold"}</small></div>)}</div>
      </section>
      <section className="space-learning-grid">
        <article><Sun/><h3>What is space weather?</h3><p>Solar flares, coronal mass ejections and the solar wind can disturb Earth’s magnetosphere and upper atmosphere. Effects vary with event strength and Earth’s magnetic environment.</p></article>
        <article><Globe2/><h3>What does Kp tell us?</h3><p>The planetary Kp index summarizes geomagnetic disturbance on a 0–9 scale over three-hour intervals. Kp 5 and above corresponds to NOAA G-scale geomagnetic storm levels.</p></article>
        <article><Satellite/><h3>Why should we care?</h3><p>Geomagnetic storms can affect spacecraft operations, radio propagation, navigation and power systems. Aurora visibility is only one possible effect—and depends on geographic location.</p></article>
      </section>
      <div className="space-weather-footnote"><p><strong>Interpretation matters.</strong> Kp is a global geomagnetic index, not a local aurora forecast. A high Kp value does not guarantee visible aurora at your location. NOAA’s scales describe potential impacts, not a prediction that every listed impact will occur.</p><p>Data retrieved {new Date(data.fetched_at).toLocaleString()}. Individual measurement timestamps above are the authoritative freshness reference; feeds can update at different intervals and values can be revised by the source. Solar-wind speed is a single latest summary value; it is not a complete solar-wind analysis.</p></div>
    </>}
    <section className="space-weather-links"><a href="https://www.swpc.noaa.gov/" target="_blank" rel="noreferrer">NOAA Space Weather Prediction Center <ArrowUpRight size={14}/></a><a href="https://www.swpc.noaa.gov/products/alerts-watches-and-warnings" target="_blank" rel="noreferrer">NOAA alerts, watches & warnings <ArrowUpRight size={14}/></a><a href="https://www.swpc.noaa.gov/products/planetary-k-index" target="_blank" rel="noreferrer">About the planetary K-index <ArrowUpRight size={14}/></a><a href="https://www.swpc.noaa.gov/noaa-scales-explanation" target="_blank" rel="noreferrer">NOAA space-weather scales <ArrowUpRight size={14}/></a></section>
  </main>;
}
