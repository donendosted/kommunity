import { NextResponse } from "next/server";
const flairs = ["Name", "Logo", "Feedback"] as const;
export async function GET() {
  return NextResponse.json({ flairs });
}
