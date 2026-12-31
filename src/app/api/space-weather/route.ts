import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BASE = "https://services.swpc.noaa.gov";
const paths = [
  ["kp", "/products/noaa-planetary-k-index.json"],
  ["forecast", "/products/noaa-planetary-k-index-forecast.json"],
  ["solarWind", "/products/summary/solar-wind-speed.json"],
  ["scales", "/products/noaa-scales.json"],
  ["alerts", "/products/alerts.json"]
] as const;

type KpRow = { time_tag: string; Kp: number; a_running?: number; station_count?: number };
type ForecastRow = { time_tag: string; kp: number; observed: "observed" | "estimated" | "predicted"; noaa_scale?: string | null };

export async function GET() {
  const results = await Promise.allSettled(paths.map(async ([, path]) => {
    const response = await fetch(`${BASE}${path}`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`NOAA returned ${response.status}`);
    return response.json();
  }));

  const warnings: string[] = [];
  const values: Record<string, unknown> = {};
  results.forEach((result, index) => {
    const key = paths[index][0];
    if (result.status === "fulfilled") values[key] = result.value;
    else {
      values[key] = null;
      warnings.push(`${key} data is temporarily unavailable.`);
    }
  });

  const validKp = (row: unknown): row is KpRow => {
    if (!row || typeof row !== "object") return false;
    const item = row as Record<string, unknown>;
    return typeof item.time_tag === "string" && Number.isFinite(Date.parse(item.time_tag)) &&
      typeof item.Kp === "number" && item.Kp >= 0 && item.Kp <= 9;
  };
  const validForecast = (row: unknown): row is ForecastRow => {
    if (!row || typeof row !== "object") return false;
    const item = row as Record<string, unknown>;
    return typeof item.time_tag === "string" && Number.isFinite(Date.parse(item.time_tag)) &&
      typeof item.kp === "number" && item.kp >= 0 && item.kp <= 9 &&
      ["observed", "estimated", "predicted"].includes(String(item.observed));
  };

  const kp = Array.isArray(values.kp) ? values.kp.filter(validKp).slice(-24) : [];
  const forecast = Array.isArray(values.forecast) ? values.forecast.filter(validForecast).slice(-32) : [];
  if (!kp.length && !forecast.length) {
    return NextResponse.json({ error: "NOAA's K-index feeds are temporarily unavailable. Please try again.", warnings }, { status: 502 });
  }

  const windRows = Array.isArray(values.solarWind) ? values.solarWind : [];
  const wind = windRows.find((row: unknown) => row && typeof row === "object" && Number.isFinite(Number((row as Record<string, unknown>).proton_speed))) as Record<string, unknown> | undefined;
  const solarWind = wind ? {
    speed: Number(wind.proton_speed),
    time: typeof wind.time_tag === "string" ? wind.time_tag : null
  } : null;
  if (!solarWind && !warnings.includes("solarWind data is temporarily unavailable.")) warnings.push("Solar-wind speed is not currently available.");

  const scales = values.scales && typeof values.scales === "object" ? values.scales : null;
  const alerts = Array.isArray(values.alerts) ? values.alerts.filter((row: unknown) => {
    if (!row || typeof row !== "object") return false;
    const item = row as Record<string, unknown>;
    return typeof item.product_id === "string" && typeof item.issue_datetime === "string" &&
      Number.isFinite(Date.parse(item.issue_datetime.replace(" ", "T") + "Z")) && typeof item.message === "string";
  }).slice(0, 8) : [];
  if (!scales && !warnings.includes("scales data is temporarily unavailable.")) warnings.push("NOAA scale data is not currently available.");

  return NextResponse.json({
    kp,
    forecast,
    solarWind,
    scales,
    warnings,
    fetched_at: new Date().toISOString()
  }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
