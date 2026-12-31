import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const NASA_APOD_URL = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
const FIRST_APOD = "1995-06-16";

function extractMediaUrl(html: string, tag: "img" | "iframe" | "video") {
  const tagStart = html.toLowerCase().indexOf("<" + tag);
  if (tagStart < 0) return "";
  const tagEnd = html.indexOf(">", tagStart);
  if (tagEnd < 0) return "";
  const element = html.slice(tagStart, tagEnd + 1);
  for (const quote of ['"', "'"]) {
    const marker = "src=" + quote;
    const start = element.indexOf(marker);
    if (start >= 0) {
      const valueStart = start + marker.length;
      const valueEnd = element.indexOf(quote, valueStart);
      if (valueEnd > valueStart) return element.slice(valueStart, valueEnd);
    }
  }
  return "";
}

function plainText(value: unknown) {
  if (typeof value !== "string") return "";
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^Explanation:\s*/i, "");
}

function validDate(value: string) {
  if (value.length !== 10 || value[4] !== "-" || value[7] !== "-") return false;
  const parsed = new Date(value + "T00:00:00Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const today = new Date().toISOString().slice(0, 10);
  if (date && (!validDate(date) || date < FIRST_APOD || date > today)) {
    return NextResponse.json({ error: "Choose a valid date from June 16, 1995 through today." }, { status: 400 });
  }

  const selectedDate = date || today;
  const dateCode = selectedDate.slice(2).replaceAll("-", "");
  try {
    const response = await fetch(NASA_APOD_URL + "/" + dateCode, { next: { revalidate: 3600 } });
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
    const isImage = data.media_type === "image";
    const mediaUrl = isImage
      ? data.hdurl || extractMediaUrl(html, "img")
      : extractMediaUrl(html, "iframe") || extractMediaUrl(html, "video");

    const title = plainText(data.title);
    const explanation = plainText(data.explanation);
    if (!title || !explanation || !data.date || !mediaUrl) {
      return NextResponse.json({ error: "NASA returned an incomplete picture record for this date." }, { status: 502 });
    }

    return NextResponse.json({
      date: data.date,
      title,
      explanation,
      url: mediaUrl,
      hdurl: data.hdurl || undefined,
      media_type: isImage ? "image" : "video",
      copyright: plainText(data.copyright) || undefined,
      source_url: data.permalink || data.url || "https://apod.nasa.gov/apod/astropix.html"
    }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch {
    return NextResponse.json({ error: "Could not reach NASA's picture service. Check your connection and try again." }, { status: 502 });
  }
}
