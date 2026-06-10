import { env } from '@config';

function parseExpiryToSeconds(expiry: string | number): number {
    if (typeof expiry === 'number') return expiry;
    const match = expiry.match(/^(\d+)(s|m|h|d)$/);
    if (!match) return 3600;
    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
    return value * (multipliers[unit] || 3600);
}

function getVerifyExpiry(): number {
    return parseExpiryToSeconds(env.JWT_VERIFY_EMAIL_EXPIRATION);
}

function getResetExpiry(): number {
    return parseExpiryToSeconds(env.JWT_RESET_PASSWORD_EXPIRATION);
}

async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }): Promise<void> {
    try {
        const { Resend } = await import('resend');
        const resend = new Resend(env.RESEND_API_KEY);
        await resend.emails.send({
            from: `${env.EMAIL_FROM_NAME} <${env.EMAIL_FROM}>`,
            to,
            subject,
            html,
        });
    } catch (err) {
        console.warn('[Email] Failed to send email:', err);
    }
}

export function buildVerifyEmailHtml(token: string): string {
    const url = `${env.API_URL}/api/v1/auth/verify-email/${token}`;
    return `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;padding:40px">
<h2>Verify your email</h2>
<p>Click the button below to verify your email address:</p>
<a href="${url}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px">Verify Email</a>
<p style="margin-top:20px;color:#666">This link expires in ${env.JWT_VERIFY_EMAIL_EXPIRATION}.</p>
<p style="color:#666">Or copy this link: <br><a href="${url}">${url}</a></p>
</body></html>`;
}

export function buildResetPasswordHtml(token: string): string {
    const url = `${env.FRONTEND_URL}/reset-password?token=${token}`;
    return `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;padding:40px">
<h2>Reset your password</h2>
<p>Click the button below to reset your password:</p>
<a href="${url}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px">Reset Password</a>
<p style="margin-top:20px;color:#666">This link expires in ${env.JWT_RESET_PASSWORD_EXPIRATION}.</p>
<p style="color:#666">Or copy this link: <br><a href="${url}">${url}</a></p>
</body></html>`;
}

export { getResetExpiry, getVerifyExpiry, sendEmail };
