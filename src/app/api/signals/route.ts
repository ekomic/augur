import { NextResponse } from "next/server";
import { MOCK_SIGNALS } from "@/lib/mock-data";

export async function GET() {
  // In production: fetch from NewsAPI / Perplexity Sonar / CoinGecko
  // In demo mode: return mock data
  return NextResponse.json({ signals: MOCK_SIGNALS, count: MOCK_SIGNALS.length });
}
