import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const NASA_APOD_URL = "https://api.nasa.gov/planetary/apod";
const FIRST_APOD = "1995-06-16";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < FIRST_APOD || date > new Date().toISOString().slice(0, 10))) {
    return NextResponse.json({ error: "Choose a date from June 16, 1995 through today." }, { status: 400 });
  }

  const apiKey = process.env.NASA_API_KEY || "DEMO_KEY";
  const url = new URL(NASA_APOD_URL);
  url.searchParams.set("api_key", apiKey);
  if (date) url.searchParams.set("date", date);

  try {
    const response = await fetch(url, { next: { revalidate: 3600 } });
    if (!response.ok) {
      return NextResponse.json({ error: response.status === 429 ? "NASA's shared demo access is busy. Please try again shortly." : "NASA's picture service could not complete the request." }, { status: response.status === 429 ? 429 : 502 });
    }
    const data = await response.json();
    if (!data || !data.title || !data.explanation || !data.url || !data.date || !["image", "video"].includes(data.media_type)) {
      return NextResponse.json({ error: "NASA returned an unexpected picture record." }, { status: 502 });
    }
    return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch {
    return NextResponse.json({ error: "Could not reach NASA's picture service. Check your connection and try again." }, { status: 502 });
  }
}
