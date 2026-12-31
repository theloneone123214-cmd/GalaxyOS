import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const NASA_APOD_URL = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
const FIRST_APOD = "1995-06-16";

function extractMediaUrl(html: string, tag: "img" | "iframe" | "video") {
  const match = html.match(new RegExp(`<${tag}\\b[^>]*?src=["']([^"']+)["']`, "i"));
  return match?.[1] || "";
}

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const today = new Date().toISOString().slice(0, 10);
  if (date && (!/^\\d{4}-\\d{2}-\\d{2}$/.test(date) || date < FIRST_APOD || date > today)) {
    return NextResponse.json({ error: "Choose a date from June 16, 1995 through today." }, { status: 400 });
  }

  const selectedDate = date || today;
  const dateCode = selectedDate.slice(2).replaceAll("-", "");
  try {
    const response = await fetch(`${NASA_APOD_URL}/${dateCode}`, { next: { revalidate: 3600 } });
    if (response.status === 404) {
      return NextResponse.json({ error: "NASA has no published picture for that date. Try another day." }, { status: 404 });
    }
    if (!response.ok) {
      return NextResponse.json({ error: "NASA's picture service could not complete the request. Please try again shortly." }, { status: 502 });
    }

    const data = await response.json();
    if (!data || typeof data !== "object") {
      return NextResponse.json({ error: "NASA returned an invalid picture record." }, { status: 502 });
    }
    const html = typeof data.basic_html === "string" ? data.basic_html : "";
    const mediaType = data.media_type === "image" ? "image" : "video";
    const mediaUrl = mediaType === "image"
      ? data.hdurl || extractMediaUrl(html, "img")
      : extractMediaUrl(html, "iframe") || extractMediaUrl(html, "video");

    if (!data || !data.title || !data.explanation || !data.date || !mediaUrl) {
      return NextResponse.json({ error: "NASA returned an incomplete picture record for this date." }, { status: 502 });
    }

    return NextResponse.json({
      date: data.date,
      title: data.title,
      explanation: data.explanation,
      url: mediaUrl,
      hdurl: data.hdurl || undefined,
      media_type: mediaType,
      copyright: data.copyright || undefined,
      source_url: data.permalink || data.url || "https://apod.nasa.gov/apod/astropix.html"
    }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch {
    return NextResponse.json({ error: "Could not reach NASA's picture service. Check your connection and try again." }, { status: 502 });
  }
}
