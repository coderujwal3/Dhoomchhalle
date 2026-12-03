import { Resend } from "resend";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

let resendClient = null;
let warnedEmailConfig = false;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const assetsDir = path.join(__dirname, "../assets");
const logoPath = path.join(assetsDir, "DhoomLogo(1).png");
const logoExists = fs.existsSync(logoPath);
const logoAttachment = logoExists
  ? {
      filename: path.basename(logoPath),
      content: fs.readFileSync(logoPath),
      contentId: "dhoomchhalle-logo",
    }
  : null;

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

function renderEmail({ preheader, content }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dhoomchhalle</title>
</head>
<body style="margin:0; padding:0; background-color:#f3f5f9; color:#202638; font-family:Arial, Helvetica, sans-serif;">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0; color:transparent;">${preheader}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f3f5f9; padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%; max-width:600px; background-color:#ffffff; border-radius:16px; overflow:hidden;">
                    <tr>
                        <td align="center" style="padding:28px 24px; background-color:#fff7f2; border-bottom:1px solid #f3e8e1;">
                            <img src="cid:dhoomchhalle-logo" width="72" height="72" alt="Dhoomchhalle logo" style="display:block; width:72px; height:72px; object-fit:contain; border:0;">
                            <p style="margin:12px 0 0; color:#26334a; font-size:20px; font-weight:700; letter-spacing:0.3px;">Dhoomchhalle</p>
                            <p style="margin:5px 0 0; color:#697386; font-size:13px;">Your trusted travel companion</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:36px 40px 32px; font-size:16px; line-height:1.65;">
                            ${content}
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="padding:20px 24px; background-color:#f8f9fb; color:#7a8291; font-size:12px; line-height:1.6;">
                            Here’s to smoother journeys and better discoveries.<br>
                            <strong style="color:#4c566a;">The Dhoomchhalle Team</strong>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
}

function getLogoAttachments() {
  return logoAttachment ? [logoAttachment] : [];
}

/*
 * Legacy Gmail OAuth2 transport. Replaced with Resend; kept commented for reference.
 *
 * import { createTransport } from 'nodemailer';
 * const transporter = createTransport({
 *     host: "smtp.gmail.com",
 *     port: 587,
 *     secure: false,
 *     auth: {
 *         type: 'OAuth2',
 *         user: process.env.EMAIL_USER,
 *         clientId: process.env.CLIENT_ID,
 *         clientSecret: process.env.CLIENT_SECRET,
 *         refreshToken: process.env.REFRESH_TOKEN,
 *         accessToken: process.env.ACCESS_TOKEN,
 *     },
 * });
 */

function getResendClient() {
  if (resendClient) return resendClient;

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    if (!warnedEmailConfig) {
      console.warn(
        "RESEND_API_KEY is missing. Email notifications are disabled.",
      );
      warnedEmailConfig = true;
    }
    return null;
  }

  resendClient = new Resend(apiKey);
  return resendClient;
}

const sendEmail = async (to, subject, text, html, attachments = []) => {
  try {
    const client = getResendClient();
    if (!client) return false;

    const { data, error } = await client.emails.send({
      from:
        process.env.EMAIL_FROM ||
        "Dhoomchhalle <no-reply@dhoomchhalle.ujwalsingh.tech>",
      to,
      subject,
      text,
      html,
      attachments,
    });

    if (error) {
      console.error("Error sending email:", error);
      return false;
    }

    return Boolean(data?.id);
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};

async function sendRegistrationEmail(userEmail, name) {
  const subject = "Welcome to Dhoomchhalle";
  const tagline = "Your trusted traveler companion";
  const greeting = name || "there";
  const text = `Hello ${greeting},\n\nThank you for registering at Dhoomchalle, ${tagline}.\nWe are excited to have you on board!\n\nBest regards,\nDhoomchhalle Team`;
  const html = renderEmail({
    preheader: "Welcome aboard. Your next journey starts here.",
    content: `<p style="margin:0 0 10px; color:#697386;">Hello ${escapeHtml(greeting)},</p>
            <h1 style="margin:0 0 16px; color:#26334a; font-size:27px; line-height:1.25;">Welcome aboard!</h1>
            <p style="margin:0 0 14px;">Thanks for joining Dhoomchhalle, ${escapeHtml(tagline)}.</p>
            <p style="margin:0;">We're excited to help make your travels easier. Explore with confidence, discover more, and enjoy the journey.</p>`,
  });

  return sendEmail(userEmail, subject, text, html, getLogoAttachments());
}

async function sendVerifierEmailVerification(userEmail, name, verifyLink) {
  const subject = "Verify your email for a Dhoomchhalle verifier application";
  const greeting = name || "there";
  const safeVerifyLink = escapeHtml(verifyLink);
  const text = `Hello ${greeting},\n\nVerify your email address to submit your Dhoomchhalle verifier application for admin review:\n${verifyLink}\n\nThis link will expire in 24 hours. If you did not request a verifier account, you can ignore this email.`;
  const html = renderEmail({
    preheader: "Verify your email to submit your verifier application.",
    content: `<p style="margin:0 0 10px; color:#697386;">Hello ${escapeHtml(greeting)},</p>
            <h1 style="margin:0 0 16px; color:#26334a; font-size:27px; line-height:1.25;">Verify your email</h1>
            <p style="margin:0 0 24px;">Confirm your email address to send your verifier application to the Dhoomchhalle admin team for review.</p>
            <p style="margin:0 0 24px;">
                <a href="${safeVerifyLink}" target="_blank" rel="noopener noreferrer" style="display:inline-block; padding:13px 22px; border-radius:8px; background-color:#f36b3f; color:#ffffff; font-size:15px; font-weight:700; text-decoration:none;">Verify email address</a>
            </p>
            <p style="margin:0; color:#697386; font-size:14px;">This link will expire in <strong style="color:#26334a;">24 hours</strong>. If you didn't request a verifier account, you can ignore this email.</p>`,
  });

  return sendEmail(userEmail, subject, text, html, getLogoAttachments());
}

async function sendVerifierApplicationNotification({ name, email, phone, reviewLink }) {
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  if (!adminEmail) {
    console.error("ADMIN_EMAIL is missing. Verifier applications cannot be emailed to an admin.");
    return false;
  }

  const subject = "New Dhoomchhalle verifier application";
  const safeReviewLink = escapeHtml(reviewLink);
  const text = `A new verifier application is ready for review.\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\n\nReview the application: ${reviewLink}`;
  const html = renderEmail({
    preheader: "A new verifier application is ready for admin review.",
    content: `<h1 style="margin:0 0 16px; color:#26334a; font-size:27px; line-height:1.25;">New verifier application</h1>
            <p style="margin:0 0 20px;">The applicant has verified their email address. Review their details and approve or dismiss their application.</p>
            <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; margin-bottom:24px; border-collapse:collapse; font-size:14px;">
                <tr><td style="padding:8px 0; color:#697386;">Name</td><td style="padding:8px 0; color:#26334a; font-weight:700;">${escapeHtml(name)}</td></tr>
                <tr><td style="padding:8px 0; color:#697386;">Email</td><td style="padding:8px 0; color:#26334a; font-weight:700;">${escapeHtml(email)}</td></tr>
                <tr><td style="padding:8px 0; color:#697386;">Phone</td><td style="padding:8px 0; color:#26334a; font-weight:700;">${escapeHtml(phone)}</td></tr>
            </table>
            <p style="margin:0;">
                <a href="${safeReviewLink}" target="_blank" rel="noopener noreferrer" style="display:inline-block; padding:13px 22px; border-radius:8px; background-color:#f36b3f; color:#ffffff; font-size:15px; font-weight:700; text-decoration:none;">Review application</a>
            </p>`,
  });

  return sendEmail(adminEmail, subject, text, html, getLogoAttachments());
}

async function sendPasswordResetEmail(userEmail, name, resetLink) {
  const subject = "Reset your Dhoomchhalle password";
  const greeting = name || "there";
  const safeResetLink = escapeHtml(resetLink);
  const text = `Hello ${greeting},\n\nWe received a request to reset your password.\nUse this link to reset it:\n${resetLink}\n\nThis link will expire in 15 minutes.\nIf you did not request this, please ignore this message.`;
  const html = renderEmail({
    preheader: "Use the secure link to reset your Dhoomchhalle password.",
    content: `<p style="margin:0 0 10px; color:#697386;">Hello ${escapeHtml(greeting)},</p>
            <h1 style="margin:0 0 16px; color:#26334a; font-size:27px; line-height:1.25;">Reset your password</h1>
            <p style="margin:0 0 24px;">We received a request to reset your Dhoomchhalle password. Use the button below to choose a new one.</p>
            <p style="margin:0 0 24px;">
                <a href="${safeResetLink}" target="_blank" rel="noopener noreferrer" style="display:inline-block; padding:13px 22px; border-radius:8px; background-color:#f36b3f; color:#ffffff; font-size:15px; font-weight:700; text-decoration:none;">Reset password</a>
            </p>
            <p style="margin:0 0 8px; color:#697386; font-size:14px;">This link will expire in <strong style="color:#26334a;">15 minutes</strong>.</p>
            <p style="margin:0; color:#697386; font-size:14px;">If you didn't request a password reset, you can safely ignore this email.</p>`,
  });

  return sendEmail(userEmail, subject, text, html, getLogoAttachments());
}

async function sendOTPEmail(userEmail, name, otp) {
  const subject = "Your Dhoomchhalle 2FA Authentication Code";
  const greeting = name || "there";
  const text = `Hello ${greeting},\n\nYour two-factor authentication code is: ${otp}\n\nThis code will expire in 10 minutes.\nIf you did not request this code, please ignore this message.`;
  const html = renderEmail({
    preheader: "Your two-factor authentication code is ready.",
    content: `<p style="margin:0 0 10px; color:#697386;">Hello ${escapeHtml(greeting)},</p>
            <h1 style="margin:0 0 16px; color:#26334a; font-size:27px; line-height:1.25;">Verify it's you</h1>
            <p style="margin:0 0 18px;">Enter this one-time code to continue:</p>
            <p style="display:inline-block; margin:0 0 20px; padding:14px 22px; border:1px solid #f5ded3; border-radius:10px; background-color:#fff7f2; color:#e85e32; font-family:monospace; font-size:30px; font-weight:700; letter-spacing:8px;">${escapeHtml(otp)}</p>
            <p style="margin:0 0 8px; color:#697386; font-size:14px;">This code will expire in <strong style="color:#26334a;">10 minutes</strong>.</p>
            <p style="margin:0; color:#697386; font-size:14px;">If you didn't request this code, please ignore this email.</p>`,
  });

  return sendEmail(userEmail, subject, text, html, getLogoAttachments());
}

export default {
  sendRegistrationEmail,
  sendVerifierEmailVerification,
  sendVerifierApplicationNotification,
  sendPasswordResetEmail,
  sendOTPEmail,
};
