const LOGO_URL = 'https://noteflow-ts.vercel.app/noteflow.png';

// The login code and change email messages share this light design
const lightEmail = ({ title, intro, content, footer }) => `
<div style="background:#fff0e9;padding:35px 15px;font-family:Arial,sans-serif;">
  <div style="max-width:400px;margin:auto;background:#fffaf6;border-radius:22px;padding:28px;text-align:center;">
    <img src="${LOGO_URL}" width="48" height="48" alt="noteflow" style="object-fit:contain;">
    <h1 style="font:600 30px Fredoka,Arial;color:#382626;margin:30px 0 10px;">${title}</h1>
    <p style="font-size:14px;line-height:1.7;color:#927d7d;margin-bottom:25px;">${intro}</p>
    ${content}
    <p style="font:500 16px Fredoka,Arial;color:#7e0707;margin:25px 0 5px;">Keep your ideas flowing. ✦</p>
    <p style="font-size:11px;color:#a89591;">
      ${footer}<br>
      © ${new Date().getFullYear()} noteflow
    </p>
  </div>
</div>`;

const otpHtml = otp => lightEmail({
    title: 'Verify your email.',
    intro: 'One little step before you get started. Enter your verification code below.',
    content: `
    <div style="background:#fce9e3;padding:20px;border-radius:14px;">
      <p style="margin:0 0 10px;font-size:11px;letter-spacing:2px;color:#927d7d;">YOUR OTP CODE</p>
      <div style="font:600 34px Fredoka,Arial;color:#7e0707;letter-spacing:9px;">${otp}</div>
    </div>
    <p style="font-size:12px;line-height:1.7;color:#927d7d;margin:22px 0;">
      This code expires in <b style="color:#7e0707;">5 minutes</b>. Never share it with anyone.
    </p>`,
    footer: "Didn't request this code? Ignore this email."
});

const changeEmailHtml = link => lightEmail({
    title: 'Change your email.',
    intro: "A new email address? Let's make it official. Update your noteflow account securely.",
    content: `
    <a href="${link}" style="display:inline-block;background:#7e0707;color:white;text-decoration:none;padding:14px 30px;border-radius:12px;font:600 16px Fredoka,Arial;">Change Email →</a>
    <p style="margin:25px 0 0;background:#fce9e3;padding:13px;border-radius:12px;font-size:12px;line-height:1.7;color:#876e6b;">
      This link expires in <b style="color:#7e0707;">15 minutes</b> and works only once.
    </p>`,
    footer: "Didn't request this? Ignore this email."
});

const resetHtml = link => `
<div style="background:#0f0f14;padding:40px 16px;font-family:Arial,sans-serif;">
  <div style="max-width:400px;margin:auto;background:#1b1922;border:1px solid #2c2833;border-radius:16px;padding:32px 24px;text-align:center;">
    <img src="${LOGO_URL}" width="48" height="48" alt="noteflow" style="object-fit:contain;background:#fffaf6;border-radius:50%;padding:8px;margin-bottom:20px;">
    <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff;">Reset your password</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#a4a1b0;">Click the button to choose a new password.</p>
    <a href="${link}" style="display:inline-block;background:#7e0707;color:#ffffff;padding:12px 28px;border-radius:10px;font-size:15px;font-weight:700;text-decoration:none;">Reset password</a>
    <p style="margin:24px 0 0;font-size:13px;color:#7d7a8a;">This link works for 15 minutes. If you didn't ask for this, ignore this email.</p>
  </div>
</div>`;

module.exports = { otpHtml, changeEmailHtml, resetHtml };