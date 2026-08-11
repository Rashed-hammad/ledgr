import nodemailer from "nodemailer";

// Constructed lazily so process.env is populated by dotenv
// (imports run before dotenv.config() in index.js) before it's read.
let transporter;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_APP_PASSWORD },
    });
  }
  return transporter;
}

export async function sendPasswordResetEmail(to, resetUrl) {
  await getTransporter().sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: "Reset your Ledgr password",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #03624c;">Reset your password</h2>
        <p>We received a request to reset your Ledgr password. Click the button below to choose a new one.</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background: #021b1a; color: #fff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Reset password
          </a>
        </p>
        <p style="color: #707d7d; font-size: 13px;">This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}
