const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  studentId: {
    type: String,
    unique: true,
    required: true,
  },
  grade: Number,
  section: String,
  parentName: String,
  parentPhone: String,
  parentEmail: String,
  dateOfBirth: Date,
  branch: String,
  enrollmentYear: Number,
  status: {
    type: String,
    enum: ['active', 'inactive', 'graduated'],
    default: 'active',
  },
  courses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
  }],
  registeredClubs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Club',
  }],
  grades: [{
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
    },
    year: Number,
    semester: Number,
    grade: String,
    score: Number,
  }],
  fees: [{
    feeType: String,
    amount: Number,
    dueDate: Date,
    paidDate: Date,
    status: {
      type: String,
      enum: ['pending', 'paid', 'overdue'],
      default: 'pending',
    },
    paymentMethod: String,
    penalty: { type: Number, default: 0 },
  }],
  assignments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
  }],
  attendance: [{
    date: Date,
    status: String,
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
    },
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Student', studentSchema);