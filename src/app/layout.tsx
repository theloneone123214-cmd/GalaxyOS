import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "OrbitAtlas — Enter the Living Universe",
    template: "%s | OrbitAtlas",
  },
  description: "Step into an immersive 3D universe. Travel through the Solar System, explore planets and moons, and discover the cosmos.",
  applicationName: "OrbitAtlas",
  keywords: ["astronomy", "space", "Solar System", "planets", "galaxies", "space missions", "astronomy learning"],
  authors: [{ name: "OrbitAtlas" }],
  creator: "OrbitAtlas",
  openGraph: {
    type: "website",
    siteName: "OrbitAtlas",
    title: "OrbitAtlas — Enter the Living Universe",
    description: "An immersive 3D journey through the Solar System and beyond.",
  },
  twitter: {
    card: "summary_large_image",
    title: "OrbitAtlas — Explore beyond what you know",
    description: "Explore planets, galaxies, missions and the science of our universe.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to content</a>{children}</body></html>;
}
