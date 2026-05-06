function computeGrade(score) {
  if (score >= 70) return { grade: 'A', gradePoint: 5 };
  if (score >= 60) return { grade: 'B', gradePoint: 4 };
  if (score >= 50) return { grade: 'C', gradePoint: 3 };
  if (score >= 45) return { grade: 'D', gradePoint: 2 };
  return { grade: 'F', gradePoint: 0 };
}

module.exports = { computeGrade };
