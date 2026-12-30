const nodemailer = require("nodemailer");

// Read when used: server.js loads the routes before it loads .env.
const isMailConfigured = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

const sendResetLink = async (to, link, minutes) => {
  const { SMTP_USER, SMTP_PASS } = process.env;
  const port = Number(process.env.SMTP_PORT) || 465;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 8000,
  });

  await transporter.sendMail({
    from: { name: "LostLink", address: process.env.MAIL_FROM || SMTP_USER },
    to,
    subject: "Reset your LostLink password",
    text: `Someone asked to reset the password of your LostLink account.

Choose a new password here:
${link}

The link works once, for ${minutes} minutes. If you didn't ask for this, ignore this email: your password stays the same.`,
    html: `<p>Someone asked to reset the password of your LostLink account.</p>
<p><a href="${link}">Choose a new password</a></p>
<p>The link works once, for ${minutes} minutes. If you didn't ask for this, ignore this email: your password stays the same.</p>`,
  });
};

module.exports = { isMailConfigured, sendResetLink };
