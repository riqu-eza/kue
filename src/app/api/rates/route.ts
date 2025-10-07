import { NextResponse } from "next/server";
import Rate from "@/models/Rate";
import { connectDB } from "@/lib/db";
// import "@app/api/_init";
// ✅ POST - Create a new rate
export async function POST(req: Request) {
  try {
    await connectDB();
    const { source, pair, rate, margin } = await req.json();

    const effectiveRate = rate + margin;

    const newRate = await Rate.create({
      source,
      pair,
      rate,
      margin,
      effectiveRate,
    });

    return NextResponse.json(newRate, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create rate" }, { status: 500 });
  }
}

// ✅ GET - Fetch all rates
export async function GET() {
  try {
    await connectDB();
    const rates = await Rate.find().sort({ updatedAt: -1 });
    return NextResponse.json(rates);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch rates" }, { status: 500 });
  }
}
