const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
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
  hireDate: Date,
  specialization: [String],
  assignedClasses: [{
    grade: Number,
    section: String,
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
    },
  }],
  courseMaterials: [{
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
    },
    title: String,
    fileUrl: String,
    uploadedAt: Date,
    description: String,
  }],
  assignments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
  }],
  schedule: [{
    dayOfWeek: String,
    time: String,
    course: String,
    classRoom: String,
  }],
  attendance: [{
    date: Date,
    classGrade: Number,
    classSection: String,
    presentStudents: Number,
    absentStudents: Number,
  }],
  salary: {
    baseSalary: Number,
    paymentHistory: [{
      month: String,
      amount: Number,
      paidDate: Date,
      status: String,
    }],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Teacher', teacherSchema);