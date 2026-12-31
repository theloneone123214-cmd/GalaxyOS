import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "OrbitAtlas — Explore beyond what you know",
    template: "%s | OrbitAtlas",
  },
  description: "Explore planets, stars, galaxies, space missions and the science of our universe through interactive astronomy guides and lessons.",
  applicationName: "OrbitAtlas",
  keywords: ["astronomy", "space", "Solar System", "planets", "galaxies", "space missions", "astronomy learning"],
  authors: [{ name: "OrbitAtlas" }],
  creator: "OrbitAtlas",
  openGraph: {
    type: "website",
    siteName: "OrbitAtlas",
    title: "OrbitAtlas — Explore beyond what you know",
    description: "An interactive guide to the Solar System, deep space, missions and astronomy.",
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
