const express = require('express');
const router = express.Router();
const Teacher = require('../models/Teacher');
const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const Student = require('../models/Student');
const { authenticateToken } = require('../middleware/auth');

// Get Teacher Dashboard
router.get('/dashboard/:teacherId', authenticateToken, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.teacherId)
      .populate('assignedClasses.course')
      .populate('assignments');

    res.json({
      teacher,
      classesCount: teacher.assignedClasses.length,
      assignmentsCount: teacher.assignments.length,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard' });
  }
});

// Get Assigned Classes
router.get('/classes/:teacherId', authenticateToken, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.teacherId)
      .populate('assignedClasses.course');

    res.json({ classes: teacher.assignedClasses });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching classes' });
  }
});

// Get Class Students
router.get('/class-students/:courseId', authenticateToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId)
      .populate('students', 'firstName lastName studentId');

    res.json({ students: course.students });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students' });
  }
});

// Upload Course Material
router.post('/upload-material', authenticateToken, async (req, res) => {
  try {
    const { teacherId, courseId, title, fileUrl, description } = req.body;
    const teacher = await Teacher.findById(teacherId);

    teacher.courseMaterials.push({
      course: courseId,
      title,
      fileUrl,
      uploadedAt: new Date(),
      description,
    });

    await teacher.save();

    // Also update course
    const course = await Course.findById(courseId);
    course.materials.push({
      title,
      fileUrl,
      uploadedAt: new Date(),
    });
    await course.save();

    res.json({ message: 'Material uploaded successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading material' });
  }
});

// Create Assignment
router.post('/create-assignment', authenticateToken, async (req, res) => {
  try {
    const { courseId, teacherId, title, description, fileUrl, fileType, dueDate } = req.body;

    const assignment = new Assignment({
      course: courseId,
      teacher: teacherId,
      title,
      description,
      fileUrl,
      fileType,
      dueDate,
    });

    await assignment.save();

    // Update course
    const course = await Course.findById(courseId);
    course.assignments.push(assignment._id);
    await course.save();

    // Update teacher
    const teacher = await Teacher.findById(teacherId);
    teacher.assignments.push(assignment._id);
    await teacher.save();

    res.json({ message: 'Assignment created successfully', assignment });
  } catch (error) {
    res.status(500).json({ message: 'Error creating assignment' });
  }
});

// Mark Attendance
router.post('/mark-attendance', authenticateToken, async (req, res) => {
  try {
    const { teacherId, classGrade, classSection, attendance } = req.body;
    const teacher = await Teacher.findById(teacherId);

    teacher.attendance.push({
      date: new Date(),
      classGrade,
      classSection,
      presentStudents: attendance.filter(a => a.status === 'present').length,
      absentStudents: attendance.filter(a => a.status === 'absent').length,
    });

    await teacher.save();

    // Update student attendance records
    const course = await Course.findOne({ grade: classGrade });
    attendance.forEach(async (record) => {
      const student = await Student.findById(record.studentId);
      student.attendance.push({
        date: new Date(),
        status: record.status,
        course: course._id,
      });
      await student.save();
    });

    res.json({ message: 'Attendance marked successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error marking attendance' });
  }
});

// Get Schedule
router.get('/schedule/:teacherId', authenticateToken, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.teacherId);
    res.json({ schedule: teacher.schedule });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching schedule' });
  }
});

// Add Student Grades
router.post('/add-grades', authenticateToken, async (req, res) => {
  try {
    const { courseId, grades } = req.body; // grades = [{studentId, score, grade}, ...]

    for (const gradeRecord of grades) {
      const student = await Student.findById(gradeRecord.studentId);
      student.grades.push({
        course: courseId,
        year: new Date().getFullYear(),
        semester: req.body.semester || 1,
        grade: gradeRecord.grade,
        score: gradeRecord.score,
      });
      await student.save();
    }

    res.json({ message: 'Grades added successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error adding grades' });
  }
});

// Get Salary Notification
router.get('/salary/:teacherId', authenticateToken, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.teacherId);
    res.json({
      baseSalary: teacher.salary.baseSalary,
      paymentHistory: teacher.salary.paymentHistory,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching salary' });
  }
});

module.exports = router;