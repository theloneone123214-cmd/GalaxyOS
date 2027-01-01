"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronDown, Orbit, Sparkles } from "lucide-react";

export default function HomePage() {
 return <main className="cosmic-entry">
  <div className="entry-stars" aria-hidden="true"/>
  <header className="entry-header"><Link href="/" className="entry-logo"><Orbit size={24}/><span>ORBITATLAS<small>EXPLORE BEYOND</small></span></Link><span className="entry-edition">AN INTERACTIVE UNIVERSE / 001</span></header>
  <section className="entry-hero">
   <div className="entry-copy"><div className="entry-kicker"><i/> A NEW WAY TO EXPLORE SPACE</div><h1>The universe<br/><em>is yours to explore.</em></h1><p>Leave the ordinary view behind. Travel through our Solar System, discover distant worlds and move through a living 3D universe.</p><Link className="enter-universe" href="/experience"><span><Orbit size={19}/></span> ENTER THE UNIVERSE <ArrowUpRight size={17}/></Link><div className="entry-note"><Sparkles size={14}/> BEST EXPERIENCED ON A TOUCHSCREEN OR WITH A MOUSE</div></div>
   <div className="entry-planet-scene" aria-label="Illustration of a planet and its moon"><div className="entry-nebula"/><div className="entry-orbit entry-orbit-one"/><div className="entry-orbit entry-orbit-two"/><div className="entry-planet"><div className="planet-light"/><div className="planet-shadow"/></div><div className="entry-moon"/></div>
  </section>
  <footer className="entry-footer"><span>ONE UNIVERSE. INFINITE JOURNEYS.</span><Link href="/experience">BEGIN EXPLORATION <ChevronDown size={14}/></Link><span>ORBITATLAS · 3D COSMIC EXPLORER</span></footer>
 </main>;
}
