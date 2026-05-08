const mongoose = require('mongoose');

const clubSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  description: String,
  clubImage: String,
  coordinator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
  },
  members: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
    },
    joinedAt: Date,
  }],
  maxMembers: {
    type: Number,
    default: 50,
  },
  events: [{
    title: String,
    description: String,
    date: Date,
    location: String,
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

clubSchema.index({ members: 1 });

module.exports = mongoose.model('Club', clubSchema);