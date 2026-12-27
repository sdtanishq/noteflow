const LOGO_URL = 'https://noteflow-ts.vercel.app/noteflow.png';

const layout = ({ title, content, footer }) => `
<div style="background:#ffffff;padding:40px 16px;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#1f2328;">
  <div style="max-width:440px;margin:0 auto;text-align:center;">
    <img src="${LOGO_URL}" width="48" height="48" alt="noteflow" style="display:block;margin:0 auto;object-fit:contain;">
    <h1 style="margin:24px 0;font-size:24px;line-height:32px;font-weight:400;">${title}</h1>

    <div style="border:1px solid #d1d9e0;border-radius:8px;padding:32px 24px;font-size:14px;line-height:24px;">
      ${content}
    </div>

    <p style="margin:24px 0 0;font-size:12px;line-height:24px;color:#59636e;">
      ${footer}<br>
      © ${new Date().getFullYear()} noteflow
    </p>
  </div>
</div>`;

const paragraph = text => `<p style="margin:0 0 24px;">${text}</p>`;

const button = (link, label) => `
<div style="margin:0 0 24px;">
  <a href="${link}" style="display:inline-block;background:#7e0707;color:#ffffff;padding:8px 24px;border-radius:6px;font-weight:600;text-decoration:none;">${label}</a>
</div>`;

const note = text => `<p style="margin:0;font-size:13px;color:#59636e;">${text}</p>`;

// The left padding balances the letter spacing after the last digit, so the code stays centered
const codeBox = code => `
<div style="margin:0 0 24px;padding:16px 0 16px 8px;background:#f6f8fa;border-radius:8px;font:600 32px/40px Consolas,Menlo,monospace;letter-spacing:8px;">${code}</div>`;

const otpHtml = otp => layout({
  title: 'Verify your email',
  content: `
    ${paragraph('Enter this verification code to continue:')}
    ${codeBox(otp)}
    ${note('This code expires in <b>5 minutes</b>. Never share it with anyone.')}`,
  footer: "Didn't request this code? You can safely ignore this email."
});

const changeEmailHtml = link => layout({
  title: 'Change your noteflow email',
  content: `
    ${paragraph('Click the button below to choose a new email address.')}
    ${button(link, 'Change email')}
    ${note('This link expires in <b>15 minutes</b> and works only once.')}`,
  footer: "Didn't request this? You can safely ignore this email."
});

const resetHtml = link => layout({
  title: 'Reset your noteflow password',
  content: `
    ${paragraph('Click the button below to choose a new password.')}
    ${button(link, 'Reset password')}
    ${note('This link works for <b>15 minutes</b>.')}`,
  footer: "Didn't ask for this? You can safely ignore this email."
});

const deleteHtml = link => layout({
  title: 'Delete your noteflow account',
  content: `
    ${paragraph('Click the button below to confirm. Nothing is deleted until you confirm on the next page.')}
    ${button(link, 'Continue to delete')}
    ${note('This link works for <b>15 minutes</b> and only once.')}`,
  footer: "Didn't ask for this? Ignore this email and your account stays safe."
});

module.exports = { otpHtml, changeEmailHtml, resetHtml, deleteHtml };