const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  authorType: {
    type: String,
    enum: ['head', 'registrar', 'finance', 'admin'],
  },
  title: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  targetAudience: {
    type: [String],
    enum: ['students', 'teachers', 'parents', 'all'],
  },
  attachments: [String],
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expiryDate: Date,
  views: {
    type: Number,
    default: 0,
  },
});

module.exports = mongoose.model('Announcement', announcementSchema);
