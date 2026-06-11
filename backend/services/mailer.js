import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure =
    String(process.env.SMTP_SECURE || "false").toLowerCase() === "true" ||
    port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host) {
    throw new Error(
      "SMTP_HOST is not configured. Please set SMTP_* env variables."
    );
  }

  const config = { host, port, secure };
  if (user) config.auth = { user, pass };

  transporter = nodemailer.createTransport(config);
  return transporter;
}

export async function sendSupportEmail({ to, subject, text, html }) {
  if (!to) throw new Error("Missing recipient email");
  if (!subject) throw new Error("Missing email subject");
  if (!text && !html) throw new Error("Missing email body");

  const mailer = getTransporter();
  const from = process.env.SMTP_FROM || "SaabWorks <no-reply@saabworks.xyz>";

  await mailer.sendMail({
    from,
    to,
    subject,
    text: text || html?.replace(/<br\s*\/?>/gi, "\n"),
    html: html || (text ? text.replace(/\n/g, "<br />") : undefined),
  });
}

