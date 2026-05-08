const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Course = require('../models/Course');
const Club = require('../models/Club');
const Assignment = require('../models/Assignment');
const { authenticateToken } = require('../middleware/auth');

// Get Student Dashboard
router.get('/dashboard/:studentId', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId)
      .populate('courses')
      .populate('registeredClubs')
      .populate('assignments');

    res.json({
      studentInfo: student,
      currentGrade: student.grade,
      activeClubs: student.registeredClubs.length,
      pendingAssignments: student.assignments.length,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard' });
  }
});

// Get Grade Results
router.get('/grades/:studentId', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    
    const gradesByYear = {};
    student.grades.forEach((grade) => {
      if (!gradesByYear[grade.year]) {
        gradesByYear[grade.year] = { semester1: [], semester2: [] };
      }
      if (grade.semester === 1) {
        gradesByYear[grade.year].semester1.push(grade);
      } else {
        gradesByYear[grade.year].semester2.push(grade);
      }
    });

    res.json({ gradesByYear });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching grades' });
  }
});

// Get Fees
router.get('/fees/:studentId', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    const totalFees = student.fees.reduce((sum, fee) => sum + fee.amount, 0);
    const paidFees = student.fees
      .filter(f => f.status === 'paid')
      .reduce((sum, f) => sum + f.amount, 0);

    res.json({
      fees: student.fees,
      totalAmount: totalFees,
      paidAmount: paidFees,
      pendingAmount: totalFees - paidFees,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching fees' });
  }
});

// Get Course Materials
router.get('/course-materials/:studentId', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId)
      .populate('courses');

    const courses = student.courses;
    const materials = [];

    for (const course of courses) {
      const courseData = await Course.findById(course._id);
      materials.push({
        courseName: courseData.courseName,
        materials: courseData.materials,
      });
    }

    res.json({ materials });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching materials' });
  }
});

// Get Assignments
router.get('/assignments/:studentId', authenticateToken, async (req, res) => {
  try {
    const assignments = await Assignment.find({
      'submissions.student': req.params.studentId,
    }).populate('course teacher');

    res.json({ assignments });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignments' });
  }
});

// View Available Clubs
router.get('/clubs', authenticateToken, async (req, res) => {
  try {
    const clubs = await Club.find()
      .populate('coordinator', 'firstName lastName')
      .select('name description clubImage members events');

    res.json({ clubs });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching clubs' });
  }
});

// Register for Club (Max 2 clubs)
router.post('/club-register/:clubId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.body;
    const student = await Student.findById(studentId);

    if (student.registeredClubs.length >= 2) {
      return res.status(400).json({ message: 'Max 2 clubs allowed' });
    }

    if (student.registeredClubs.includes(req.params.clubId)) {
      return res.status(400).json({ message: 'Already registered' });
    }

    student.registeredClubs.push(req.params.clubId);
    await student.save();

    const club = await Club.findById(req.params.clubId);
    club.members.push({ student: studentId, joinedAt: new Date() });
    await club.save();

    res.json({ message: 'Successfully registered for club' });
  } catch (error) {
    res.status(500).json({ message: 'Error registering for club' });
  }
});

// Get Registered Club Events
router.get('/club-events/:studentId', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    const clubs = await Club.find({ _id: { $in: student.registeredClubs } });

    const events = [];
    clubs.forEach(club => {
      events.push(...club.events);
    });

    res.json({ events });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching events' });
  }
});

// Register for Next Year
router.post('/register-next-year', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.body;
    const student = await Student.findById(studentId);

    // Check if registration period is open
    // This should be checked from Head model
    student.status = 'active';
    student.grade += 1;
    await student.save();

    res.json({ message: 'Successfully registered for next year' });
  } catch (error) {
    res.status(500).json({ message: 'Error registering' });
  }
});

module.exports = router;