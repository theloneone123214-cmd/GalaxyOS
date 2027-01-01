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
 const [viewLevel,setViewLevel]=useState<"universe"|"galaxy"|"solar-system">("universe");
 const [galaxyId,setGalaxyId]=useState<"milky-way"|"andromeda">("milky-way");
 const [selectedId,setSelectedId]=useState("sun");
 const [speed,setSpeed]=useState(1);
 const [paused,setPaused]=useState(false);
 const [panelOpen,setPanelOpen]=useState(true);
 const [search,setSearch]=useState("");
 const [searchOpen,setSearchOpen]=useState(false);
 const [helpOpen,setHelpOpen]=useState(false);
 const parentId=selectedId.includes(":")?selectedId.split(":")[0]:selectedId;
 const selected=useMemo(()=>BODIES.find(body=>body.id===parentId)??BODIES[0],[parentId]);
 const selectedMoon=selected.moons?.find(moon=>selectedId.endsWith(`:${moon.name}`));
 const matches=BODIES.filter(body=>body.name.toLowerCase().includes(search.toLowerCase()));
 const goBack=()=>{if(selectedId.includes(":"))setSelectedId(parentId);else if(viewLevel==="solar-system"){setViewLevel("galaxy");setSelectedId("sun");}else if(viewLevel==="galaxy")setViewLevel("universe");else window.location.href="/";};
 return <main className="immersive-shell">
  <div className="universe-viewport"><UniverseCanvas selectedId={selectedId} onSelect={id=>{setSelectedId(id);setPanelOpen(true);}} speed={paused?0:speed} viewLevel={viewLevel} galaxyId={galaxyId} onSelectView={(level,id)=>{setViewLevel(level);if(id)setGalaxyId(id);setPanelOpen(true);setSelectedId("sun");}}/></div>
  <header className="immersive-topbar">
   <Link href="/" className="immersive-brand"><span className="brand-orbit">◉</span><span>ORBITATLAS<small>THE LIVING UNIVERSE</small></span></Link>
   <div className="immersive-location"><span className="live-dot"/> {viewLevel==="universe"?"OBSERVABLE UNIVERSE":viewLevel==="galaxy"?(galaxyId==="milky-way"?"MILKY WAY":"ANDROMEDA GALAXY"):`SOLAR SYSTEM / ${selected.name.toUpperCase()}${selectedMoon?` / ${selectedMoon.name.toUpperCase()}`:""}`}</div>
   <div className="immersive-tools">
    <button aria-label="Search celestial objects" onClick={()=>setSearchOpen(!searchOpen)}><Search size={18}/></button>
    <button aria-label="How to explore" onClick={()=>setHelpOpen(!helpOpen)}><CircleHelp size={18}/></button>
   </div>
  </header>
  <div className="immersive-hint"><Compass size={15}/> DRAG TO ROTATE <span>·</span> TWO-FINGER DRAG TO PAN <span>·</span> PINCH TO ZOOM <span>·</span> {viewLevel==="solar-system"?"TAP A WORLD":viewLevel==="galaxy"?"SELECT THE SOLAR SYSTEM MARKER":"SELECT A GALAXY"}</div>
  <div className="immersive-bottom-controls">
   <button onClick={goBack} aria-label="Return to previous cosmic view"><ChevronLeft size={18}/><span>{viewLevel==="universe"?"Exit":"Back"}</span></button>
   <div className="time-controls"><button onClick={()=>setPaused(!paused)} aria-label={paused?"Resume orbital motion":"Pause orbital motion"}>{paused?<Play size={17}/>:<Pause size={17}/>}</button><span>TIME FLOW</span><select value={speed} onChange={event=>setSpeed(Number(event.target.value))} aria-label="Orbital animation speed"><option value={.25}>0.25×</option><option value={.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option></select></div>
   <button onClick={()=>{setViewLevel("universe");setGalaxyId("milky-way");setSelectedId("sun");setPaused(false);setSpeed(1);}} aria-label="Reset view"><RotateCcw size={17}/></button>
  </div>
  {panelOpen && <aside className="cosmic-info-panel">
   <div className="panel-head"><div><span>CELESTIAL OBJECT / PROFILE</span><small>{selected.kind}</small></div><button onClick={()=>setPanelOpen(false)} aria-label="Close information panel"><X size={18}/></button></div>
   <div className="panel-title-row"><div className="object-swatch" style={{background:selected.color,boxShadow:`0 0 28px ${selected.color}77`}}/><div><h1>{viewLevel==="universe"?"Explore nearby galaxies":viewLevel==="galaxy"?(galaxyId==="milky-way"?"The Milky Way":"Andromeda Galaxy"):selectedMoon?.name??selected.name}</h1><span>{viewLevel==="universe"?"GALAXY OVERVIEW":viewLevel==="galaxy"?(galaxyId==="milky-way"?"BARRED SPIRAL GALAXY":"SPIRAL GALAXY"):selectedMoon?"NATURAL SATELLITE":selected.id==="sun"?"OUR STAR":selected.kind.toUpperCase()}</span></div></div>
   <p className="object-description">{viewLevel==="universe"?"A navigable overview of our galactic neighbourhood. Select a galaxy to travel into its star field. The distances and galaxy shapes are illustrative.":viewLevel==="galaxy"?(galaxyId==="milky-way"?"Our home galaxy contains hundreds of billions of stars. The highlighted marker represents the approximate location of our Solar System in the Orion Arm; select it to explore our planetary neighbourhood.":"Andromeda is a neighbouring spiral galaxy. Its displayed structure is illustrative; the Solar System marker is not shown because our planetary system belongs to the Milky Way."):selectedMoon?`${selectedMoon.name} is a natural satellite of ${selected.name}. Explore its orbit around its parent world; its displayed path and size are illustrative.`:selected.description}</p>
   <div className="object-facts">{(viewLevel==="universe"?[["Featured galaxies","Milky Way · Andromeda"],["View type","Illustrative overview"],["Next step","Select a galaxy"]]:viewLevel==="galaxy"?(galaxyId==="milky-way"?[["Galaxy type","Barred spiral"],["Our location","Orion Arm (approx.)"],["Next step","Select Solar System"]]:[["Galaxy type","Spiral galaxy"],["Also known as","Messier 31 (M31)"],["Next step","Return to galaxy overview"]]):selectedMoon?[["Parent world",selected.name],["Object type","Natural satellite"],["Model radius",`${selectedMoon.radius} scene units`],["Orbit","Illustrative path"]]:selected.facts).map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
   {selected.moons?.length ? <div className="moon-section"><div className="moon-section-head"><span>KNOWN MOONS IN THIS VIEW</span><small>{selected.moons.length} shown</small></div><div className="moon-list">{selected.moons.map(moon=><div key={moon.name}><i style={{background:moon.color}}/><span>{moon.name}</span></div>)}</div><p>Moon paths and sizes are illustrative, not to scale. The full moon catalogue is larger for some worlds.</p></div>:null}
   <div className="panel-footer"><Sparkles size={14}/> SELECT ANOTHER OBJECT TO CONTINUE YOUR JOURNEY</div>
  </aside>}
  {!panelOpen && <button className="reopen-panel" onClick={()=>setPanelOpen(true)}> <SlidersHorizontal size={16}/> Object info</button>}
  {searchOpen && <div className="cosmic-search"><div><Search size={17}/><input autoFocus value={search} onChange={event=>setSearch(event.target.value)} placeholder="Find a galaxy, planet or moon…"/><button onClick={()=>{setSearchOpen(false);setSearch("");}}><X size={17}/></button></div>{(["Milky Way","Andromeda"].filter(name=>name.toLowerCase().includes(search.toLowerCase())).map(name=><button key={name} onClick={()=>{setGalaxyId(name==="Milky Way"?"milky-way":"andromeda");setViewLevel("galaxy");setPanelOpen(true);setSearchOpen(false);setSearch("");}}><span>{name}</span><small>Galaxy</small></button>))}{matches.map(body=><button key={body.id} onClick={()=>{setViewLevel("solar-system");setSelectedId(body.id);setPanelOpen(true);setSearchOpen(false);setSearch("");}}><span>{body.name}</span><small>{body.kind}</small></button>)}{BODIES.flatMap(body=>(body.moons??[]).filter(moon=>moon.name.toLowerCase().includes(search.toLowerCase())).map(moon=><button key={`${body.id}:${moon.name}`} onClick={()=>{setSelectedId(`${body.id}:${moon.name}`);setPanelOpen(true);setSearchOpen(false);setSearch("");}}><span>{moon.name}</span><small>Moon of {body.name}</small></button>))}</div>}
  {helpOpen && <div className="cosmic-help"><button onClick={()=>setHelpOpen(false)}><X size={17}/></button><strong>Explore at your own pace</strong><p>Drag with one finger or the left mouse button to rotate. Drag with two fingers on touch screens, or right-click and drag with a mouse, to pan left, right, up and down. Pinch or use the wheel to zoom. Select a galaxy, then the Milky Way marker, to move between cosmic scales. In the Solar System, tap a planet or moon to focus it and open its field notes.</p></div>}
  <div className="immersive-disclaimer">ILLUSTRATIVE 3D MODEL · GALAXY SHAPES, ORBITS, SIZES AND DISTANCES ARE NOT TO SCALE</div>
 </main>;
}
