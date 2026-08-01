/**
 * utils/sendEmail.js — Nodemailer Email Utility
 * Sends HTML emails via SMTP (Gmail, SendGrid, Mailgun, etc.)
 */

const nodemailer = require('nodemailer');

/**
 * sendEmail — sends a transactional email
 * @param {Object} options
 * @param {string} options.to       — recipient address
 * @param {string} options.subject  — email subject
 * @param {string} options.html     — HTML body
 * @param {string} [options.text]   — plain-text fallback
 */
const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = nodemailer.createTransport({
    host:   process.env.SMTP_HOST   || 'smtp.gmail.com',
    port:   parseInt(process.env.SMTP_PORT) || 587,
    secure: parseInt(process.env.SMTP_PORT) === 465, // true for 465, false otherwise
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  const mailOptions = {
    from:    `"${process.env.FROM_NAME || 'EcomStore'}" <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]+>/g, ''), // strip HTML for plain-text fallback
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`📧 Email sent: ${info.messageId} → ${to}`);
  return info;
};

module.exports = sendEmail;
