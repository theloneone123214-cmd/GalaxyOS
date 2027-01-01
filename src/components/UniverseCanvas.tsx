"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type CosmicBody = {
  id: string; name: string; kind: string; distance: number; radius: number;
  color: string; speed: number; eccentricity?: number; description: string; facts: [string, string][];
  moons?: { name: string; radius: number; distance: number; speed: number; color: string }[];
  ring?: boolean;
};

export const BODIES: CosmicBody[] = [
  { id:"sun", name:"The Sun", kind:"G-type main-sequence star", distance:0, radius:1.18, color:"#ffbd62", speed:0, description:"The star at the centre of our Solar System. Its gravity holds the planets, dwarf planets, asteroids and comets in orbit.", facts:[["Type","G2V star"],["Age","About 4.6 billion years"],["Diameter","About 1.39 million km"],["Core temperature","About 15 million °C"]] },
  { id:"mercury", name:"Mercury", kind:"Terrestrial planet", distance:2.5, radius:.15, color:"#aaa9a5", speed:1.6, eccentricity:0.2056, description:"A small, heavily cratered world racing around the Sun. Mercury has almost no atmosphere to retain heat.", facts:[["Year","88 Earth days"],["Moons","0"],["Mean distance","0.39 AU"],["World","Rocky planet"]] },
  { id:"venus", name:"Venus", kind:"Terrestrial planet", distance:3.55, radius:.24, color:"#d9a66f", speed:1.18, eccentricity:0.0068, description:"A volcanic world wrapped in a dense carbon-dioxide atmosphere. Its powerful greenhouse effect makes it the hottest planet.", facts:[["Year","225 Earth days"],["Moons","0"],["Mean distance","0.72 AU"],["World","Rocky planet"]] },
  { id:"earth", name:"Earth", kind:"Terrestrial planet", distance:4.8, radius:.27, color:"#398cda", speed:1, eccentricity:0.0167, description:"Our ocean-covered home, with liquid water on the surface and the only confirmed life known so far.", facts:[["Year","365.25 days"],["Natural moons","1"],["Mean distance","1 AU"],["World","Rocky planet"]], moons:[{name:"The Moon",radius:.075,distance:.52,speed:2.2,color:"#c9cbd0"}] },
  { id:"mars", name:"Mars", kind:"Terrestrial planet", distance:6.1, radius:.2, color:"#c96548", speed:.8, eccentricity:0.0934, description:"A cold desert world with giant volcanoes, ancient river channels and two small moons: Phobos and Deimos.", facts:[["Year","687 Earth days"],["Natural moons","2"],["Mean distance","1.52 AU"],["World","Rocky planet"]], moons:[{name:"Phobos",radius:.045,distance:.34,speed:2.9,color:"#a99a88"},{name:"Deimos",radius:.035,distance:.48,speed:1.9,color:"#b8aa98"}] },
  { id:"jupiter", name:"Jupiter", kind:"Gas giant", distance:8.15, radius:.68, color:"#c99d78", speed:.43, eccentricity:0.0489, description:"The largest planet. Its cloud bands, enormous storms and extensive moon system make it a miniature planetary system of its own.", facts:[["Year","11.86 Earth years"],["Known moons","115 (Apr 2026)"],["Mean distance","5.20 AU"],["World","Gas giant"]], moons:[{name:"Io",radius:.07,distance:1.0,speed:2.4,color:"#d6b66e"},{name:"Europa",radius:.06,distance:1.25,speed:1.8,color:"#c8c4b7"},{name:"Ganymede",radius:.1,distance:1.58,speed:1.25,color:"#9d9281"},{name:"Callisto",radius:.09,distance:1.92,speed:.9,color:"#70685e"}] },
  { id:"saturn", name:"Saturn", kind:"Gas giant", distance:10.5, radius:.57, color:"#d5bd88", speed:.32, eccentricity:0.0565, description:"A gas giant surrounded by a spectacular ring system made mostly of water ice, with a diverse family of moons.", facts:[["Year","29.45 Earth years"],["Known moons","293 (Aug 2026)"],["Mean distance","9.58 AU"],["World","Gas giant"]], ring:true, moons:[{name:"Titan",radius:.09,distance:1.35,speed:1.2,color:"#c18f55"},{name:"Enceladus",radius:.045,distance:1.02,speed:2.1,color:"#d6e2e8"}] },
  { id:"uranus", name:"Uranus", kind:"Ice giant", distance:12.6, radius:.39, color:"#83c9d0", speed:.23, eccentricity:0.0472, description:"A pale cyan ice giant that rotates on its side. Its atmosphere contains water, ammonia and methane in exotic states.", facts:[["Year","84 Earth years"],["Known moons","29 (Aug 2026)"],["Mean distance","19.2 AU"],["World","Ice giant"]] },
  { id:"neptune", name:"Neptune", kind:"Ice giant", distance:14.65, radius:.38, color:"#456fcb", speed:.18, eccentricity:0.0086, description:"A distant blue ice giant with supersonic winds and a dynamic atmosphere, orbiting far beyond Uranus.", facts:[["Year","164.8 Earth years"],["Known moons","16 (Jul 2026)"],["Mean distance","30.1 AU"],["World","Ice giant"]] },
  { id:"pluto", name:"Pluto", kind:"Dwarf planet", distance:16.3, radius:.105, color:"#b8a18b", speed:.14, eccentricity:0.2488, description:"A complex icy world in the Kuiper Belt. Pluto is a dwarf planet with mountains, plains and a thin atmosphere.", facts:[["Year","248 Earth years"],["Known moons","5"],["Mean distance","39.5 AU"],["World","Dwarf planet"]] }
];

function OrbitalBody({body, selected, onSelect, speed}:{body:CosmicBody;selected:boolean;onSelect:(id:string)=>void;speed:number}) {
  const bodyPosition = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Mesh>(null);
  const meanAnomaly = useRef(0);
  const orbitGeometry = useMemo(()=>{
    const e=body.eccentricity??0;
    const b=body.distance*Math.sqrt(1-e*e);
    const points:THREE.Vector3[]=[];
    for(let i=0;i<192;i++){
      const E=(i/192)*Math.PI*2;
      points.push(new THREE.Vector3(body.distance*(Math.cos(E)-e),0,b*Math.sin(E)));
    }
    const geometry=new THREE.BufferGeometry().setFromPoints(points);
    return geometry;
  },[body.distance,body.eccentricity]);
  useFrame((_,delta)=>{
    if(bodyPosition.current&&body.distance){
      meanAnomaly.current=(meanAnomaly.current+delta*body.speed*.11*speed)%(Math.PI*2);
      const e=body.eccentricity??0;
      let E=meanAnomaly.current;
      for(let i=0;i<6;i++) E-=(E-e*Math.sin(E)-meanAnomaly.current)/(1-e*Math.cos(E));
      const b=body.distance*Math.sqrt(1-e*e);
      bodyPosition.current.position.set(body.distance*(Math.cos(E)-e),0,b*Math.sin(E));
    }
    if(spin.current)spin.current.rotation.y+=delta*.16;
  });
  if(body.id==="sun") return <group name="sun"><mesh ref={spin} onClick={e=>{e.stopPropagation();onSelect(body.id);}}><sphereGeometry args={[body.radius,48,48]}/><meshBasicMaterial color={body.color}/></mesh><mesh scale={1.12}><sphereGeometry args={[body.radius,32,32]}/><meshBasicMaterial color="#ff9c3d" transparent opacity={.09} side={THREE.BackSide}/></mesh><pointLight color="#ffd08b" intensity={2.8} distance={42} decay={1.4}/></group>;
  return <group>
    <lineLoop geometry={orbitGeometry}><lineBasicMaterial color="#8fa4c5" transparent opacity={.23}/></lineLoop>
    <group ref={bodyPosition} name={body.id}>
      <mesh ref={spin} onClick={e=>{e.stopPropagation();onSelect(body.id);}}>
        <sphereGeometry args={[body.radius,40,40]}/>
        <meshStandardMaterial color={body.color} roughness={.86} metalness={.02} emissive={selected?body.color:"#000000"} emissiveIntensity={selected ? .12 : 0}/>
      </mesh>
      {body.ring&&<mesh rotation={[Math.PI/2.35,.12,0]}><ringGeometry args={[body.radius*1.28,body.radius*2.05,64]}/><meshStandardMaterial color="#c8b58e" transparent opacity={.72} side={THREE.DoubleSide}/></mesh>}
      {body.moons?.map((moon,index)=><Moon key={moon.name} moon={moon} index={index} speed={speed} onSelect={()=>onSelect(`${body.id}:${moon.name}`)}/>)}
      {selected&&<mesh scale={1.5}><sphereGeometry args={[body.radius,24,24]}/><meshBasicMaterial color="#8ccfff" transparent opacity={.14} side={THREE.BackSide}/></mesh>}
    </group>
  </group>;
}
function Moon({moon,index,speed,onSelect}:{moon:NonNullable<CosmicBody["moons"]>[number];index:number;speed:number;onSelect:()=>void}) {
 const ref=useRef<THREE.Group>(null);
 useFrame((_,delta)=>{if(ref.current)ref.current.rotation.y+=delta*moon.speed*.24*speed;});
 return <group ref={ref} rotation={[.1+index*.12,0,index*.2]}><mesh position={[moon.distance,0,0]} onClick={(event)=>{event.stopPropagation();onSelect();}}><sphereGeometry args={[moon.radius,24,24]}/><meshStandardMaterial color={moon.color} roughness={.8}/></mesh></group>;
}
type ViewLevel = "universe" | "galaxy" | "solar-system";
function SpiralGalaxy({position,scale=1,tilt=0,onSelect}:{position:[number,number,number];scale?:number;tilt?:number;onSelect:()=>void}) {
 const geometry=useMemo(()=>{
  const points:number[]=[]; const colors:number[]=[];
  for(let i=0;i<1800;i++){
   const arm=i%5; const radius=.18+Math.random()*3.4; const angle=radius*1.55+arm*(Math.PI*2/5)+(Math.random()-.5)*.48;
   points.push(Math.cos(angle)*radius, (Math.random()-.5)*.22*Math.max(.15,1-radius/4), Math.sin(angle)*radius);
   const warm=Math.max(0,1-radius/3.6); colors.push(.55+warm*.45,.62+warm*.28,.9-warm*.45);
  }
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(points,3));g.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));return g;
 },[]);
 return <group position={position} rotation={[tilt,0,.18]} scale={scale}>
  <points geometry={geometry}><pointsMaterial size={.035} vertexColors transparent opacity={.9} sizeAttenuation/></points>
  <mesh onClick={(e)=>{e.stopPropagation();onSelect();}}><sphereGeometry args={[.65,24,24]}/><meshBasicMaterial color="#d7e8ff" transparent opacity={.08}/></mesh>
  <mesh onClick={(e)=>{e.stopPropagation();onSelect();}}><sphereGeometry args={[3.65,24,16]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
 </group>;
}
function GalaxyScene({level,galaxyId,onSelect}:{level:ViewLevel;galaxyId:"milky-way"|"andromeda";onSelect:(level:ViewLevel,galaxyId?:"milky-way"|"andromeda")=>void}) {
 return <>
  <Stars radius={90} depth={55} count={5200} factor={3.2} saturation={.2} fade speed={.12}/>
  {level==="universe"?<>
   <SpiralGalaxy position={[-6,0,0]} scale={1.35} tilt={.4} onSelect={()=>onSelect("galaxy","milky-way")}/>
   <SpiralGalaxy position={[6,1,-4]} scale={.9} tilt={1.1} onSelect={()=>onSelect("galaxy","andromeda")}/>
   <mesh position={[-6,0,0]} onClick={()=>onSelect("galaxy","milky-way")}><sphereGeometry args={[3.8,24,24]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
   <mesh position={[6,1,-4]} onClick={()=>onSelect("galaxy","andromeda")}><sphereGeometry args={[3.2,24,24]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
  </>:<>
   <SpiralGalaxy position={[0,0,0]} scale={2.5} tilt={.12} onSelect={()=>{}}/>
   {galaxyId==="milky-way" && <>
    {/* Approximate Solar System location in the Orion Arm, away from the galactic centre. */}
    <group position={[5.5,.18,2.2]}>
     <mesh><sphereGeometry args={[.12,16,16]}/><meshBasicMaterial color="#8bd5ff"/></mesh>
     <mesh><sphereGeometry args={[.7,20,20]}/><meshBasicMaterial color="#69baff" transparent opacity={.045}/></mesh>
     <mesh><sphereGeometry args={[.24,16,16]}/><meshBasicMaterial color="#8bd5ff" transparent opacity={.13}/></mesh>
     <mesh onClick={(e)=>{e.stopPropagation();onSelect("solar-system");}}><sphereGeometry args={[.62,20,20]}/><meshBasicMaterial transparent opacity={0}/></mesh>
    </group>
   </>}
  </>}
 </>;
}

function CameraFocus({selected,selectedId}:{selected:CosmicBody;selectedId:string}) {
 const lastSelection=useRef("");
 const elapsed=useRef(0);
 const fromPosition=useRef(new THREE.Vector3());
 const fromTarget=useRef(new THREE.Vector3());
 const destination=useRef(new THREE.Vector3());
 const target=useRef(new THREE.Vector3());
 const currentTarget=useRef(new THREE.Vector3());
 useFrame(({camera,controls,scene},delta)=>{
  const orbit=controls as any;
  if(!orbit)return;
  const object=scene.getObjectByName(selected.id);
  if(object)object.getWorldPosition(currentTarget.current);
  if(lastSelection.current!==selectedId){
   lastSelection.current=selectedId;
   elapsed.current=0;
   fromPosition.current.copy(camera.position);
   fromTarget.current.copy(orbit.target);
   target.current.copy(currentTarget.current);
   const offset=selected.id==="sun"?new THREE.Vector3(0,0,Math.max(5.2,selected.radius*4.5)):new THREE.Vector3(selected.radius*1.4,selected.radius*2.2,Math.max(1.05,selected.radius*5.5));
   destination.current.copy(target.current).add(offset);
  }
  if(elapsed.current<1.25){
   elapsed.current=Math.min(1.25,elapsed.current+delta);
   const t=elapsed.current/1.25;
   const eased=t*t*(3-2*t);
   const movingTarget=target.current.clone().lerp(currentTarget.current,Math.min(1,t));
   camera.position.lerpVectors(fromPosition.current,destination.current,eased);
   orbit.target.lerpVectors(fromTarget.current,movingTarget,eased);
   orbit.update();
  }
 });
 return null;
}
export default function UniverseCanvas({selectedId,onSelect,speed,viewLevel,galaxyId,onSelectView}:{selectedId:string;onSelect:(id:string)=>void;speed:number;viewLevel:ViewLevel;galaxyId:"milky-way"|"andromeda";onSelectView:(level:ViewLevel,galaxyId?:"milky-way"|"andromeda")=>void}) {
 const parentId=selectedId.includes(":")?selectedId.split(":")[0]:selectedId;
 const selected=BODIES.find(body=>body.id===parentId)??BODIES[0];
 return <Canvas key={viewLevel} camera={{position:viewLevel==="universe"?[0,8,23]:viewLevel==="galaxy"?[0,9,17]:[0,8,23],fov:48,near:.1,far:220}} dpr={[1,1.35]} gl={{antialias:true,alpha:false,powerPreference:"high-performance"}}>
  <color attach="background" args={["#02050d"]}/>
  <fog attach="fog" args={["#02050d",viewLevel==="solar-system"?38:45,120]}/>
  <ambientLight intensity={.22}/>
  <Stars radius={95} depth={65} count={4200} factor={3.1} saturation={.18} fade speed={.18}/>
  {viewLevel==="solar-system" ? <>
   {BODIES.map(body=><OrbitalBody key={body.id} body={body} selected={body.id===parentId} onSelect={onSelect} speed={speed}/> )}
   <CameraFocus selected={selected} selectedId={selectedId}/>
  </> : <GalaxyScene level={viewLevel} galaxyId={galaxyId} onSelect={onSelectView}/>}

  <OrbitControls makeDefault enablePan={true} screenSpacePanning={true} enableRotate={true} enableZoom={true} enableDamping dampingFactor={.08} panSpeed={.85} rotateSpeed={.62} zoomSpeed={.85} minDistance={.45} maxDistance={65}/>
 </Canvas>;
}
