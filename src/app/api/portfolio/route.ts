import { NextResponse } from "next/server";
import { MOCK_PORTFOLIO, MOCK_POSITIONS } from "@/lib/mock-data";

export async function GET() {
  // In production: fetch from Circle Wallets SDK
  return NextResponse.json({
    portfolio: MOCK_PORTFOLIO,
    positions: MOCK_POSITIONS,
  });
}
