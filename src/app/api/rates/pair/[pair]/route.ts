// app/api/rates/pair/[pair]/route.ts
import { NextResponse } from "next/server";
import Rate from "@/models/Rate";
import { connectDB } from "@/lib/db";

export async function GET(_: Request, { params }: { params: { pair: string } }) {
  try {
    await connectDB();
    const rate = await Rate.findOne({ pair: params.pair }).sort({ updatedAt: -1 });
    if (!rate) return NextResponse.json({ message: "Rate not found" }, { status: 404 });
    return NextResponse.json(rate);
  } catch {
    return NextResponse.json({ error: "Failed to fetch rate" }, { status: 500 });
  }
}
