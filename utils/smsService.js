// SMS Service using local SMS API gateway
// Configure with your SMS provider's API

const sendSMS = async (phoneNumber, message) => {
  try {
    // This is a template - replace with your actual SMS provider
    const response = await fetch('YOUR_SMS_API_ENDPOINT', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.SMS_API_KEY}`,
      },
      body: JSON.stringify({
        phone: phoneNumber,
        message: message,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('SMS Error:', error);
    return false;
  }
};

const sendFeeReminderSMS = async (phoneNumber, studentName, amount, dueDate) => {
  const message = `Dear Parent, Please pay fee for ${studentName}: ${amount} ETB due by ${dueDate}. Visit academy portal for details.`;
  return sendSMS(phoneNumber, message);
};

const sendPenaltySMS = async (phoneNumber, studentName, penaltyAmount) => {
  const message = `Alert: Penalty of ${penaltyAmount} ETB has been added to ${studentName}'s fee due to late payment.`;
  return sendSMS(phoneNumber, message);
};

module.exports = {
  sendSMS,
  sendFeeReminderSMS,
  sendPenaltySMS,
};
