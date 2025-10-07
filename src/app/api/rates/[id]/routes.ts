import { NextResponse } from "next/server";
import Rate from "@/models/Rate";
import { connectDB } from "@/lib/db";

// ✅ GET /api/rates/[id]
export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const rate = await Rate.findById(params.id);
    if (!rate) return NextResponse.json({ message: "Rate not found" }, { status: 404 });
    return NextResponse.json(rate);
  } catch {
    return NextResponse.json({ error: "Failed to fetch rate" }, { status: 500 });
  }
}

// ✅ PUT /api/rates/[id]
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const { rate, margin } = await req.json();
    const effectiveRate = rate + margin;

    const updated = await Rate.findByIdAndUpdate(
      params.id,
      { rate, margin, effectiveRate, updatedAt: Date.now() },
      { new: true }
    );

    if (!updated) return NextResponse.json({ message: "Rate not found" }, { status: 404 });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update rate" }, { status: 500 });
  }
}

// ✅ DELETE /api/rates/[id]
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    await Rate.findByIdAndDelete(params.id);
    return NextResponse.json({ message: "Rate deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete rate" }, { status: 500 });
  }
}
