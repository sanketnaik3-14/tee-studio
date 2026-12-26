import { NextRequest, NextResponse } from "next/server";
import { searchCatalog } from "@/lib/mock-catalog";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const results = searchCatalog(q);
  return NextResponse.json(results);
}
