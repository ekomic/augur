import { NextResponse } from "next/server";
import { MOCK_POSITIONS } from "@/lib/mock-data";

export async function GET() {
  // In production: fetch from Polymarket API + Circle Wallet
  return NextResponse.json({ positions: MOCK_POSITIONS });
}

export async function POST(req: Request) {
  const body = await req.json();
  // In production: place position via Polymarket API + Circle settlement
  console.log("[AUGUR] Position request:", body);
  return NextResponse.json({
    success: true,
    message: "Position queued (demo mode)",
    position: { ...body, id: `pos-${Date.now()}`, status: "pending" },
  });
}
