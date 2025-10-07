import nodemailer from "nodemailer";

export async function sendEmail({ to, subject, text }: { to: string; subject: string; text: string }) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `"KSH↔USDT Exchange" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
  });
}
