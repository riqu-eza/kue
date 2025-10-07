import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Rate from "@/models/Rate"; // adjust path if needed
import { connectDB } from "@/lib/db";

// connect to DB (ensure you have a dbConnect utility)

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const { type, amount, isFromAmount, rateId } = body;
console.log("Request body:", body);
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid amount" },
        { status: 400 }
      );
    }

    // fetch latest rate
    const rateData = await Rate.findOne({ pair: rateId }).sort({ updatedAt: -1 });
    if (!rateData) {
      return NextResponse.json(
        { error: "Exchange rate not available" },
        { status: 404 }
      );
    }

    const { rate, margin, effectiveRate } = rateData;

    // calculate conversion
    const feePercent = 0.01; // 1% transaction fee (adjust as you wish)
    const feeFlat = 10; // flat KES 10 (optional)
    let result;

    if (isFromAmount) {
      // User entered KSH → calculate USDT
      const usdtAmount = (amount / effectiveRate) * (1 - feePercent);
      result = {
        from: "KES",
        to: "USDT",
        fromAmount: amount,
        toAmount: usdtAmount,
      };
    } else {
      // User entered USDT → calculate required KSH
      const kesAmount = amount * effectiveRate * (1 + feePercent);
      result = {
        from: "USDT",
        to: "KES",
        fromAmount: amount,
        toAmount: kesAmount,
      };
    }

    // add fee breakdown
    const fee = amount * feePercent;
    const expiry = new Date(Date.now() + 60 * 1000); // 60s expiry

    const quote = {
      quoteId: new mongoose.Types.ObjectId().toString(),
      pair: rateId,
      rate: effectiveRate,
      fee,
      ...result,
      expiry,
    };

    return NextResponse.json(quote);
  } catch (error) {
    console.error("Quote error:", error);
    return NextResponse.json(
      { error: "Failed to calculate quote" },
      { status: 500 }
    );
  }
}
