import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const lat = Number(request.nextUrl.searchParams.get("lat"));
  const lon = Number(request.nextUrl.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return NextResponse.json({ error: "A valid latitude and longitude are required." }, { status: 400 });
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,cloud_cover,visibility,wind_speed_10m");
  url.searchParams.set("hourly", "cloud_cover,precipitation_probability,visibility");
  url.searchParams.set("forecast_days", "2");
  url.searchParams.set("timezone", "auto");

  try {
    const [response, twilightResponse] = await Promise.all([
      fetch(url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(10000) }),
      fetch(`https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&formatted=0`, {
        next: { revalidate: 21600 },
        signal: AbortSignal.timeout(8000)
      }).catch(() => null)
    ]);
    if (!response.ok) {
      return NextResponse.json({ error: "The weather service is temporarily unavailable. Please try again." }, { status: 502 });
    }
    const data: unknown = await response.json();
    const record = data && typeof data === "object" ? data as Record<string, unknown> : null;
    const current = record?.current && typeof record.current === "object" ? record.current as Record<string, unknown> : null;
    const hourlyData = record?.hourly && typeof record.hourly === "object" ? record.hourly as Record<string, unknown> : null;
    const requiredCurrent = ["temperature_2m", "relative_humidity_2m", "apparent_temperature", "precipitation", "cloud_cover", "visibility", "wind_speed_10m"];
    const requiredHourly = ["cloud_cover", "precipitation_probability", "visibility"];
    const validCurrent = !!current && typeof current.time === "string" && requiredCurrent.every(key => typeof current[key] === "number" && Number.isFinite(current[key]));
    const times = hourlyData?.time;
    const validHourly = Array.isArray(times) && times.length > 0 && times.every(value => typeof value === "string" && /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}$/.test(value)) &&
      requiredHourly.every(key => Array.isArray(hourlyData?.[key]) && (hourlyData[key] as unknown[]).length === times.length && (hourlyData[key] as unknown[]).every(value => typeof value === "number" && Number.isFinite(value)));
    if (!validCurrent || !validHourly || typeof record?.timezone !== "string") {
      return NextResponse.json({ error: "The weather service returned incomplete or invalid conditions." }, { status: 502 });
    }
    const validatedHourly = hourlyData as Record<string, unknown>;
    let twilight = null;
    if (twilightResponse?.ok) {
      const solar = await twilightResponse.json();
      if (solar?.status === "OK" && solar?.results) {
        twilight = {
          sunrise: solar.results.sunrise,
          sunset: solar.results.sunset,
          civil_dawn: solar.results.civil_twilight_begin,
          civil_dusk: solar.results.civil_twilight_end,
          nautical_dawn: solar.results.nautical_twilight_begin,
          nautical_dusk: solar.results.nautical_twilight_end,
          astronomical_dawn: solar.results.astronomical_twilight_begin,
          astronomical_dusk: solar.results.astronomical_twilight_end
        };
      }
    }
    return NextResponse.json({
      timezone: record.timezone,
      twilight,
      current,
      hourly: {
        time: times,
        cloud_cover: validatedHourly.cloud_cover,
        precipitation_probability: validatedHourly.precipitation_probability,
        visibility: validatedHourly.visibility
      },
      fetched_at: new Date().toISOString()
    }, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800" } });
  } catch {
    return NextResponse.json({ error: "Could not connect to the weather service. Check your connection and try again." }, { status: 502 });
  }
}
