import { NextResponse } from "next/server";
import { degreesLat, degreesLong, eciToGeodetic, gstime, json2satrec, propagate } from "satellite.js";

export const dynamic = "force-dynamic";

const CELESTRAK_URL = "https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=JSON";

type IssOmm = {
  OBJECT_NAME?: string;
  OBJECT_ID?: string;
  EPOCH?: string;
  MEAN_MOTION?: number;
  ECCENTRICITY?: number;
  INCLINATION?: number;
  RA_OF_ASC_NODE?: number;
  ARG_OF_PERICENTER?: number;
  MEAN_ANOMALY?: number;
  NORAD_CAT_ID?: number;
  BSTAR?: number;
  MEAN_MOTION_DOT?: number;
  MEAN_MOTION_DDOT?: number;
  EPHEMERIS_TYPE?: number;
  ELEMENT_SET_NO?: number;
  REV_AT_EPOCH?: number;
  CLASSIFICATION_TYPE?: string;
};

function positionAt(satrec: ReturnType<typeof json2satrec>, date: Date) {
  const state = propagate(satrec, date);
  if (!state || !state.position || typeof state.position === "string" || !state.velocity || typeof state.velocity === "string") return null;
  const geo = eciToGeodetic(state.position, gstime(date));
  const speed = Math.hypot(state.velocity.x, state.velocity.y, state.velocity.z);
  return {
    latitude: Number(degreesLat(geo.latitude).toFixed(3)),
    longitude: Number(degreesLong(geo.longitude).toFixed(3)),
    altitude_km: Number(geo.height.toFixed(1)),
    speed_km_s: Number(speed.toFixed(3)),
    time: date.toISOString()
  };
}

export async function GET() {
  try {
    const response = await fetch(CELESTRAK_URL, {
      next: { revalidate: 7200 },
      signal: AbortSignal.timeout(12000),
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error(`CelesTrak returned HTTP ${response.status}`);
    const raw: unknown = await response.json();
    if (!Array.isArray(raw) || raw.length === 0) throw new Error("CelesTrak returned no current ISS orbital elements.");
    const omm = raw[0] as IssOmm;
    if (omm.NORAD_CAT_ID !== 25544 || !omm.EPOCH || !Number.isFinite(Date.parse(omm.EPOCH))) {
      throw new Error("The ISS orbital element record is incomplete or invalid.");
    }

    const satrec = json2satrec(omm as Parameters<typeof json2satrec>[0]);
    const now = new Date();
    const current = positionAt(satrec, now);
    if (!current) throw new Error("The current ISS position could not be propagated from the latest orbital elements.");

    const groundTrack = [];
    for (let minutes = 0; minutes <= 90; minutes += 2) {
      const point = positionAt(satrec, new Date(now.getTime() + minutes * 60_000));
      if (point) groundTrack.push(point);
    }

    return NextResponse.json({
      name: omm.OBJECT_NAME || "ISS (ZARYA)",
      norad_id: 25544,
      international_designator: omm.OBJECT_ID || "1998-067A",
      element_epoch: omm.EPOCH,
      calculated_at: now.toISOString(),
      current,
      ground_track: groundTrack
    }, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" }
    });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "ISS tracking data is temporarily unavailable."
    }, { status: 502 });
  }
}
