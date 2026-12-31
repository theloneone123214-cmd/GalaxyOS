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
      fetch(url, { next: { revalidate: 900 } }),
      fetch(`https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&formatted=0`, { next: { revalidate: 21600 } }).catch(() => null)
    ]);
    if (!response.ok) {
      return NextResponse.json({ error: "The weather service is temporarily unavailable. Please try again." }, { status: 502 });
    }
    const data = await response.json();
    if (!data?.current || !Array.isArray(data?.hourly?.time)) {
      return NextResponse.json({ error: "The weather service returned incomplete conditions." }, { status: 502 });
    }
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
      timezone: data.timezone,
      twilight,
      current: data.current,
      hourly: {
        time: data.hourly.time,
        cloud_cover: data.hourly.cloud_cover,
        precipitation_probability: data.hourly.precipitation_probability,
        visibility: data.hourly.visibility
      },
      fetched_at: new Date().toISOString()
    }, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800" } });
  } catch {
    return NextResponse.json({ error: "Could not connect to the weather service. Check your connection and try again." }, { status: 502 });
  }
}
