"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Orbit, Rocket, Telescope, Satellite, Globe2, Search, CalendarDays, Target } from "lucide-react";

const agencies=[
 {id:"all",label:"All agencies"},
 {id:"NASA",label:"NASA"},
 {id:"ESA",label:"ESA"},
 {id:"ISRO",label:"ISRO"}
];
const missions=[
 {agency:"NASA",name:"James Webb Space Telescope",kind:"Space observatory",status:"Operating",year:"2021",goal:"Observe the early universe, study galaxy evolution and investigate the atmospheres of distant exoplanets.",url:"https://science.nasa.gov/mission/webb/",icon:Telescope},
 {agency:"NASA",name:"Perseverance",kind:"Mars rover",status:"Operating",year:"2020",goal:"Explore Jezero Crater, study ancient environments and collect samples for possible future return to Earth.",url:"https://science.nasa.gov/mission/mars-2020-perseverance/",icon:Rocket},
 {agency:"NASA",name:"Europa Clipper",kind:"Planetary mission",status:"En route",year:"2024",goal:"Investigate Jupiter's moon Europa and assess whether its icy world could have conditions suitable for life.",url:"https://science.nasa.gov/mission/europa-clipper/",icon:Satellite},
 {agency:"ESA",name:"Euclid",kind:"Space telescope",status:"Operating",year:"2023",goal:"Map the geometry of the dark universe by observing billions of galaxies across cosmic history.",url:"https://www.esa.int/Science_Exploration/Space_Science/Euclid",icon:Telescope},
 {agency:"ESA",name:"JUICE",kind:"Planetary mission",status:"En route",year:"2023",goal:"Travel to Jupiter to study the gas giant and its icy moons Ganymede, Callisto and Europa.",url:"https://www.esa.int/Science_Exploration/Space_Science/Juice",icon:Satellite},
 {agency:"ISRO",name:"Chandrayaan-3",kind:"Lunar exploration",status:"Completed",year:"2023",goal:"Demonstrate a lunar soft landing and rover operations near the Moon's south polar region.",url:"https://www.isro.gov.in/Chandrayaan3.html",icon:Globe2},
 {agency:"ISRO",name:"Aditya-L1",kind:"Solar observatory",status:"Operating",year:"2023",goal:"Study the Sun's atmosphere, solar wind and space-weather processes from a halo orbit around Sun–Earth L1.",url:"https://www.isro.gov.in/Aditya_L1.html",icon:SunIcon},
 {agency:"ISRO",name:"Mars Orbiter Mission",kind:"Mars orbiter",status:"Completed",year:"2013",goal:"Demonstrate India's interplanetary mission capabilities and study Mars from orbit.",url:"https://www.isro.gov.in/MarsOrbiterMission.html",icon:Orbit}
];
function SunIcon(){return <span className="mission-sun-glyph">☼</span>}
const agencyInfo=[
 {name:"NASA",full:"National Aeronautics and Space Administration",country:"United States",url:"https://www.nasa.gov/",tone:"agency-nasa"},
 {name:"ESA",full:"European Space Agency",country:"Europe",url:"https://www.esa.int/",tone:"agency-esa"},
 {name:"ISRO",full:"Indian Space Research Organisation",country:"India",url:"https://www.isro.gov.in/",tone:"agency-isro"}
];
export default function MissionsPage(){
 const [agency,setAgency]=useState("all");
 const [query,setQuery]=useState("");
 const [status,setStatus]=useState("All");
 const filtered=missions.filter(m=>(agency==="all"||m.agency===agency)&&(status==="All"||m.status===status)&&(m.name+" "+m.kind+" "+m.goal).toLowerCase().includes(query.toLowerCase()));
 return <main id="main-content" id="main-content" className="missions-page">
  <header className="universe-header"><Link className="brand" href="/"><span className="brand-icon"><Orbit/></span><span>ORBIT<span>ATLAS</span><small>EXPLORE THE UNIVERSE</small></span></Link><nav className="universe-nav" aria-label="Main navigation"><Link href="/solar-system">Solar System</Link><Link href="/deep-space">Deep Space</Link><Link href="/missions">Missions</Link><Link href="/sky-satellites">Sky & Satellites</Link><Link href="/astronomy-events">Events</Link><Link href="/learn">Learn</Link><Link href="/about">About</Link></nav><Link className="back-home" href="/"><ArrowLeft size={15}/> Home</Link></header>
  <section className="missions-hero"><div className="missions-hero-art"/><div className="missions-hero-inner"><div className="universe-kicker"><span/> HUMANITY'S REACH / FIELD GUIDE 003</div><h1>We explore<br/><em>the unknown.</em></h1><p>Meet the spacecraft, observatories and ambitious missions helping us understand our planet, our solar system and the wider universe.</p><div className="missions-hero-meta"><span>ROBOTIC EXPLORERS</span><span>SPACE TELESCOPES</span><span>PLANETARY SCIENCE</span></div></div><span className="missions-hero-note">MISSION VISUAL / CONCEPTUAL</span></section>
  <section className="agency-section"><div className="agency-heading"><div><label>THE PEOPLE BEHIND THE DISCOVERIES</label><h2>Explore the agencies</h2></div><span>THREE SPACE AGENCIES</span></div><div className="agency-grid">{agencyInfo.map(a=><a className={"agency-card "+a.tone} href={a.url} target="_blank" rel="noreferrer" key={a.name}><div><small>{a.country}</small><h3>{a.name}</h3><p>{a.full}</p></div><ArrowUpRight size={18}/></a>)}</div></section>
  <section className="mission-catalog"><div className="catalog-heading"><div><label>MISSION DIRECTORY</label><h2>Find an explorer</h2><p>Browse a selection of notable missions and their scientific goals.</p></div><span>{filtered.length.toString().padStart(2,"0")} MISSIONS SHOWN</span></div><div className="mission-filters"><div className="mission-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search missions, destinations or goals..."/></div><div className="agency-filter">{agencies.map(a=><button key={a.id} className={agency===a.id?"active":""} onClick={()=>setAgency(a.id)}>{a.label}</button>)}</div><label className="status-filter">STATUS <select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>Operating</option><option>En route</option><option>Completed</option></select></label></div>
   <div className="mission-cards">{filtered.map(m=>{const Icon=m.icon;return <article className="mission-card" key={m.name}><div className="mission-card-top"><span className={"mission-agency-pill "+m.agency.toLowerCase()}>{m.agency}</span><span className={"mission-status "+m.status.toLowerCase().replace(" ","-")}>{m.status}</span></div><div className="mission-card-icon"><Icon size={23}/></div><label>{m.kind.toUpperCase()} / {m.year}</label><h3>{m.name}</h3><p>{m.goal}</p><a href={m.url} target="_blank" rel="noreferrer">Official mission information <ArrowUpRight size={14}/></a></article>})}</div>
   {filtered.length===0&&<div className="mission-empty">No missions match those filters. Try another search or agency.</div>}
  </section>
  <section className="mission-principles"><div><label>SCIENCE FIRST</label><h2>Explore with<br/><em>context and curiosity.</em></h2></div><div className="principle-grid"><article><Target size={19}/><h3>Mission goals</h3><p>Every mission is designed to answer specific scientific or exploration questions.</p></article><article><CalendarDays size={19}/><h3>Dates matter</h3><p>Mission status and timelines can change. Check the linked agency source for current updates.</p></article><article><Telescope size={19}/><h3>Go to the source</h3><p>Mission links lead to the responsible space agency for authoritative information.</p></article></div></section>
  <footer className="universe-footer"><span>ORBITATLAS / MISSIONS FIELD GUIDE</span><Link href="/">RETURN TO ORBITATLAS <ArrowUpRight size={13}/></Link></footer>
 </main>
}
