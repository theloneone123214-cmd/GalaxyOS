import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "OrbitAtlas — Explore beyond what you know", description: "An immersive guide to planets, galaxies, missions and the science of our universe.", applicationName: "OrbitAtlas" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
