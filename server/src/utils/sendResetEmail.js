const emailHtml = link => `
<div style="background:#0f0f14;padding:40px 16px;font-family:Arial,sans-serif;">
  <div style="max-width:400px;margin:auto;background:#1b1922;border:1px solid #2c2833;border-radius:16px;padding:32px 24px;text-align:center;">
    <p style="margin:0 0 20px;font-size:24px;font-weight:700;color:#f28b82;">noteflow</p>
    <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff;">Reset your password</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#a4a1b0;">Click the button to choose a new password.</p>
    <a href="${link}" style="display:inline-block;background:#7e0707;color:#ffffff;padding:12px 28px;border-radius:10px;font-size:15px;font-weight:700;text-decoration:none;">Reset password</a>
    <p style="margin:24px 0 0;font-size:13px;color:#7d7a8a;">This link works for 15 minutes. If you didn't ask for this, ignore this email.</p>
  </div>
</div>`;

const sendResetEmail = async (email, link) => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`Reset link (dev only): ${link}`);
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': process.env.BREVO_API_KEY,
            'content-type': 'application/json'
        },
        body: JSON.stringify({
            sender: { name: 'Noteflow', email: process.env.EMAIL_FROM },
            to: [{ email }],
            subject: 'Reset your Noteflow password',
            htmlContent: emailHtml(link),
            textContent: `Reset your Noteflow password: ${link} (works for 15 minutes)`
        })
    });

    if (!response.ok) {
        throw new Error(`Brevo error ${response.status}: ${await response.text()}`);
    }
};

module.exports = sendResetEmail;