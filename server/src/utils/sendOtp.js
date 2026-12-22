const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const otpEmailHtml = otp => {
    const digitCells = otp
        .split('')
        .map(
            (d) => `
            <td style="padding:0 3px;">
              <div style="width:40px;height:52px;line-height:52px;background:#14131a;border:1px solid #3b2a33;border-radius:10px;text-align:center;font-size:24px;font-weight:700;color:#ffffff;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;">
                ${d}
              </div>
            </td>`
        )
        .join('');

    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&display=swap" rel="stylesheet">
</head>
<body style="margin:0;padding:0;background:#0f0f14;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" bgcolor="#0f0f14" style="background:#0f0f14;padding:40px 16px;">
    <tr><td align="center">

      <table width="100%" cellpadding="0" cellspacing="0" bgcolor="#1b1922" style="max-width:420px;background:#1b1922;border:1px solid #2c2833;border-radius:20px;">
        <tr><td style="padding:36px 28px;text-align:center;">

          <p style="margin:0 0 24px;font-size:26px;font-weight:800;letter-spacing:0.3px;color:#f28b82;">
            noteflow
          </p>

          <h1 style="margin:0 0 8px;font-size:24px;line-height:1.3;font-weight:700;color:#ffffff;">
            Check your email
          </h1>
          <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#a4a1b0;">
            Enter this 6-digit code to verify your account and continue.
          </p>

          <table cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;">
            <tr>${digitCells}</tr>
          </table>

          <p style="margin:24px 0 0;font-size:13px;font-weight:600;color:#f28b82;">
            Expires in 5 minutes
          </p>

          <hr style="border:none;border-top:1px solid #2c2833;margin:28px 0 20px;">

          <p style="margin:0;font-size:13px;line-height:1.6;color:#7d7a8a;">
            Didn't request this? You can safely ignore this email. Your account is still secure.
          </p>

        </td></tr>
      </table>

      <p style="margin:22px 0 0;font-size:12px;color:#6c6978;">
        &copy; ${new Date().getFullYear()} NoteFlow
      </p>

    </td></tr>
  </table>
</body>
</html>`;
};

const sendOtp = async (user) => {
    const otp = crypto.randomInt(100000, 1000000).toString();

    user.otp = await bcrypt.hash(otp, 10);
    user.otpExpires = Date.now() + 5 * 60 * 1000;
    user.otpAttempts = 0;

    await user.save();

    if (process.env.NODE_ENV !== 'production') {
        console.log(`OTP (dev only): ${otp}`);
    }

    const { error } = await resend.emails.send({
        from: process.env.EMAIL_FROM || 'Noteflow <onboarding@resend.dev>',
        to: user.email,
        subject: `${otp} is your Noteflow code`,
        html: otpEmailHtml(otp),
        text: `Your Noteflow OTP is ${otp}. It expires in 5 minutes.`
    });

    if (error) {
        throw new Error(error.message);
    }
};

module.exports = sendOtp;