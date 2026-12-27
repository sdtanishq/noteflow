const { otpHtml, resetHtml, changeEmailHtml, deleteHtml } = require('./emailTemplates');

const devLog = message => {
    if (process.env.NODE_ENV !== 'production') console.log(message);
};

// Uses Brevo's web API because Render's free plan blocks SMTP ports
const send = async ({ to, sender = 'noteflow', subject, html, text }) => {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': process.env.BREVO_API_KEY,
            'content-type': 'application/json'
        },
        body: JSON.stringify({
            sender: { name: sender, email: process.env.EMAIL_FROM },
            to: [{ email: to }],
            subject,
            htmlContent: html,
            textContent: text
        })
    });

    if (!response.ok) {
        throw new Error(`Brevo error ${response.status}: ${await response.text()}`);
    }
};

const sendOtpEmail = (to, otp) => {
    devLog(`OTP (dev only): ${otp}`);

    return send({
        to,
        subject: `${otp} is your noteflow code`,
        html: otpHtml(otp, process.env.NOTEFLOW_LOGO_URL),
        text: `Your noteflow code is ${otp}. It expires in 5 minutes.`
    });
};

const sendResetEmail = (to, link) => {
    devLog(`Reset link (dev only): ${link}`);

    return send({
        to,
        sender: 'Noteflow',
        subject: 'Reset your Noteflow password',
        html: resetHtml(link),
        text: `Reset your Noteflow password: ${link} (works for 15 minutes)`
    });
};

const sendChangeEmailLink = (to, link) => {
    devLog(`Change email link (dev only): ${link}`);

    return send({
        to,
        subject: 'Change your noteflow email',
        html: changeEmailHtml(link, process.env.NOTEFLOW_LOGO_URL),
        text: `Change your noteflow email: ${link} (works once, for 15 minutes)`
    });
};

const sendDeleteLink = (to, link) => {
    devLog(`Delete account link (dev only): ${link}`);

    return send({
        to,
        subject: 'Confirm deleting your noteflow account',
        html: deleteHtml(link),
        text: `Delete your noteflow account: ${link} (works once, for 15 minutes)`
    });
};

module.exports = { sendOtpEmail, sendResetEmail, sendChangeEmailLink, sendDeleteLink };