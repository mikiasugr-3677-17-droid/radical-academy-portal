const mongoose = require('mongoose');

const registrarSchema = new mongoose.Schema({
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
  title: String,
  department: String,
  branch: String,
  hireDate: Date,
  registeredStudents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  }],
  registeredTeachers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
  }],
  registeredStaff: [{
    name: String,
    position: String,
    phone: String,
    email: String,
    hireDate: Date,
  }],
  parentContacts: [{
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
    },
    parentName: String,
    phone: String,
    email: String,
    contactLog: [{
      date: Date,
      subject: String,
      message: String,
    }],
  }],
  studentLists: [{
    grade: Number,
    section: String,
    generatedAt: Date,
    format: String,
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Registrar', registrarSchema);
