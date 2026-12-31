"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Lightbulb, Moon, ShieldCheck, Sparkles, Telescope } from "lucide-react";

const classes = [
  {n:1,name:"Excellent dark-sky site",sky:"The Milky Way is richly structured; the zodiacal light and very faint diffuse features can be visible.",targets:"Faint galaxies, nebulae and meteor activity have their best chance here."},
  {n:2,name:"Typical truly dark site",sky:"The Milky Way shows strong detail, and many faint stars stand out across the sky.",targets:"A wide range of deep-sky objects can be rewarding under transparent, moonless skies."},
  {n:3,name:"Rural sky",sky:"The Milky Way remains clear and complex, although some light domes may appear near the horizon.",targets:"Bright galaxies, nebulae and star clusters are good targets; use averted vision for faint objects."},
  {n:4,name:"Rural–suburban transition",sky:"The Milky Way is visible, but fine detail is reduced and light domes are noticeable.",targets:"Bright deep-sky objects and open clusters remain practical; seek darker horizons."},
  {n:5,name:"Suburban sky",sky:"The Milky Way may be faint or broken, while clouds can look brighter than the sky.",targets:"The Moon, planets, double stars and brighter clusters are reliable starting points."},
  {n:6,name:"Bright suburban sky",sky:"Skyglow is obvious and the Milky Way is usually difficult to see except perhaps overhead.",targets:"Focus on the Moon, planets, double stars and the brightest star clusters."},
  {n:7,name:"Suburban–urban transition",sky:"The sky background looks washed out and strong artificial light domes dominate the horizon.",targets:"Bright planets, the Moon and selected double stars are more practical than faint nebulae."},
  {n:8,name:"City sky",sky:"The sky has a strong grey or orange glow; many constellation stars are lost.",targets:"Prioritise the Moon, bright planets and a small number of bright stars or clusters."},
  {n:9,name:"Inner-city sky",sky:"The entire sky is strongly illuminated and only the brightest stars and constellations stand out.",targets:"The Moon and bright planets are the most dependable astronomical targets."}
];

export default function LightPollutionPage() {
  const [selected,setSelected] = useState(5);
  const current = classes[selected-1];
  return <main id="main-content" className="universe-page light-pollution-page">
    <header className="universe-header">
      <Link className="brand" href="/"><span className="brand-icon"><Moon/></span><span>ORBIT<span>ATLAS</span><small>EXPLORE THE UNIVERSE</small></span></Link>
      <nav className="universe-nav" aria-label="Main navigation"><Link href="/solar-system">Solar System</Link><Link href="/deep-space">Deep Space</Link><Link href="/missions">Missions</Link><Link href="/sky-satellites">Sky & Satellites</Link><Link href="/astronomy-events">Events</Link><Link href="/learn">Learn</Link></nav>
      <Link className="back-home" href="/"><ArrowLeft size={15}/> Home</Link>
    </header>
    <section className="light-hero">
      <div className="universe-kicker"><span/> PROTECTING THE NIGHT SKY</div>
      <h1>Darkness is a<br/><em>window to the universe.</em></h1>
      <p>Artificial light brightens the night sky and hides faint celestial detail. Learn how sky darkness changes what you can see, and how to make the most of the sky above you.</p>
      <a className="light-primary" href="#bortle">Explore the Bortle scale <ArrowUpRight size={16}/></a>
    </section>
    <section className="light-intro">
      <article><Lightbulb/><h2>What is light pollution?</h2><p>Light pollution is excessive or poorly directed artificial light at night. Light scattered through the atmosphere creates skyglow, reducing the contrast between faint celestial objects and the background sky.</p></article>
      <article><Telescope/><h2>Why astronomers care</h2><p>Galaxies and nebulae are extended, low-contrast objects. Skyglow can wash out their subtle structure even when a telescope gathers more light. Bright planets and the Moon are less affected by skyglow itself.</p></article>
      <article><ShieldCheck/><h2>What this guide does not do</h2><p>OrbitAtlas does not measure your local sky brightness or assign a Bortle class from your location. Use the descriptions below as an observing reference, not a location-specific measurement.</p></article>
    </section>
    <section className="bortle-section" id="bortle">
      <div className="light-section-head"><div><span>A NINE-LEVEL OBSERVING REFERENCE</span><h2>The Bortle dark-sky scale</h2><p>Choose a class to explore how the night sky may appear. Lower numbers describe darker skies; higher numbers describe brighter urban skies.</p></div><small>CLASS 1 — 9</small></div>
      <div className="bortle-layout">
        <div className="bortle-list" role="group" aria-label="Select a Bortle sky class">{classes.map(item=><button type="button" key={item.n} onClick={()=>setSelected(item.n)} className={selected===item.n?"active":""} aria-pressed={selected===item.n}><span>{item.n}</span><b>{item.name}</b><ArrowUpRight size={14}/></button>)}</div>
        <article className="bortle-detail">
          <div className="bortle-number">{current.n}</div>
          <span>SELECTED SKY CLASS</span>
          <h3>{current.name}</h3>
          <p>{current.sky}</p>
          <div className="bortle-target"><Sparkles/><div><small>OBSERVING IDEAS</small><b>{current.targets}</b></div></div>
          <small className="bortle-note">A visual estimate varies with observer experience, season, transparency, altitude, Moon position and adaptation to darkness. The Bortle scale is not a substitute for an instrument measurement.</small>
        </article>
      </div>
    </section>
    <section className="light-practice">
      <div><span>MAKE THE MOST OF YOUR NIGHT</span><h2>Practical ways to protect your night vision</h2></div>
      <ul>
        <li><b>Give your eyes time.</b> Allow around 20–30 minutes for dark adaptation; bright phone screens and white lights can interrupt it.</li>
        <li><b>Use dim red light when practical.</b> Keep it as dim as you can while remaining safe, and avoid shining it toward other observers.</li>
        <li><b>Block nearby glare.</b> Move away from direct lamps and use buildings, trees or a light shield where safe.</li>
        <li><b>Choose the right target.</b> Bright planets and the Moon are more forgiving than faint galaxies and nebulae.</li>
        <li><b>Check the Moon and weather.</b> Moonlight, clouds, haze and humidity can change contrast even at a dark site.</li>
      </ul>
    </section>
    <section className="light-action">
      <div><span>PLAN WITH THE CONDITIONS YOU CAN CHECK</span><h2>Start with your local sky.</h2><p>Check cloud cover, visibility, twilight and approximate lunar illumination. These weather and timing indicators do not measure light pollution.</p></div>
      <Link href="/sky-guide">Open Sky Conditions <ArrowUpRight size={16}/></Link>
    </section>
    <section className="light-sources">
      <span>FURTHER READING & SCIENTIFIC REFERENCES</span>
      <a href="https://skyandtelescope.org/astronomy-resources/light-pollution-and-astronomy-the-bortle-dark-sky-scale/" target="_blank" rel="noreferrer">John E. Bortle — Gauging Light Pollution <ArrowUpRight size={14}/></a>
      <a href="https://darksky.org/resources/guides-and-how-tos/how-to-conduct-a-night-sky-quality-survey/" target="_blank" rel="noreferrer">DarkSky International — Night-sky quality survey <ArrowUpRight size={14}/></a>
      <a href="https://www.nps.gov/subjects/nightskies/NSQmetrics.html" target="_blank" rel="noreferrer">U.S. National Park Service — Night-sky metrics <ArrowUpRight size={14}/></a>
    </section>
  </main>;
}
