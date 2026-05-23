/**
 * POST /api/circle/nanopay
 *
 * Legacy endpoint — signal unlocks now use x402 at /api/signals/[id]/unlock.
 * This route is kept for backward compatibility and manual unlock requests.
 */
import { NextRequest, NextResponse } from "next/server";
import { recordSignalUnlock, getX402Config } from "@/lib/circle";

export async function GET() {
  const config = getX402Config();
  return NextResponse.json({
    protocol: "x402",
    sellerAddress: config.sellerAddress,
    priceUsdc: config.priceUsdc,
    networks: config.networks,
    unlockEndpoint: "/api/signals/[id]/unlock",
    docs: "https://developers.circle.com/gateway/nanopayments.md",
  });
}

export async function POST(req: NextRequest) {
  try {
    const { subscriberAddress, signalId } = await req.json();
    const payment = await recordSignalUnlock({
      signalId,
      payerAddress: subscriberAddress,
    });
    return NextResponse.json({ success: true, payment });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
