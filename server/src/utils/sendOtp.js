const crypto = require('crypto');
const bcrypt = require('bcrypt');


const otpEmail = (otp, logoUrl) => `
<div style="background:#fff0e9;padding:35px 15px;font-family:Arial,sans-serif;">
  <div style="max-width:400px;margin:auto;background:#fffaf6;border-radius:22px;padding:28px;text-align:center;">

    <img src="${logoUrl}" width="35" height="35" alt="noteflow"
      style="vertical-align:middle;object-fit:contain;">

    <h1 style="font:600 30px Fredoka,Arial;color:#382626;margin:30px 0 10px;">
      Verify your email.
    </h1>

    <p style="font-size:14px;line-height:1.7;color:#927d7d;margin-bottom:25px;">
      One little step before you get started.
      Enter your verification code below.
    </p>

    <div style="background:#fce9e3;padding:20px;border-radius:14px;">
      <p style="margin:0 0 10px;font-size:11px;letter-spacing:2px;color:#927d7d;">
        YOUR OTP CODE
      </p>
      <div style="font:600 34px Fredoka,Arial;color:#7e0707;letter-spacing:9px;">
        ${otp}
      </div>
    </div>

    <p style="font-size:12px;line-height:1.7;color:#927d7d;margin:22px 0;">
      This code expires in <b style="color:#7e0707;">15 minutes</b>.
      Never share it with anyone.
    </p>

    <p style="font:500 16px Fredoka,Arial;color:#7e0707;margin:25px 0 5px;">
      Keep your ideas flowing. ✦
    </p>

    <p style="font-size:11px;color:#a89591;">
      Didn't request this code? Ignore this email.<br>
      © ${new Date().getFullYear()} noteflow
    </p>

  </div>
</div>
`;


const sendOtp = async user => {
    const otp = crypto.randomInt(100000, 1000000).toString();

    user.otp = await bcrypt.hash(otp, 10);
    user.otpExpires = Date.now() + 5 * 60 * 1000;
    user.otpAttempts = 0;
    await user.save();

    if (process.env.NODE_ENV !== 'production') {
        console.log(`OTP (dev only): ${otp}`);
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': process.env.BREVO_API_KEY,
            'content-type': 'application/json'
        },
        body: JSON.stringify({
            sender: { name: 'noteflow', email: process.env.EMAIL_FROM },
            to: [{ email: user.email }],
            subject: `${otp} is your noteflow code`,
            htmlContent: otpEmail(otp, process.env.noteflow_LOGO_URL),
            textContent: `Your noteflow code is ${otp}. It expires in 5 minutes.`
        })
    });

    if (!response.ok) {
        throw new Error(`Brevo error ${response.status}: ${await response.text()}`);
    }
};

module.exports = sendOtp;