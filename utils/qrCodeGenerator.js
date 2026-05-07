const QRCode = require('qrcode');

const generatePaymentQR = async (studentId, feeAmount, feeType) => {
  try {
    const paymentData = {
      studentId,
      amount: feeAmount,
      type: feeType,
      timestamp: Date.now(),
      expiryTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    };

    const qrString = JSON.stringify(paymentData);
    const qrCode = await QRCode.toDataURL(qrString);

    return {
      qrCode,
      expiryTime: paymentData.expiryTime,
      paymentData,
    };
  } catch (error) {
    console.error('QR Code Generation Error:', error);
    throw error;
  }
};

module.exports = { generatePaymentQR };
