import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { sendEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    await connectDB();
    const { name, email, password, phone } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: "All fields are required" }, { status: 400 });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json({ message: "Email already registered" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    const newUser = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      verificationCode: code,
      verificationExpires: new Date(Date.now() + 10 * 60 * 1000), // valid 10 mins
    });

    // send email
    await sendEmail({
      to: email,
      subject: "Your Verification Code",
      text: `Welcome to KSH↔USDT Exchange!\nYour verification code is ${code}. It expires in 10 minutes.`,
    });
    return NextResponse.json(
      { message: "User registered successfully, verification code sent", userId: newUser._id },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
