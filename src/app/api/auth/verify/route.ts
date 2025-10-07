import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    await connectDB();
    const { email, code } = await req.json();
    console.log(email, code);

    const user = await User.findOne({ email });

    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
    if (user.verified) return NextResponse.json({ message: "Already verified" }, { status: 400 });

    if (user.verificationCode !== code) {
      return NextResponse.json({ message: "Invalid verification code" }, { status: 400 });
    }

    if (user.verificationExpires && user.verificationExpires < new Date()) {
      return NextResponse.json({ message: "Code expired" }, { status: 400 });
    }

    user.verified = true;
    user.verificationCode = undefined;
    user.verificationExpires = undefined;
    await user.save();

    return NextResponse.json({ message: "Account verified successfully" }, { status: 200 });
  } catch (err) {
    console.error("Verify error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
