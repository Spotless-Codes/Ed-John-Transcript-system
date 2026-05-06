// public/js/students.js

const API_URL = '/api/students';
const token = localStorage.getItem('token');
const message = document.getElementById('message');
const form = document.getElementById('studentForm');
const tbody = document.getElementById('studentTableBody');
const searchInput = document.getElementById('searchInput');

let editMode = false;
let editingId = null;
let allStudents = [];

if (!token) {
  alert('Please log in first.');
  window.location.href = '/login.html';
}

// Fetch all students on page load
async function loadStudents() {
  const res = await fetch(API_URL, {
    headers: { Authorization: 'Bearer ' + token }
  });
  const data = await res.json();
  allStudents = data; // Save full list for filtering
  renderStudents(data);
}

// Render students (filtered or all)
function renderStudents(list) {
  tbody.innerHTML = '';
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#777;">No students found</td></tr>`;
    return;
  }
  list.forEach(addStudentRow);
}

// Add or update student
form.addEventListener('submit', async e => {
  e.preventDefault();
  const matricNo = document.getElementById('matricNo').value.trim();
  const name = document.getElementById('name').value.trim();
  const program = document.getElementById('program').value.trim();

  const payload = { matricNo, name, program };
  const method = editMode ? 'PUT' : 'POST';
  const url = editMode ? `${API_URL}/${editingId}` : API_URL;

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token
    },
    body: JSON.stringify(payload)
  });

  const result = await res.json();
  if (res.ok) {
    message.style.color = 'green';
    message.textContent = editMode ? 'Student updated!' : 'Student added!';
    form.reset();
    editMode = false;
    editingId = null;
    form.querySelector('button').textContent = 'Add Student';
    loadStudents();
  } else {
    message.style.color = 'red';
    message.textContent = result.message || 'Error saving student';
  }
});

// Create table row
function addStudentRow(student) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>${student.matricNo}</td>
    <td>${student.name}</td>
    <td>${student.program}</td>
    <td>
      <span class="action-btn" onclick="editStudent('${student._id}')">Edit</span> |
      <span class="action-btn" onclick="deleteStudent('${student._id}')">Delete</span>
    </td>
  `;
  tbody.appendChild(tr);
}

// Edit student
async function editStudent(id) {
  const s = allStudents.find(x => x._id === id);
  if (!s) return alert('Student not found');

  document.getElementById('matricNo').value = s.matricNo;
  document.getElementById('name').value = s.name;
  document.getElementById('program').value = s.program;

  editMode = true;
  editingId = id;
  form.querySelector('button').textContent = 'Update Student';
  message.textContent = 'Editing student...';
  message.style.color = 'blue';
}

// Delete student
async function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student?')) return;
  const res = await fetch(API_URL + '/' + id, {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + token }
  });

  const result = await res.json();
  if (res.ok) {
    message.style.color = 'green';
    message.textContent = 'Student deleted.';
    loadStudents();
  } else {
    message.style.color = 'red';
    message.textContent = result.message || 'Error deleting student';
  }
}

// 🔍 Search/filter students
searchInput.addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  const filtered = allStudents.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.matricNo.toLowerCase().includes(q) ||
    s.program.toLowerCase().includes(q)
  );
  renderStudents(filtered);
});

loadStudents();
