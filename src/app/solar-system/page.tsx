"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Orbit, RotateCcw, Pause, Play } from "lucide-react";

const worlds = [
  {name:"Mercury",type:"Terrestrial planet",color:"#aaa9a4",size:9,year:"88 Earth days",day:"58.6 Earth days",distance:"0.39 AU",moons:"0",fact:"The smallest planet is also the fastest around the Sun. Its surface experiences extreme temperature swings."},
  {name:"Venus",type:"Terrestrial planet",color:"#e8b879",size:15,year:"225 Earth days",day:"243 Earth days",distance:"0.72 AU",moons:"0",fact:"A thick carbon-dioxide atmosphere traps heat, making Venus the hottest planet in our solar system."},
  {name:"Earth",type:"Terrestrial planet",color:"#4b9de8",size:17,year:"365.25 days",day:"23 h 56 min",distance:"1.00 AU",moons:"1",fact:"Earth is the only world known to host life, with liquid water stable on its surface."},
  {name:"Mars",type:"Terrestrial planet",color:"#d97855",size:13,year:"687 Earth days",day:"24 h 37 min",distance:"1.52 AU",moons:"2",fact:"Mars preserves evidence of ancient rivers and lakes, making it a key target in the search for past habitability."},
  {name:"Jupiter",type:"Gas giant",color:"#d9ad83",size:34,year:"11.86 Earth years",day:"9 h 56 min",distance:"5.20 AU",moons:"95+",fact:"Jupiter is the largest planet. Its Great Red Spot is a long-lived storm larger than Earth."},
  {name:"Saturn",type:"Gas giant",color:"#d7c18e",size:29,year:"29.45 Earth years",day:"10 h 33 min",distance:"9.58 AU",moons:"140+",fact:"Saturn's spectacular rings are made mostly of countless pieces of water ice, with some rocky material."},
  {name:"Uranus",type:"Ice giant",color:"#8acbd0",size:23,year:"84 Earth years",day:"17 h 14 min",distance:"19.2 AU",moons:"28",fact:"Uranus rotates on its side, likely due to a major event early in its history."},
  {name:"Neptune",type:"Ice giant",color:"#4778d4",size:22,year:"164.8 Earth years",day:"16 h 6 min",distance:"30.1 AU",moons:"16",fact:"Neptune is the most distant recognised planet and has some of the fastest winds measured in the solar system."}
];

export default function SolarSystemPage(){
 const [selected,setSelected]=useState("Earth");
 const [playing,setPlaying]=useState(true);
 const [speed,setSpeed]=useState("1×");
 const planet=worlds.find(w=>w.name===selected)??worlds[2];
 return <main id="main-content" id="main-content" className="universe-page">
  <header className="universe-header"><Link className="brand" href="/"><span className="brand-icon"><Orbit/></span><span>ORBIT<span>ATLAS</span><small>EXPLORE THE UNIVERSE</small></span></Link><nav className="universe-nav" aria-label="Main navigation"><Link href="/solar-system">Solar System</Link><Link href="/deep-space">Deep Space</Link><Link href="/missions">Missions</Link><Link href="/sky-satellites">Sky & Satellites</Link><Link href="/astronomy-events">Events</Link><Link href="/learn">Learn</Link><Link href="/about">About</Link></nav><Link className="back-home" href="/"><ArrowLeft size={15}/> Home</Link></header>
  <section className="universe-intro"><div className="universe-kicker"><span/> INTERACTIVE FIELD GUIDE / 001</div><h1>Our Solar <em>System.</em></h1><p>One star, eight planets, and a neighbourhood full of remarkable worlds. Select a planet to explore its place in our cosmic backyard.</p><div className="universe-meta"><span>8 PLANETS</span><span>1 STAR</span><span>1 PLANETARY SYSTEM</span></div></section>
  <section className="system-stage" aria-label="Conceptual interactive solar system diagram">
   <div className="stage-top"><span>ORBITAL OVERVIEW</span><span>CONCEPTUAL · NOT TO SCALE</span></div>
   <div className={playing?"system-scene":"system-scene paused"}>
    <div className="star-core"><div className="star-glow"/><span>SUN</span></div>
    {worlds.map((w,i)=><button key={w.name} aria-label={"Select "+w.name} aria-pressed={selected===w.name} onClick={()=>setSelected(w.name)} className={"orbit-track track-"+i+(selected===w.name?" active":"")}><span className="orbit-line"/><span className={"orbit-world world-"+i} style={{"--planet-color":w.color,"--planet-size":w.size+"px"} as CSSProperties}/></button>)}
   </div>
   <div className="stage-controls"><div><button onClick={()=>setPlaying(!playing)} aria-label={playing?"Pause orbital motion":"Play orbital motion"}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?"Pause":"Play"}</button><button onClick={()=>{setPlaying(true);setSelected("Earth");setSpeed("1×")}}><RotateCcw size={14}/> Reset</button></div><label>ORBIT SPEED <select value={speed} onChange={e=>setSpeed(e.target.value)}><option>0.5×</option><option>1×</option><option>2×</option></select></label></div>
  </section>
  <section className="world-explorer"><div className="world-list"><div className="world-list-head"><div><label>THE PLANETS</label><h2>Choose a world</h2></div><span>01 — 08</span></div>{worlds.map((w,i)=><button key={w.name} className={selected===w.name?"world-choice selected":"world-choice"} onClick={()=>setSelected(w.name)}><span className="world-dot" style={{background:w.color}}/><small>0{i+1}</small><b>{w.name}</b><span>{w.type}</span><ArrowUpRight size={15}/></button>)}</div>
   <article className="world-detail"><div className="detail-top"><span>PLANET PROFILE / {planet.type.toUpperCase()}</span><span>ORBITATLAS FIELD NOTES</span></div><div className="detail-planet-wrap"><div className="detail-planet" style={{"--planet-color":planet.color,"--planet-size":planet.size*3+"px"} as React.CSSProperties}/><div><h2>{planet.name}</h2><p>{planet.fact}</p></div></div><div className="planet-stats"><div><small>ORBITAL PERIOD</small><b>{planet.year}</b></div><div><small>ROTATION PERIOD</small><b>{planet.day}</b></div><div><small>AVG. DISTANCE</small><b>{planet.distance}</b></div><div><small>KNOWN MOONS</small><b>{planet.moons}</b></div></div><p className="scale-note">Distances and planet sizes in the diagram are illustrative, not to scale. Moon counts can change as new observations are confirmed.</p></article>
  </section>
  <footer className="universe-footer"><span>ORBITATLAS / SOLAR SYSTEM FIELD GUIDE</span><Link href="/">RETURN TO ORBITATLAS <ArrowUpRight size={13}/></Link></footer>
 </main>
}
