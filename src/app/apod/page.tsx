"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarDays, Image as ImageIcon, LoaderCircle, Orbit, RefreshCw } from "lucide-react";

type Apod = {
  date: string;
  title: string;
  explanation: string;
  url: string;
  hdurl?: string;
  media_type: "image" | "video";
  copyright?: string;
};

const today = () => new Date().toISOString().slice(0, 10);

export default function AstronomyPicturePage() {
  const [date, setDate] = useState(today);
  const [item, setItem] = useState<Apod | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (selectedDate?: string) => {
    setLoading(true);
    setError("");
    try {
      const query = selectedDate ? `?date=${encodeURIComponent(selectedDate)}` : "";
      const response = await fetch(`/api/apod${query}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "NASA's picture service is temporarily unavailable.");
      setItem(data as Apod);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setItem(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const changeDate = (value: string) => {
    if (!value) return;
    setDate(value);
    void load(value);
  };

  return <main id="main-content" className="universe-page apod-page">
    <header className="universe-header">
      <Link className="brand" href="/"><span className="brand-icon"><Orbit/></span><span>ORBIT<span>ATLAS</span><small>EXPLORE THE UNIVERSE</small></span></Link>
      <nav className="universe-nav" aria-label="Main navigation"><Link href="/solar-system">Solar System</Link><Link href="/deep-space">Deep Space</Link><Link href="/missions">Missions</Link><Link href="/sky-satellites">Sky & Satellites</Link><Link href="/astronomy-events">Events</Link><Link href="/learn">Learn</Link></nav>
      <Link className="back-home" href="/"><ArrowLeft size={15}/> Home</Link>
    </header>
    <section className="apod-hero">
      <div className="apod-heading">
        <div className="universe-kicker"><span/> NASA · DAILY COSMIC DISCOVERY</div>
        <h1>A universe of<br/><em>daily discoveries.</em></h1>
        <p>Explore NASA's Astronomy Picture of the Day, with a new window into the cosmos and the science behind it.</p>
        <div className="apod-date-control"><label htmlFor="apod-date"><CalendarDays size={16}/> Choose a date</label><input id="apod-date" type="date" min="1995-06-16" max={today()} value={date} onChange={e=>changeDate(e.target.value)}/><button type="button" onClick={()=>{setDate(today());void load();}}><RefreshCw size={15}/> Today</button></div>
      </div>
      <div className="apod-content" aria-live="polite">
        {loading && <div className="apod-state"><LoaderCircle className="apod-spinner" size={28}/><p>Retrieving today's cosmic discovery…</p></div>}
        {!loading && error && <div className="apod-state apod-error"><ImageIcon size={30}/><h2>Picture temporarily unavailable</h2><p>{error}</p><button type="button" onClick={()=>void load(date)}>Try again <RefreshCw size={14}/></button></div>}
        {!loading && item && <>
          <div className="apod-media">
            {item.media_type === "image" ? <a href={item.hdurl || item.url} target="_blank" rel="noreferrer"><img src={item.url} alt={item.title} /></a> : <iframe src={item.url} title={item.title} allow="fullscreen" loading="lazy"/>}
          </div>
          <article className="apod-story">
            <div className="apod-meta"><span>ASTRONOMY PICTURE OF THE DAY</span><time dateTime={item.date}>{new Date(item.date + "T12:00:00").toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric",timeZone:"UTC"})}</time></div>
            <h2>{item.title}</h2>
            {item.copyright && <p className="apod-credit">Image credit: {item.copyright}</p>}
            <p>{item.explanation}</p>
            <a className="apod-source" href={`https://apod.nasa.gov/apod/ap${item.date.slice(2).replaceAll("-","")}.html`} target="_blank" rel="noreferrer">View original NASA entry <ArrowUpRight size={15}/></a>
          </article>
        </>}
      </div>
    </section>
    <section className="apod-note"><div><span>ABOUT THIS FEATURE</span><p>Images, videos, descriptions and credits are provided by NASA's Astronomy Picture of the Day service. Media and publication dates are selected by NASA; some entries may be videos or external media.</p></div><a href="https://apod.nasa.gov/apod/astropix.html" target="_blank" rel="noreferrer">NASA APOD archive <ArrowUpRight size={15}/></a></section>
  </main>;
}
