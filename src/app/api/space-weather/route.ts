import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BASE = "https://services.swpc.noaa.gov";
const paths = {
  kp: "/products/noaa-planetary-k-index.json",
  forecast: "/products/noaa-planetary-k-index-forecast.json",
  solarWind: "/products/summary/solar-wind-speed.json",
  scales: "/products/noaa-scales.json"
};

export async function GET() {
  try {
    const responses = await Promise.all(Object.values(paths).map(path =>
      fetch(`${BASE}${path}`, { next: { revalidate: 300 } })
    ));
    if (responses.some(response => !response.ok)) {
      return NextResponse.json({ error: "NOAA space-weather data is temporarily unavailable. Please try again." }, { status: 502 });
    }
    const [kpRaw, forecastRaw, windRaw, scales] = await Promise.all(responses.map(response => response.json()));
    const validKp = (row: unknown) => {
      if (!row || typeof row !== "object") return false;
      const item = row as Record<string, unknown>;
      return typeof item.time_tag === "string" && Number.isFinite(Date.parse(item.time_tag)) &&
        typeof item.Kp === "number" && item.Kp >= 0 && item.Kp <= 9;
    };
    const kp = Array.isArray(kpRaw) ? kpRaw.filter(validKp).slice(-24) : [];
    const forecast = Array.isArray(forecastRaw) ? forecastRaw.filter((row: unknown) => {
      if (!row || typeof row !== "object") return false;
      const item = row as Record<string, unknown>;
      return typeof item.time_tag === "string" && Number.isFinite(Date.parse(item.time_tag)) &&
        typeof item.kp === "number" && item.kp >= 0 && item.kp <= 9;
    }).slice(-32) : [];
    const wind = Array.isArray(windRaw) ? windRaw[0] : null;
    const solarWind = wind && Number.isFinite(Number(wind.proton_speed)) ? {
      speed: Number(wind.proton_speed),
      time: typeof wind.time_tag === "string" ? wind.time_tag : null
    } : null;
    return NextResponse.json({
      kp,
      forecast,
      solarWind,
      scales: scales && typeof scales === "object" ? scales : null,
      fetched_at: new Date().toISOString()
    }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
  } catch {
    return NextResponse.json({ error: "Could not connect to NOAA's space-weather service. Please try again." }, { status: 502 });
  }
}
