// /app/api/fetch-rates/route.ts
import { fetchAndStoreRates } from "@/lib/rates";
import { NextResponse } from "next/server";

export async function GET() {
  await fetchAndStoreRates();
  return NextResponse.json({ message: "Rates updated" });
}
