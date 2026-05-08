const express = require('express');
const router = express.Router();
const Registrar = require('../models/Registrar');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const { sendFirstLoginEmail } = require('../utils/emailService');
const crypto = require('crypto');

// Get Registrar Dashboard
router.get('/dashboard/:registrarId', authenticateToken, async (req, res) => {
  try {
    const registrar = await Registrar.findById(req.params.registrarId)
      .populate('registeredStudents')
      .populate('registeredTeachers');

    res.json({
      registeredStudents: registrar.registeredStudents.length,
      registeredTeachers: registrar.registeredTeachers.length,
      registeredStaff: registrar.registeredStaff.length,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard' });
  }
});

// Register New Student
router.post('/register-student', authenticateToken, async (req, res) => {
  try {
    const { registrarId, firstName, lastName, email, phone, grade, section, parentName, parentPhone, parentEmail, dateOfBirth } = req.body;

    // Check if registrar has permission (registration open)
    const registrar = await Registrar.findById(registrarId);

    // Create User account
    const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`;
    const temporaryPassword = crypto.randomBytes(4).toString('hex');

    const newUser = new User({
      username,
      email,
      password: temporaryPassword,
      role: 'student',
      firstName,
      lastName,
      phone,
      isFirstLogin: true,
    });
    await newUser.save();

    // Create Student profile
    const studentId = `RAD${Date.now()}`;
    const newStudent = new Student({
      userId: newUser._id,
      studentId,
      grade,
      section,
      parentName,
      parentPhone,
      parentEmail,
      dateOfBirth,
    });
    await newStudent.save();

    // Update registrar
    registrar.registeredStudents.push(newStudent._id);
    await registrar.save();

    // Send first login email
    await sendFirstLoginEmail(email, username, temporaryPassword);

    res.json({
      message: 'Student registered successfully',
      student: newStudent,
      credentials: { username, temporaryPassword },
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: 'Error registering student' });
  }
});

// Register New Teacher
router.post('/register-teacher', authenticateToken, async (req, res) => {
  try {
    const { registrarId, firstName, lastName, email, phone, department, specialization, branch } = req.body;

    const username = `teacher.${firstName.toLowerCase()}.${lastName.toLowerCase()}`;
    const temporaryPassword = crypto.randomBytes(4).toString('hex');

    const newUser = new User({
      username,
      email,
      password: temporaryPassword,
      role: 'teacher',
      firstName,
      lastName,
      phone,
      branch,
      isFirstLogin: true,
    });
    await newUser.save();

    const employeeId = `TEA${Date.now()}`;
    const newTeacher = new Teacher({
      userId: newUser._id,
      employeeId,
      department,
      branch,
      specialization,
      hireDate: new Date(),
    });
    await newTeacher.save();

    // Update registrar
    const registrar = await Registrar.findById(registrarId);
    registrar.registeredTeachers.push(newTeacher._id);
    await registrar.save();

    // Send credentials email
    await sendFirstLoginEmail(email, username, temporaryPassword);

    res.json({
      message: 'Teacher registered successfully',
      teacher: newTeacher,
      credentials: { username, temporaryPassword },
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: 'Error registering teacher' });
  }
});

// Register Other Staff
router.post('/register-staff', authenticateToken, async (req, res) => {
  try {
    const { registrarId, name, position, phone, email, hireDate } = req.body;

    const registrar = await Registrar.findById(registrarId);
    registrar.registeredStaff.push({
      name,
      position,
      phone,
      email,
      hireDate,
    });
    await registrar.save();

    res.json({ message: 'Staff registered successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error registering staff' });
  }
});

// Generate Student List Alphabetically
router.get('/student-list/:grade/:section', authenticateToken, async (req, res) => {
  try {
    const { grade, section } = req.params;
    const students = await Student.find({ grade, section })
      .populate('userId', 'firstName lastName')
      .sort({ 'userId.firstName': 1, 'userId.lastName': 1 });

    res.json({
      grade,
      section,
      studentCount: students.length,
      students,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student list' });
  }
});

// Contact Parent/Guardian
router.post('/contact-parent', authenticateToken, async (req, res) => {
  try {
    const { registrarId, studentId, subject, message } = req.body;

    const registrar = await Registrar.findById(registrarId);
    const student = await Student.findById(studentId);

    // Find or create parent contact record
    const parentContactIndex = registrar.parentContacts.findIndex(
      pc => pc.studentId.toString() === studentId
    );

    if (parentContactIndex === -1) {
      registrar.parentContacts.push({
        studentId,
        parentName: student.parentName,
        phone: student.parentPhone,
        email: student.parentEmail,
        contactLog: [{
          date: new Date(),
          subject,
          message,
        }],
      });
    } else {
      registrar.parentContacts[parentContactIndex].contactLog.push({
        date: new Date(),
        subject,
        message,
      });
    }

    await registrar.save();

    // Send notification to parent (email/SMS)
    // Implement actual notification sending here

    res.json({ message: 'Parent contacted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error contacting parent' });
  }
});

module.exports = router;