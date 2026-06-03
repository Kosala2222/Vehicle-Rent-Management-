const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // If credentials are mock, output to console instead of trying to send
  if (
    !process.env.SMTP_USER ||
    process.env.SMTP_USER === 'mock_user' ||
    !process.env.SMTP_PASS ||
    process.env.SMTP_PASS === 'mock_pass'
  ) {
    console.log('\n===== MOCK EMAIL TRIGGERED =====');
    console.log(`To: ${options.to}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Body:\n${options.text}`);
    console.log('=================================\n');
    return;
  }

  // Create transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@vehiclerental.com',
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
