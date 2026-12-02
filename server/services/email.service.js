import { Resend } from 'resend';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

let resendClient = null;
let warnedEmailConfig = false;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const assetsDir = path.join(__dirname, '../assets');
const logoPath = path.join(assetsDir, 'DhoomLogo(1).png');
const logoExists = fs.existsSync(logoPath);
const logoAttachment = logoExists ? {
    filename: path.basename(logoPath),
    content: fs.readFileSync(logoPath),
    contentId: 'dhoomchhalle-logo',
} : null;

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
            console.warn("RESEND_API_KEY is missing. Email notifications are disabled.");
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
            from: process.env.EMAIL_FROM || 'Dhoomchhalle <no-reply@dhoomchhalle.ujwalsingh.tech>',
            to,
            subject,
            text,
            html,
            attachments,
        });

        if (error) {
            console.error('Error sending email:', error);
            return false;
        }

        return Boolean(data?.id);
    } catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
};

async function sendRegistrationEmail(userEmail, name) {
    const subject = 'Welcome to Dhoomchalle';
    const tagline = "Your trusted traveler companion";
    const text = `Hello ${name},\n\nThank you for registering at Dhoomchalle, ${tagline}.\nWe are excited to have you on board!\n\nBest regards,\nDhoomchalle Team`;
    const html = `<p>Hello ${name},</p><p>Thank you for registering at Dhoomchalle, <br/><strong>${tagline}</strong>.</p><p>We are excited to have you on board!</p><p>Best regards,<br>Dhoomchhalle Team</p>`;

    return sendEmail(userEmail, subject, text, html);
}

async function sendPasswordResetEmail(userEmail, name, resetLink) {
    const subject = "Reset your Dhoomchhalle password";
    const text = `Hello ${name},\n\nWe received a request to reset your password.\nUse this link to reset it:\n${resetLink}\n\nThis link will expire in 15 minutes.\nIf you did not request this, please ignore this message.`;
    const html = `<p>Hello ${name},</p><p><img src="cid:dhoomchhalle-logo" height="300" width="300" style="object-fit: contain;" /></p><p>We received a request to reset your password.</p><p><button style="padding: 8px 12px; font-weight: bold; border: none; border-radius:8px; background-color:#FFB8B8"><a href="${resetLink}" style="color:black; text-decoration:none; font-size:20px" target="_blank" rel="noopener noreferrer">Reset Password</a></button></p><p>This link will expire in <strong>15 minutes</strong>.</p><p>If you did not request this, please ignore this message.</p>`;
    const attachments = logoAttachment ? [logoAttachment] : [];

    return sendEmail(userEmail, subject, text, html, attachments);
}

async function sendOTPEmail(userEmail, name, otp) {
    const subject = "Your Dhoomchhalle 2FA Authentication Code";
    const text = `Hello ${name},\n\nYour two-factor authentication code is: ${otp}\n\nThis code will expire in 10 minutes.\nIf you did not request this code, please ignore this message.`;
    const html = `<p>Hello ${name},</p><p>Your two-factor authentication code is:</p><p style="font-size: 24px; font-weight: bold; color: #ff6b35; letter-spacing: 2px;">${otp}</p><p>This code will expire in <strong>10 minutes</strong>.</p><p>If you did not request this code, please ignore this message.</p><p>Best regards,<br>Dhoomchhalle Security Team</p>`;

    return sendEmail(userEmail, subject, text, html);
}

export default { sendRegistrationEmail, sendPasswordResetEmail, sendOTPEmail }
