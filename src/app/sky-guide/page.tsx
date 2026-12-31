"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Cloud, CloudRain, Compass, Eye, LocateFixed, LoaderCircle, Moon, Orbit, Wind } from "lucide-react";
import * as Astronomy from "astronomy-engine";

type Conditions = {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    precipitation: number;
    cloud_cover: number;
    visibility: number;
    wind_speed_10m: number;
  };
  hourly: {
    time: string[];
    cloud_cover: number[];
    precipitation_probability: number[];
    visibility: number[];
  };
  fetched_at: string;
  twilight: null | {
    sunrise: string; sunset: string;
    civil_dawn: string; civil_dusk: string;
    nautical_dawn: string; nautical_dusk: string;
    astronomical_dawn: string; astronomical_dusk: string;
  };
};


type MoonReport = { phase: number; illumination: number; name: string; trend: string; waxing: boolean; nextNew: Date; nextFull: Date };
function moonReport(date: Date): MoonReport {
  const longitude = Astronomy.MoonPhase(date);
  const phase = longitude / 360;
  const illumination = Astronomy.Illumination(Astronomy.Body.Moon, date).phase_fraction;
  const names = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
  const name = names[Math.floor((phase * 8 + 0.5) % 8)];
  const nextNew = Astronomy.SearchMoonPhase(0, date, 35)?.date ?? new Date(date.getTime() + 30 * 86400000);
  const nextFull = Astronomy.SearchMoonPhase(180, date, 20)?.date ?? new Date(date.getTime() + 15 * 86400000);
  const waxing = longitude < 180;
  return { phase, illumination, name, trend: waxing ? "Waxing — the illuminated portion is growing" : "Waning — the illuminated portion is shrinking", waxing, nextNew, nextFull };
}

const km = (metres: number) => (metres / 1000).toFixed(1);
const localHour = (value: string) => value.slice(11, 16);
const localSolarTime = (value: string, timezone: string) => new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZone: timezone }).format(new Date(value));

function cloudVerdict(cover: number) {
  if (cover <= 20) return { title: "Mostly clear", detail: "Cloud cover is currently low. A promising starting point for observing." };
  if (cover <= 50) return { title: "Some cloud", detail: "Cloud patches may interrupt views. Keep an eye on the hourly outlook." };
  if (cover <= 80) return { title: "Mostly cloudy", detail: "Clouds may obscure many targets, though occasional gaps are possible." };
  return { title: "Overcast", detail: "The sky is heavily clouded. Deep-sky observing is likely to be difficult." };
}

export default function SkyGuidePage() {
  const [conditions, setConditions] = useState<Conditions | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [place, setPlace] = useState("");
  const [moon, setMoon] = useState<MoonReport | null>(null);
  const [moonTimes, setMoonTimes] = useState<{ rise: Date | null; set: Date | null } | null>(null);
  const [forecastDay, setForecastDay] = useState(0);
  const [targetType, setTargetType] = useState<"deep-sky" | "bright">("deep-sky");
  useEffect(() => { setMoon(moonReport(new Date())); }, []);

  const locate = () => {
    if (!navigator.geolocation) {
      setError("Location access is not supported by this browser. Enable location services or try another browser.");
      return;
    }
    setLoading(true);
    setError("");
    navigator.geolocation.getCurrentPosition(async position => {
      try {
        const { latitude, longitude } = position.coords;
        const response = await fetch(`/api/sky-conditions?lat=${latitude}&lon=${longitude}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load local conditions.");
        setConditions(data as Conditions);
        setPlace(`${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`);
        const observer = new Astronomy.Observer(latitude, longitude, 0);
        const now = new Date();
        setMoonTimes({
          rise: Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, +1, now, 1)?.date ?? null,
          set: Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, -1, now, 1)?.date ?? null
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load local conditions.");
      } finally {
        setLoading(false);
      }
    }, geoError => {
      setLoading(false);
      setError(geoError.code === 1 ? "Location permission was denied. Allow location access in your browser to use this guide." : "Your location could not be determined. Check device location settings and try again.");
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
  };

  const verdict = conditions ? cloudVerdict(conditions.current.cloud_cover) : null;
  const currentHour = conditions ? conditions.hourly.time.findIndex(t => t >= conditions.current.time) : -1;
  const moonPenalty = targetType === "deep-sky" && moon ? moon.illumination * 18 : 0;
  const observingScore = conditions && moon ? Math.max(0, Math.min(100, Math.round(100 - conditions.current.cloud_cover * 0.65 - Math.min(conditions.current.precipitation * 12, 20) - (conditions.current.visibility < 10000 ? 12 : 0) - moonPenalty))) : null;
  const observingAdvice = observingScore === null ? null : observingScore >= 75 ? "Promising conditions" : observingScore >= 50 ? "Mixed conditions" : "Challenging conditions";
  const forecastDate = conditions && currentHour >= 0 ? (() => { const date = new Date(`${conditions.hourly.time[currentHour].slice(0, 10)}T12:00:00Z`); date.setUTCDate(date.getUTCDate() + forecastDay); return date.toISOString().slice(0, 10); })() : "";
  const hourly = conditions && currentHour >= 0
    ? conditions.hourly.time.map((time, i) => ({
      time,
      cloud: conditions.hourly.cloud_cover[i],
      rain: conditions.hourly.precipitation_probability[i],
      visibility: conditions.hourly.visibility[i],
      score: moon ? Math.max(0, Math.min(100, Math.round(100 - conditions.hourly.cloud_cover[i] * 0.65 - conditions.hourly.precipitation_probability[i] * 0.12 - (conditions.hourly.visibility[i] < 10000 ? 12 : 0) - (targetType === "deep-sky" ? moon.illumination * 18 : 0)))) : null
    })).filter(hour => hour.time.slice(0, 10) === forecastDate && (forecastDay === 1 || hour.time >= conditions.hourly.time[currentHour])).slice(0, forecastDay === 0 ? 12 : 24)
    : [];

  return <main id="main-content" className="universe-page sky-guide-page">
    <header className="universe-header">
      <Link className="brand" href="/"><span className="brand-icon"><Orbit/></span><span>ORBIT<span>ATLAS</span><small>EXPLORE THE UNIVERSE</small></span></Link>
      <nav className="universe-nav" aria-label="Main navigation"><Link href="/solar-system">Solar System</Link><Link href="/deep-space">Deep Space</Link><Link href="/missions">Missions</Link><Link href="/sky-satellites">Sky & Satellites</Link><Link href="/astronomy-events">Events</Link><Link href="/learn">Learn</Link></nav>
      <Link className="back-home" href="/"><ArrowLeft size={15}/> Home</Link>
    </header>
    <section className="sky-guide-hero">
      <div className="universe-kicker"><span/> YOUR LOCAL NIGHT-SKY COMPANION</div>
      <h1>Look up.<br/><em>Know your sky.</em></h1>
      <p>Check nearby cloud cover and weather conditions before you head out to observe. Your location is only used when you choose to share it.</p>
      <button className="sky-locate-button" type="button" onClick={locate} disabled={loading}>{loading ? <LoaderCircle className="sky-spin" size={17}/> : <LocateFixed size={17}/>} {loading ? "Checking local conditions…" : conditions ? "Refresh my conditions" : "Use my current location"}</button>
      {error && <p className="sky-error" role="alert">{error}</p>}
    </section>
    {conditions && verdict && <>
      <section className="sky-current">
        <div className="sky-summary">
          <div className="sky-summary-top"><span>LOCAL CONDITIONS</span><small>{place} · {conditions.timezone}</small></div>
          <div className="sky-verdict"><Cloud size={30}/><div><h2>{verdict.title}</h2><p>{verdict.detail}</p></div></div>
          <p className="sky-updated">Weather observation time: {conditions.current.time.replace("T"," ")} · Data retrieved {new Date(conditions.fetched_at).toLocaleTimeString()}</p>
        </div>
        <div className="sky-metrics">
          <div><Cloud size={19}/><span>Cloud cover</span><strong>{conditions.current.cloud_cover}%</strong></div>
          <div><Eye size={19}/><span>Visibility</span><strong>{km(conditions.current.visibility)} km</strong></div>
          <div><CloudRain size={19}/><span>Precipitation</span><strong>{conditions.current.precipitation} mm</strong></div>
          <div><Wind size={19}/><span>Wind speed</span><strong>{conditions.current.wind_speed_10m} km/h</strong></div>
          <div><Compass size={19}/><span>Temperature</span><strong>{conditions.current.temperature_2m}°C</strong></div>
          <div><Moon size={19}/><span>Humidity</span><strong>{conditions.current.relative_humidity_2m}%</strong></div>
        </div>
      </section>
      {conditions.twilight && <section className="sky-twilight">
        <div className="sky-section-head"><div><span>THE SUN'S DAILY RHYTHM</span><h2>Find your observing window</h2></div><small>LOCAL SOLAR TIMES</small></div>
        <div className="sky-twilight-grid">
          <article><span>Sunrise</span><strong>{localSolarTime(conditions.twilight.sunrise, conditions.timezone)}</strong><small>Sun appears above horizon</small></article>
          <article><span>Sunset</span><strong>{localSolarTime(conditions.twilight.sunset, conditions.timezone)}</strong><small>Sun drops below horizon</small></article>
          <article><span>Civil twilight ends</span><strong>{localSolarTime(conditions.twilight.civil_dusk, conditions.timezone)}</strong><small>Horizon remains fairly bright</small></article>
          <article><span>Nautical twilight ends</span><strong>{localSolarTime(conditions.twilight.nautical_dusk, conditions.timezone)}</strong><small>Brighter stars become visible</small></article>
          <article><span>Astronomical twilight ends</span><strong>{localSolarTime(conditions.twilight.astronomical_dusk, conditions.timezone)}</strong><small>Dark-sky observing can begin</small></article>
          <article><span>Astronomical dawn</span><strong>{localSolarTime(conditions.twilight.astronomical_dawn, conditions.timezone)}</strong><small>Dark-sky window starts to close</small></article>
        </div>
        <p className="sky-twilight-note">Times are calculated for your coordinates and shown in {conditions.timezone}. Twilight can be absent or behave differently at high latitudes; treat these as planning estimates.</p>
      </section>}
      {observingScore !== null && moon && conditions && <section className="sky-planner">
        <div className="sky-section-head"><div><span>YOUR OBSERVING OUTLOOK</span><h2>A quick planning check</h2></div><small>CONDITIONS INDICATOR</small></div>
        <div className="sky-target-picker" role="group" aria-label="Choose observing target"><button type="button" className={targetType === "deep-sky" ? "active" : ""} aria-pressed={targetType === "deep-sky"} onClick={() => setTargetType("deep-sky")}>Galaxies & nebulae</button><button type="button" className={targetType === "bright" ? "active" : ""} aria-pressed={targetType === "bright"} onClick={() => setTargetType("bright")}>Moon & bright planets</button></div><div className="sky-planner-result"><div className="sky-planner-score"><strong>{observingScore}</strong><span>/ 100</span></div><div><h3>{observingAdvice}</h3><p>{targetType === "deep-sky" ? (observingScore >= 75 ? "Cloud and weather conditions look relatively favourable, and lunar brightness is currently modest. Still check local light pollution and your horizon." : "Cloud, precipitation, visibility and moonlight can all reduce contrast for faint targets. Look for a clearer, darker window away from artificial lights.") : (observingScore >= 75 ? "Weather conditions look relatively favourable for bright targets. Check cloud gaps and whether the object is above your horizon." : "Cloud and precipitation may interrupt the view. Bright targets can tolerate moonlight better than faint deep-sky objects, but still need clear sky.")}</p><small>Target-aware heuristic based on cloud cover, precipitation, visibility and (for deep-sky targets) approximate lunar illumination. It is not a probability, forecast, or guarantee; it does not measure light pollution or atmospheric seeing.</small></div></div>
        <div className="sky-target-guidance"><article><span>DEEP-SKY TIP</span><b>{moon.illumination < 0.25 ? "Lower lunar illumination helps preserve faint-object contrast." : "Try observing when the Moon is below the horizon or near its new phase."}</b></article><article><span>BRIGHT-TARGET TIP</span><b>Moonlight is less limiting, but clouds and poor transparency can still block the view.</b></article></div>
      </section>}
      <section className="sky-hourly">
        <div className="sky-section-head"><div><span>{forecastDay === 0 ? "THE REST OF TODAY" : "THE NEXT LOCAL DAY"}</span><h2>{forecastDay === 0 ? "Watch the cloud cover" : "Tomorrow’s sky outlook"}</h2></div><small>HOURLY FORECAST</small></div>
        <div className="sky-forecast-tabs"><button type="button" className={forecastDay===0?"active":""} onClick={()=>setForecastDay(0)}>Remaining today</button><button type="button" className={forecastDay===1?"active":""} onClick={()=>setForecastDay(1)}>Tomorrow</button></div><div className="sky-hour-grid">{hourly.map(hour=><article key={hour.time}><time>{localHour(hour.time)}</time><Cloud size={21}/><strong>{hour.cloud}%</strong><span>cloud</span><small>{hour.rain}% rain chance</small><small className="sky-hour-score">{hour.score === null ? "—" : `${hour.score}/100`} outlook</small></article>)}</div>{hourly.length===0&&<p className="sky-twilight-note">No hourly data is available for this period from the current forecast response.</p>}
      </section>
    </>}
    {moon && <section className="sky-moon">
      <div className="sky-section-head"><div><span>OUR NATURAL NIGHT-SKY COMPANION</span><h2>Tonight’s Moon</h2></div><small>ILLUMINATION & PHASE</small></div>
      <div className="sky-moon-content">
        <div className="sky-moon-disc" aria-label={`${moon.name}, ${Math.round(moon.illumination * 100)} percent illuminated`}><span style={{ transform: `translateX(${Math.cos(2 * Math.PI * moon.phase) * 16}px) scaleX(${moon.waxing ? 1 : -1})` }}/></div>
        <div className="sky-moon-details"><h3>{moon.name}</h3><strong>{Math.round(moon.illumination * 100)}% illuminated</strong><p>{moon.trend}. Moonlight can brighten the sky and reduce contrast for faint galaxies and nebulae.</p><div className="sky-moon-dates"><span>Next full moon <b>{moon.nextFull.toLocaleDateString(undefined,{month:"short",day:"numeric",timeZone:conditions?.timezone})}</b></span><span>Next new moon <b>{moon.nextNew.toLocaleDateString(undefined,{month:"short",day:"numeric",timeZone:conditions?.timezone})}</b></span></div>
        {moonTimes && <div className="sky-moon-dates"><span>Next moonrise <b>{moonTimes.rise ? localSolarTime(moonTimes.rise.toISOString(), conditions?.timezone || "UTC") : "No rise in next 24 hours"}</b></span><span>Next moonset <b>{moonTimes.set ? localSolarTime(moonTimes.set.toISOString(), conditions?.timezone || "UTC") : "No set in next 24 hours"}</b></span></div>}</div>
      </div>
      <p className="sky-twilight-note">Phase, illuminated fraction and next new/full Moon times are calculated with the Astronomy Engine ephemeris. Moonrise and moonset appear after you share your location and represent the next event within 24 hours; an event may not occur in that window. Calculations include a standard refraction model and are not a guarantee of visibility. <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noreferrer">Astronomy Engine (MIT)</a>.</p>
    </section>}
    {!conditions && !loading && <section className="sky-empty"><Moon size={28}/><h2>Your sky report starts here</h2><p>Share your location to load local weather conditions. You can choose not to share it and still use the observing guides elsewhere in OrbitAtlas.</p></section>}
    <section className="sky-caveat"><div><span>WHAT THIS REPORT CAN — AND CANNOT — TELL YOU</span><p>Cloud cover, visibility and precipitation are weather indicators, not a guarantee that stars or planets will be visible. This report does not measure light pollution, haze, Moon glare, horizon obstructions or atmospheric seeing. Forecasts can change; check the sky directly before travelling.</p></div><a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather data by Open-Meteo <ArrowUpRight size={15}/></a></section>
  </main>;
}
