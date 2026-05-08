const express = require('express');
const router = express.Router();
const Head = require('../models/Head');
const Announcement = require('../models/Announcement');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Course = require('../models/Course');
const { authenticateToken } = require('../middleware/auth');

// Get Head Dashboard
router.get('/dashboard/:headId', authenticateToken, async (req, res) => {
  try {
    const head = await Head.findById(req.headId)
      .populate('announcements')
      .populate('staffMeetings');

    res.json({
      head,
      announcementsCount: head.announcements.length,
      meetingsCount: head.staffMeetings.length,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard' });
  }
});

// Create Announcement
router.post('/announcement', authenticateToken, async (req, res) => {
  try {
    const { headId, title, content, targetAudience, attachments } = req.body;

    const announcement = new Announcement({
      author: headId,
      authorType: 'head',
      title,
      content,
      targetAudience,
      attachments,
    });

    await announcement.save();

    const head = await Head.findById(headId);
    head.announcements.push(announcement._id);
    await head.save();

    res.json({ message: 'Announcement created', announcement });
  } catch (error) {
    res.status(500).json({ message: 'Error creating announcement' });
  }
});

// Analyze Student Grades
router.get('/grade-analysis/:grade/:semester', authenticateToken, async (req, res) => {
  try {
    const { grade, semester } = req.params;
    const students = await Student.find({ grade });

    const gradesForAnalysis = [];
    students.forEach(student => {
      student.grades
        .filter(g => g.semester == semester)
        .forEach(g => gradesForAnalysis.push(g.score));
    });

    const averageScore =
      gradesForAnalysis.reduce((a, b) => a + b, 0) / gradesForAnalysis.length;

    res.json({
      grade,
      semester,
      studentCount: students.length,
      averageScore: averageScore.toFixed(2),
      analysis: averageScore > 75 ? 'Good Performance' : 'Needs Improvement',
    });
  } catch (error) {
    res.status(500).json({ message: 'Error analyzing grades' });
  }
});

// Create Staff Meeting
router.post('/staff-meeting', authenticateToken, async (req, res) => {
  try {
    const { headId, title, date, description, attendees } = req.body;

    const head = await Head.findById(headId);
    head.staffMeetings.push({
      title,
      date,
      description,
      attendees,
    });

    await head.save();
    res.json({ message: 'Staff meeting created', meeting: head.staffMeetings[head.staffMeetings.length - 1] });
  } catch (error) {
    res.status(500).json({ message: 'Error creating meeting' });
  }
});

// Assign Teacher to Class
router.post('/assign-teacher', authenticateToken, async (req, res) => {
  try {
    const { headId, teacherId, grade, section, courseId } = req.body;

    const head = await Head.findById(headId);
    head.teacherAssignments.push({
      teacher: teacherId,
      class: { grade, section },
      course: courseId,
      assignedAt: new Date(),
    });
    await head.save();

    // Update teacher
    const teacher = await Teacher.findById(teacherId);
    teacher.assignedClasses.push({
      grade,
      section,
      course: courseId,
    });
    await teacher.save();

    res.json({ message: 'Teacher assigned successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error assigning teacher' });
  }
});

// Open/Close Registration Period
router.post('/registration-period', authenticateToken, async (req, res) => {
  try {
    const { headId, isOpen, startDate, endDate } = req.body;

    const head = await Head.findById(headId);
    head.registrationPeriod = {
      isOpen,
      startDate,
      endDate,
    };
    await head.save();

    res.json({ message: 'Registration period updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating registration' });
  }
});

module.exports = router;