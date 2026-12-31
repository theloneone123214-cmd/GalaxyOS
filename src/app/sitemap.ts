import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/", "/solar-system", "/deep-space", "/missions", "/sky-satellites",
    "/astronomy-events", "/learn", "/about", "/contact", "/privacy", "/terms",
  ].map((path) => ({
    url: `https://orbitatlas.vercel.app${path}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
