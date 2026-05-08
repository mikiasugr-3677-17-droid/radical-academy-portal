const mongoose = require('mongoose');

const financeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  employeeId: {
    type: String,
    unique: true,
    required: true,
  },
  department: String,
  branch: String,
  approvedStudents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  }],
  paymentTopics: [{
    topic: String,
    description: String,
    createdAt: Date,
  }],
  gradePaymentStructure: [{
    grade: Number,
    monthlyFee: Number,
    otherFees: [{
      feeName: String,
      amount: Number,
    }],
  }],
  paymentNotifications: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
    },
    guardianPhone: String,
    guardianEmail: String,
    message: String,
    sentAt: Date,
  }],
  staffPayroll: [{
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
    },
    month: String,
    amount: Number,
    paidAt: Date,
    status: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'pending',
    },
  }],
  penaltyRates: {
    percentagePerDay: { type: Number, default: 1 },
    maxPenaltyPercentage: { type: Number, default: 10 },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Finance', financeSchema);