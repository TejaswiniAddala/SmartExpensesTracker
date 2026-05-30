import nodemailer from "nodemailer";

const host = process.env.EMAIL_HOST;
const port = Number(process.env.EMAIL_PORT || "0");
const user = process.env.EMAIL_USER;
const pass = process.env.EMAIL_PASS;

const transporter = host && port && user && pass
  ? nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    })
  : null;

export const sendBudgetEmail = async (recipient: string, subject: string, message: string) => {
  if (!transporter) {
    console.log("Email notifications disabled or not configured.", { recipient, subject, message });
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || user,
    to: recipient,
    subject,
    html: `<p>${message}</p>`
  });
};
