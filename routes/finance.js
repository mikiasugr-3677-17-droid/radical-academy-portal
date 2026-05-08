const express = require('express');
const router = express.Router();
const Finance = require('../models/Finance');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const { authenticateToken } = require('../middleware/auth');
const { sendFeeReminderSMS } = require('../utils/smsService');
const { sendFeeNotification } = require('../utils/emailService');

// Get Finance Dashboard
router.get('/dashboard/:financeId', authenticateToken, async (req, res) => {
  try {
    const finance = await Finance.findById(req.params.financeId)
      .populate('approvedStudents');

    res.json({
      approvedStudentsCount: finance.approvedStudents.length,
      paymentTopicsCount: finance.paymentTopics.length,
      staffPayrollCount: finance.staffPayroll.length,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard' });
  }
});

// Create Payment Topic
router.post('/payment-topic', authenticateToken, async (req, res) => {
  try {
    const { financeId, topic, description } = req.body;

    const finance = await Finance.findById(financeId);
    finance.paymentTopics.push({
      topic,
      description,
      createdAt: new Date(),
    });
    await finance.save();

    res.json({ message: 'Payment topic created' });
  } catch (error) {
    res.status(500).json({ message: 'Error creating topic' });
  }
});

// Set Grade Payment Structure
router.post('/grade-fees', authenticateToken, async (req, res) => {
  try {
    const { financeId, grade, monthlyFee, otherFees } = req.body;

    const finance = await Finance.findById(financeId);
    
    const existingGrade = finance.gradePaymentStructure.findIndex(g => g.grade === grade);
    if (existingGrade !== -1) {
      finance.gradePaymentStructure[existingGrade] = { grade, monthlyFee, otherFees };
    } else {
      finance.gradePaymentStructure.push({ grade, monthlyFee, otherFees });
    }
    
    await finance.save();
    res.json({ message: 'Grade fees updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating fees' });
  }
});

// Send Payment Details to Students
router.post('/send-payment-details', authenticateToken, async (req, res) => {
  try {
    const { financeId, studentIds, feeType, amount, dueDate } = req.body;

    const finance = await Finance.findById(financeId);

    for (const studentId of studentIds) {
      const student = await Student.findById(studentId);
      if (!student) continue;

      // Add fee record
      student.fees.push({
        feeType,
        amount,
        dueDate,
        status: 'pending',
      });

      // Send notification
      if (student.parentEmail) {
        await sendFeeNotification(
          student.parentEmail,
          `${student.userId.firstName} ${student.userId.lastName}`,
          feeType,
          amount,
          dueDate
        );
      }

      // Send SMS
      if (student.parentPhone) {
        await sendFeeReminderSMS(
          student.parentPhone,
          `${student.userId.firstName}`,
          amount,
          new Date(dueDate).toLocaleDateString()
        );
      }

      await student.save();
    }

    res.json({ message: 'Payment details sent to students' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: 'Error sending details' });
  }
});

// Process Overdue Fees with Penalty
router.post('/process-penalties', authenticateToken, async (req, res) => {
  try {
    const { financeId } = req.body;
    const finance = await Finance.findById(financeId);

    const students = await Student.find({ fees: { $exists: true } });

    for (const student of students) {
      student.fees.forEach(fee => {
        const dueDate = new Date(fee.dueDate);
        const today = new Date();

        if (today > dueDate && fee.status === 'pending') {
          const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
          const penaltyAmount = Math.min(
            (fee.amount * finance.penaltyRates.percentagePerDay * daysOverdue) / 100,
            (fee.amount * finance.penaltyRates.maxPenaltyPercentage) / 100
          );

          fee.penalty = penaltyAmount;
          fee.status = 'overdue';
        }
      });
      await student.save();
    }

    res.json({ message: 'Penalties processed' });
  } catch (error) {
    res.status(500).json({ message: 'Error processing penalties' });
  }
});

// Process Staff Monthly Payment
router.post('/staff-payment', authenticateToken, async (req, res) => {
  try {
    const { financeId, staffId, month, amount } = req.body;

    const finance = await Finance.findById(financeId);
    finance.staffPayroll.push({
      staff: staffId,
      month,
      amount,
      status: 'paid',
      paidAt: new Date(),
    });
    await finance.save();

    // Send notification to teacher
    const teacher = await Teacher.findById(staffId);
    // Add salary notification logic here

    res.json({ message: 'Staff payment processed' });
  } catch (error) {
    res.status(500).json({ message: 'Error processing payment' });
  }
});

module.exports = router;