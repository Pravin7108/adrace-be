import nodemailer from "nodemailer";
import { env } from "../config/env";
import { logger } from "../config/logger";

// Null only in development and tests: env.ts requires SMTP_HOST in production.
const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      // Port 465 uses TLS from the start; other ports upgrade with STARTTLS.
      secure: env.SMTP_PORT === 465,
      // Never send the login or a reset link over an unencrypted connection.
      requireTLS: env.NODE_ENV === "production" || Boolean(env.SMTP_USER),
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    })
  : null;

export async function sendPasswordResetEmail(to: string, link: string, validMinutes: number) {
  if (!transporter) {
    logger.warn(`SMTP_HOST is not set, so no email was sent. Reset link for ${to}: ${link}`);
    return;
  }

  const intro = "We received a request to reset the password of your Adrace account.";
  const note =
    "The link works once. If you didn't ask for it, ignore this email: your password stays the same.";
  const expiry = `This link expires in ${validMinutes} minutes.`;

  await transporter.sendMail({
    from: env.MAIL_FROM || env.SMTP_USER,
    to,
    subject: "Reset your Adrace password",
    text: `${intro}\n\nOpen this link to choose a new password:\n${link}\n\n${expiry} After that, you'll need to request a new one.\n\n${note}\n`,
    html: `
      <div style="max-width:480px;margin:0 auto;padding:32px 24px;font-family:Poppins,Arial,sans-serif;font-size:14px;line-height:1.6;color:#171717">
        <p style="margin:0 0 24px;font-size:20px;font-weight:800;font-style:italic">Adrace</p>
        <p style="margin:0 0 24px">${intro}</p>
        <p style="margin:0 0 24px;text-align:center">
          <a href="${link}" style="display:inline-block;padding:12px 24px;border-radius:8px;background:#7c3aed;color:#ffffff;font-weight:600;text-decoration:none">Reset your password</a>
        </p>
        <p style="margin:0 0 24px;text-align:center"><strong>${expiry}</strong><br>After that, you'll need to request a new one.</p>
        <p style="margin:0;font-size:12px;color:#595959">${note}</p>
      </div>`,
  });
}
