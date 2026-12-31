"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, CircleHelp, Compass, Pause, Play, RotateCcw, Search, SlidersHorizontal, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { BODIES } from "@/components/UniverseCanvas";

const UniverseCanvas = dynamic(() => import("@/components/UniverseCanvas"), {
  ssr: false,
  loading: () => <div className="universe-loading"><div className="loading-orbit"/><span>Preparing your universe…</span></div>
});

export default function ExperiencePage() {
 const [selectedId,setSelectedId]=useState("sun");
 const [speed,setSpeed]=useState(1);
 const [paused,setPaused]=useState(false);
 const [panelOpen,setPanelOpen]=useState(true);
 const [search,setSearch]=useState("");
 const [searchOpen,setSearchOpen]=useState(false);
 const [helpOpen,setHelpOpen]=useState(false);
 const selected=useMemo(()=>BODIES.find(body=>body.id===selectedId)??BODIES[0],[selectedId]);
 const matches=BODIES.filter(body=>body.name.toLowerCase().includes(search.toLowerCase()));
 const goBack=()=>{if(selectedId!=="sun")setSelectedId("sun");else window.location.href="/";};
 return <main className="immersive-shell">
  <div className="universe-viewport"><UniverseCanvas selectedId={selectedId} onSelect={id=>{setSelectedId(id);setPanelOpen(true);}} speed={paused?0:speed}/></div>
  <header className="immersive-topbar">
   <Link href="/" className="immersive-brand"><span className="brand-orbit">◉</span><span>ORBITATLAS<small>THE LIVING UNIVERSE</small></span></Link>
   <div className="immersive-location"><span className="live-dot"/> SOL SYSTEM <b>/</b> {selected.name.toUpperCase()}</div>
   <div className="immersive-tools">
    <button aria-label="Search celestial objects" onClick={()=>setSearchOpen(!searchOpen)}><Search size={18}/></button>
    <button aria-label="How to explore" onClick={()=>setHelpOpen(!helpOpen)}><CircleHelp size={18}/></button>
   </div>
  </header>
  <div className="immersive-hint"><Compass size={15}/> DRAG TO LOOK AROUND <span>·</span> PINCH TO ZOOM <span>·</span> TAP A WORLD</div>
  <div className="immersive-bottom-controls">
   <button onClick={goBack} aria-label="Return to previous cosmic view"><ChevronLeft size={18}/><span>{selectedId==="sun"?"Exit":"Back"}</span></button>
   <div className="time-controls"><button onClick={()=>setPaused(!paused)} aria-label={paused?"Resume orbital motion":"Pause orbital motion"}>{paused?<Play size={17}/>:<Pause size={17}/>}</button><span>TIME FLOW</span><select value={speed} onChange={event=>setSpeed(Number(event.target.value))} aria-label="Orbital animation speed"><option value={.25}>0.25×</option><option value={.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option></select></div>
   <button onClick={()=>{setSelectedId("sun");setPaused(false);setSpeed(1);}} aria-label="Reset view"><RotateCcw size={17}/></button>
  </div>
  {panelOpen && <aside className="cosmic-info-panel">
   <div className="panel-head"><div><span>CELESTIAL OBJECT / PROFILE</span><small>{selected.kind}</small></div><button onClick={()=>setPanelOpen(false)} aria-label="Close information panel"><X size={18}/></button></div>
   <div className="panel-title-row"><div className="object-swatch" style={{background:selected.color,boxShadow:`0 0 28px ${selected.color}77`}}/><div><h1>{selected.name}</h1><span>{selected.id==="sun"?"OUR STAR":selected.kind.toUpperCase()}</span></div></div>
   <p className="object-description">{selected.description}</p>
   <div className="object-facts">{selected.facts.map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
   {selected.moons?.length ? <div className="moon-section"><div className="moon-section-head"><span>KNOWN MOONS IN THIS VIEW</span><small>{selected.moons.length} shown</small></div><div className="moon-list">{selected.moons.map(moon=><div key={moon.name}><i style={{background:moon.color}}/><span>{moon.name}</span></div>)}</div><p>Moon paths and sizes are illustrative, not to scale. The full moon catalogue is larger for some worlds.</p></div>:null}
   <div className="panel-footer"><Sparkles size={14}/> SELECT ANOTHER OBJECT TO CONTINUE YOUR JOURNEY</div>
  </aside>}
  {!panelOpen && <button className="reopen-panel" onClick={()=>setPanelOpen(true)}> <SlidersHorizontal size={16}/> Object info</button>}
  {searchOpen && <div className="cosmic-search"><div><Search size={17}/><input autoFocus value={search} onChange={event=>setSearch(event.target.value)} placeholder="Find a planet or star…"/><button onClick={()=>{setSearchOpen(false);setSearch("");}}><X size={17}/></button></div>{matches.map(body=><button key={body.id} onClick={()=>{setSelectedId(body.id);setPanelOpen(true);setSearchOpen(false);setSearch("");}}><span>{body.name}</span><small>{body.kind}</small></button>)}</div>}
  {helpOpen && <div className="cosmic-help"><button onClick={()=>setHelpOpen(false)}><X size={17}/></button><strong>Explore at your own pace</strong><p>Drag the scene to look around. Pinch with two fingers or use the controls to zoom. Tap a planet or the Sun to travel closer and open its field notes. Select Back to return to the Sun.</p></div>}
  <div className="immersive-disclaimer">ILLUSTRATIVE 3D MODEL · ORBITS, SIZES AND DISTANCES ARE COMPRESSED FOR EXPLORATION</div>
 </main>;
}
