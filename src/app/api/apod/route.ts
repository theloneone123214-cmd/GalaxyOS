import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const NASA_APOD_URL = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
const FIRST_APOD = "1995-06-16";

function extractMediaUrl(html: string, tag: "img" | "iframe" | "video") {
  const match = html.match(new RegExp("<" + tag + "\\b[^>]*?src=[\"']([^\"']+)[\"']", "i"));
  return match?.[1] || "";
}

function plainText(value: unknown) {
  if (typeof value !== "string") return "";
  return value
    .replace(/<br\\s*\\/?\\s*>/gi, "\n")
    .replace(/<\\/(p|div|h[1-6])\\s*>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, "\"")
    .replace(/&#0*39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\\n{3,}/g, "\n\n")
    .trim()
    .replace(/^(Explanation:\\s*)/i, "");
}

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const today = new Date().toISOString().slice(0, 10);
  if (date) {
    const parsed = new Date(date + "T00:00:00Z");
    const validDate = /^\\d{4}-\\d{2}-\\d{2}$/.test(date)
      && !Number.isNaN(parsed.getTime())
      && parsed.toISOString().slice(0, 10) === date;
    if (!validDate || date < FIRST_APOD || date > today) {
      return NextResponse.json({ error: "Choose a valid date from June 16, 1995 through today." }, { status: 400 });
    }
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
