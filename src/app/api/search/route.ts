import { NextRequest, NextResponse } from "next/server";
import { searchCatalog } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  const results = await searchCatalog(q);
  return NextResponse.json(results);
}
