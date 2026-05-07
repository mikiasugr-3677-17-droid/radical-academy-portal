const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Email Error:', error);
    return false;
  }
};

const sendFirstLoginEmail = async (email, username, temporaryPassword) => {
  const html = `
    <h2>Welcome to Radical Academy Portal</h2>
    <p>Your account has been created. Please login with the following credentials:</p>
    <p><strong>Username:</strong> ${username}</p>
    <p><strong>Temporary Password:</strong> ${temporaryPassword}</p>
    <p>You will be required to change this password on your first login.</p>
    <p>Portal URL: ${process.env.PORTAL_URL || 'http://localhost:3000'}</p>
  `;

  return sendEmail(email, 'Radical Academy - First Login Credentials', html);
};

const sendFeeNotification = async (parentEmail, studentName, feeType, amount, dueDate) => {
  const html = `
    <h2>Fee Payment Notification</h2>
    <p>Dear Parent/Guardian,</p>
    <p>This is to notify you that a payment is due for ${studentName}.</p>
    <p><strong>Fee Type:</strong> ${feeType}</p>
    <p><strong>Amount:</strong> ${amount} ETB</p>
    <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
    <p>Please pay the fee on time through your student's portal to avoid penalties.</p>
  `;

  return sendEmail(parentEmail, 'Radical Academy - Fee Payment Due', html);
};

module.exports = {
  sendEmail,
  sendFirstLoginEmail,
  sendFeeNotification,
};
