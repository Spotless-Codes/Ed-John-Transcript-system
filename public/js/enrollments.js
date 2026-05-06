// public/js/enrollments.js
const token = localStorage.getItem('token');
const API_ENROLL = '/api/enrollments';
const API_STUDENTS = '/api/students';
const API_COURSES = '/api/courses';

const studentSelect = document.getElementById('studentSelect');
const coursesList = document.getElementById('coursesList');
const form = document.getElementById('enrollForm');
const tbody = document.getElementById('enrollmentTableBody');
const message = document.getElementById('message');

if (!token) {
  alert('Please log in first.');
  window.location.href = '/login.html';
}

// Load data
async function loadStudents() {
  const res = await fetch(API_STUDENTS, { headers: { Authorization: 'Bearer ' + token } });
  const students = await res.json();
  studentSelect.innerHTML = students
    .map(s => `<option value="${s._id}">${s.name} (${s.matricNo})</option>`)
    .join('');
}

async function loadCourses() {
  const res = await fetch(API_COURSES, { headers: { Authorization: 'Bearer ' + token } });
  const courses = await res.json();
  coursesList.innerHTML = courses
    .map(c => `<label><input type="checkbox" value="${c._id}" /> ${c.code} - ${c.title}</label><br>`)
    .join('');
}

async function loadEnrollments() {
  const res = await fetch(API_ENROLL, { headers: { Authorization: 'Bearer ' + token } });
  const enrollments = await res.json();
  tbody.innerHTML = '';
  enrollments.forEach(e => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${e.student.name}</td>
      <td>${e.courses.map(c => c.code).join(', ')}</td>
      <td><button onclick="deleteEnrollment('${e._id}')">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });
}

// Submit form
form.addEventListener('submit', async e => {
  e.preventDefault();
  const studentId = studentSelect.value;
  const courseIds = Array.from(coursesList.querySelectorAll('input:checked')).map(cb => cb.value);

  const res = await fetch(API_ENROLL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token
    },
    body: JSON.stringify({ studentId, courseIds })
  });

  const result = await res.json();
  if (res.ok) {
    message.style.color = 'green';
    message.textContent = 'Enrollment saved!';
    loadEnrollments();
  } else {
    message.style.color = 'red';
    message.textContent = result.message || 'Error saving enrollment';
  }
});

async function deleteEnrollment(id) {
  if (!confirm('Delete this enrollment?')) return;
  const res = await fetch(API_ENROLL + '/' + id, {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + token }
  });
  const result = await res.json();
  if (res.ok) {
    message.style.color = 'green';
    message.textContent = 'Enrollment deleted.';
    loadEnrollments();
  } else {
    message.style.color = 'red';
    message.textContent = result.message || 'Error deleting enrollment';
  }
}

// Initial load
loadStudents();
loadCourses();
loadEnrollments();
