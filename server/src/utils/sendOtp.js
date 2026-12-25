const crypto = require('crypto');
const bcrypt = require('bcrypt');

const emailHtml = otp => `
<div style="background:#0f0f14;padding:40px 16px;font-family:Arial,sans-serif;">
  <div style="max-width:400px;margin:auto;background:#1b1922;border:1px solid #2c2833;border-radius:16px;padding:32px 24px;text-align:center;">
    <p style="margin:0 0 20px;font-size:24px;font-weight:700;color:#f28b82;">noteflow</p>
    <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff;">Your verification code</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#a4a1b0;">Enter this code to continue.</p>
    <p style="margin:0 0 24px;font-size:34px;font-weight:700;letter-spacing:8px;color:#ffffff;">${otp}</p>
    <p style="margin:0;font-size:13px;color:#7d7a8a;">Expires in 5 minutes. If you didn't ask for this, ignore this email.</p>
  </div>
</div>`;

// prefix "otp" is the login code. prefix "profileOtp" is the update profile code.
const sendOtp = async (user, { prefix = 'otp', to = user.email } = {}) => {
    const otp = crypto.randomInt(100000, 1000000).toString();

    user[prefix] = await bcrypt.hash(otp, 10);
    user[`${prefix}Expires`] = Date.now() + 5 * 60 * 1000;
    user[`${prefix}Attempts`] = 0;
    await user.save();

    if (process.env.NODE_ENV !== 'production') {
        console.log(`OTP (dev only): ${otp}`);
    }

    // Brevo's web API is used because Render's free plan blocks SMTP ports
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': process.env.BREVO_API_KEY,
            'content-type': 'application/json'
        },
        body: JSON.stringify({
            sender: { name: 'Noteflow', email: process.env.EMAIL_FROM },
            to: [{ email: to }],
            subject: `${otp} is your Noteflow code`,
            htmlContent: emailHtml(otp),
            textContent: `Your Noteflow code is ${otp}. It expires in 5 minutes.`
        })
    });

    if (!response.ok) {
        throw new Error(`Brevo error ${response.status}: ${await response.text()}`);
    }
};

module.exports = sendOtp;