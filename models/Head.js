const mongoose = require('mongoose');

const headSchema = new mongoose.Schema({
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
  branch: {
    type: String,
    enum: ['branch1', 'branch2', 'branch3'],
    required: true,
  },
  announcements: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Announcement',
  }],
  gradeAnalysis: [{
    grade: Number,
    semester: Number,
    year: Number,
    averageScore: Number,
    analysis: String,
  }],
  staffMeetings: [{
    title: String,
    date: Date,
    description: String,
    attendees: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
    }],
  }],
  teacherAssignments: [{
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
    },
    class: {
      grade: Number,
      section: String,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
    },
    assignedAt: Date,
  }],
  registrationPeriod: {
    isOpen: Boolean,
    startDate: Date,
    endDate: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Head', headSchema);