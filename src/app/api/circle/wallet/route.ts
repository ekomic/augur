import { NextResponse } from "next/server";
import { createAgentWallet, getGatewayBalance } from "@/lib/circle";

export async function GET() {
  try {
    const wallet = await createAgentWallet();
    const balance = await getGatewayBalance(wallet.address);
    return NextResponse.json({ wallet, balance });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
