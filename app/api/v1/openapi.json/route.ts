import { NextResponse } from "next/server";
import { openapi } from "@/lib/api/openapi";

/** Publique : ne contient que la description de l'API. */
export function GET(request: Request) {
  const anglais = new URL(request.url).searchParams.get("langue") === "en";
  return NextResponse.json(openapi(anglais ? 1 : 0), { headers: { "Cache-Control": "public, max-age=3600" } });
}
