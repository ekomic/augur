import { NextRequest, NextResponse } from "next/server";
import { settlePosition } from "@/lib/circle";

export async function POST(req: NextRequest) {
  try {
    const { agentWalletAddress, amount, marketChain, recipientAddress } = await req.json();
    const transfer = await settlePosition({ agentWalletAddress, amount, marketChain, recipientAddress });
    return NextResponse.json({ success: true, transfer });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
