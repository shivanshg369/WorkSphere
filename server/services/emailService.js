/**
 * Email service placeholder.
 * In production, integrate with SendGrid, Mailgun, or AWS SES.
 * For now, this logs the email details for development.
 */

const sendEmail = async ({ to, subject, html }) => {
  // In development, log the email instead of sending
  if (process.env.NODE_ENV === 'development') {
    console.log('\n📧 Email Service (Development Mode)');
    console.log('─'.repeat(40));
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${html}`);
    console.log('─'.repeat(40));
    return { success: true, message: 'Email logged (development mode)' };
  }

  // Production: Integrate with a real email service
  // Example with nodemailer:
  //
  // const nodemailer = require('nodemailer');
  // const transporter = nodemailer.createTransport({
  //   host: process.env.SMTP_HOST,
  //   port: process.env.SMTP_PORT,
  //   auth: {
  //     user: process.env.SMTP_USER,
  //     pass: process.env.SMTP_PASS,
  //   },
  // });
  //
  // await transporter.sendMail({
  //   from: process.env.FROM_EMAIL,
  //   to,
  //   subject,
  //   html,
  // });

  console.log(`📧 Email sent to ${to}: ${subject}`);
  return { success: true };
};

/**
 * Send password reset email with reset link.
 */
const sendPasswordResetEmail = async (email, resetToken, userName) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #2563EB; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">WorkSphere</h1>
      </div>
      <div style="padding: 30px; background-color: #f9fafb;">
        <h2 style="color: #111827;">Password Reset Request</h2>
        <p style="color: #6B7280;">Hello ${userName},</p>
        <p style="color: #6B7280;">
          You requested a password reset. Click the button below to reset your password.
          This link will expire in 30 minutes.
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="
            background-color: #2563EB;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
          ">Reset Password</a>
        </div>
        <p style="color: #9CA3AF; font-size: 14px;">
          If you didn't request this, please ignore this email.
        </p>
      </div>
      <div style="padding: 15px; text-align: center; background-color: #E5E7EB;">
        <p style="color: #9CA3AF; font-size: 12px; margin: 0;">
          &copy; ${new Date().getFullYear()} WorkSphere. All rights reserved.
        </p>
      </div>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: 'WorkSphere - Password Reset',
    html,
  });
};

module.exports = { sendEmail, sendPasswordResetEmail };
