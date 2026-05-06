// module.exports = router;

const express = require('express');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const Student = require('../models/student');
const Grade = require('../models/grade');
const Course = require('../models/Course');

const router = express.Router();

function gradeToPoint(grade) {
  switch (grade) {
    case 'A': return 5;
    case 'B': return 4;
    case 'C': return 3;
    case 'D': return 2;
    case 'E': return 1;
    default: return 0;
  }
}

router.post('/generate', async (req, res) => {
  try {
    const { matricNo } = req.body;
    if (!matricNo)
      return res.status(400).json({ message: 'Missing matricNo' });

    const student = await Student.findOne({ matricNo });
    if (!student)
      return res.status(404).json({ message: 'Student not found' });

    const grades = await Grade.find({ student: student._id }).populate('course');
    if (!grades.length)
      return res.status(404).json({ message: 'No grades found for student' });

    const sessions = {};
    grades.forEach(g => {
      const sess = g.session || 'Unknown Session';
      if (!sessions[sess]) sessions[sess] = [];
      sessions[sess].push(g);
    });

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=transcript_${matricNo}.pdf`);
    doc.pipe(res);

    // === Background Watermark ===
    const watermark = "ED JOHN INSTITUTE";
    doc.fontSize(80).fillColor('lightgrey').opacity(0.2);
    doc.rotate(45, { origin: [300, 400] });
    doc.text(watermark, 100, 200, { align: 'center' });
    doc.rotate(-45).opacity(1).fillColor('black');

    // === Border ===
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).strokeColor('#555').lineWidth(1).stroke();

    // === Logo + Header ===
    const logoPath = path.join(__dirname, '../public/images/logo.png');
    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, doc.page.width / 2 - 40, 35, { width: 80 });
    }

    doc.moveDown(4);
    doc.fontSize(18).font('Helvetica-Bold').text('ED JOHN INSTITUTE OF MANAGEMENT AND TECHNOLOGY', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(14).font('Helvetica').text('Official Academic Transcript', { align: 'center' });
    doc.moveDown(1);

    // === Student Info Box ===
    doc.rect(50, doc.y, 500, 70).strokeColor('#aaa').lineWidth(0.5).stroke();
    doc.moveDown(0.5).fontSize(12);
    doc.text(`Name: ${student.name}`, 60, doc.y + 5);
    doc.text(`Matric No: ${student.matricNo}`, 60);
    doc.text(`Program: ${student.program}`, 60);
    doc.moveDown(2);

    // === Table Headings ===
    let totalPoints = 0, totalUnits = 0;

    for (const session of Object.keys(sessions)) {
      doc.fontSize(13).font('Helvetica-Bold').text(`Session: ${session}`, { underline: true });
      doc.moveDown(0.5);

      // Table header background
      const headerY = doc.y;
      doc.rect(50, headerY, 500, 20).fill('#f2f2f2').stroke();
      doc.fillColor('#000').font('Helvetica-Bold').fontSize(11);
      doc.text('Course Code', 60, headerY + 5);
      doc.text('Course Title', 150, headerY + 5);
      doc.text('Unit', 350, headerY + 5);
      doc.text('Score', 400, headerY + 5);
      doc.text('Grade', 450, headerY + 5);
      doc.moveDown(1.5);

      let sessionPoints = 0, sessionUnits = 0;
      doc.font('Helvetica').fontSize(10);

      sessions[session].forEach(g => {
        const unit = g.course?.unit || 3;
        const point = gradeToPoint(g.grade);
        sessionPoints += point * unit;
        sessionUnits += unit;
        totalPoints += point * unit;
        totalUnits += unit;

        doc.text(g.course?.code || '-', 60);
        doc.text(g.course?.title || '-', 150, doc.y - 12, { width: 180 });
        doc.text(unit.toString(), 350);
        doc.text(g.score.toString(), 400);
        doc.text(g.grade, 450);
        doc.moveDown(0.5);
      });

      const gpa = sessionUnits ? (sessionPoints / sessionUnits).toFixed(2) : '0.00';
      doc.moveDown(0.5).font('Helvetica-Bold').text(`GPA for ${session}: ${gpa}`);
      doc.moveDown(1.2);
    }

    const cgpa = totalUnits ? (totalPoints / totalUnits).toFixed(2) : '0.00';
    doc.fontSize(12).font('Helvetica-Bold').text(`Overall CGPA: ${cgpa}`);
    doc.moveDown(2);

    // === Signature Block ===
    doc.moveDown(3);
    const y = doc.y;
    doc.text('_____________________________', 60, y);
    doc.text('Registrar’s Signature', 60, y + 10);
    doc.text('Date: _______________________', 350, y);

    // === Footer ===
    doc.moveDown(3);
    doc.fontSize(10).fillColor('gray')
      .text('This transcript is issued by Ed John Institute of Management and Technology', { align: 'center' })
      .text('Any alteration or tampering renders it invalid', { align: 'center' });

    doc.end();

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
