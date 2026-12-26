const linkEmail = (link, logoUrl) => `
<div style="background:#fff0e9;padding:35px 15px;font-family:Arial,sans-serif;">
  <div style="max-width:400px;margin:auto;background:#fffaf6;border-radius:22px;padding:28px;text-align:center;">

    <img src="${logoUrl}" width="35" height="35" alt="noteflow"
      style="vertical-align:middle;object-fit:contain;">

    <h1 style="font:600 30px Fredoka,Arial;color:#382626;margin:30px 0 10px;">
      Change your email.
    </h1>

    <p style="font-size:14px;line-height:1.7;color:#927d7d;margin-bottom:25px;">
      A new email address? Let's make it official.
      Update your noteflow account securely.
    </p>

    <a href="${link}" style="display:inline-block;background:#7e0707;color:white;text-decoration:none;padding:14px 30px;border-radius:12px;font:600 16px Fredoka,Arial;">
      Change Email →
    </a>

    <p style="margin:25px 0 0;background:#fce9e3;padding:13px;border-radius:12px;font-size:12px;line-height:1.7;color:#876e6b;">
      This link expires in <b style="color:#7e0707;">15 minutes</b> and works only once.
    </p>

    <p style="font:500 16px Fredoka,Arial;color:#7e0707;margin:25px 0 5px;">
      Keep your ideas flowing. ✦
    </p>

    <p style="font-size:11px;color:#a89591;">
      Didn't request this? Ignore this email.<br>
      © ${new Date().getFullYear()} noteflow
    </p>

  </div>
</div>
`;

const sendProfileEmail = async (email, link) => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`Change email link (dev only): ${link}`);
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': process.env.BREVO_API_KEY,
            'content-type': 'application/json'
        },
        body: JSON.stringify({
            sender: { name: 'noteflow', email: process.env.EMAIL_FROM },
            to: [{ email }],
            subject: 'Change your noteflow email',
            htmlContent: linkEmail(link, process.env.noteflow_LOGO_URL),
            textContent: `Change your noteflow email: ${link} (works once, for 15 minutes)`
        })
    });

    if (!response.ok) {
        throw new Error(`Brevo error ${response.status}: ${await response.text()}`);
    }
};

module.exports = sendProfileEmail;