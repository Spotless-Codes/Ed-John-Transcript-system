// public/js/courses.js
const API_URL = '/api/courses';
const token = localStorage.getItem('token');
const message = document.getElementById('message');
const form = document.getElementById('courseForm');
const tbody = document.getElementById('courseTableBody');
const searchInput = document.getElementById('searchInput');

let editMode = false;
let editingId = null;
let allCourses = [];

if (!token) {
  alert('Please log in first.');
  window.location.href = '/login.html';
}

async function loadCourses() {
  const res = await fetch(API_URL, {
    headers: { Authorization: 'Bearer ' + token }
  });
  const data = await res.json();
  allCourses = data;
  renderCourses(data);
}

function renderCourses(list) {
  tbody.innerHTML = '';
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#777;">No courses found</td></tr>`;
    return;
  }
  list.forEach(addCourseRow);
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const code = document.getElementById('code').value.trim();
  const title = document.getElementById('title').value.trim();
  const units = parseInt(document.getElementById('units').value.trim());

  const payload = { code, title, units };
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
    message.textContent = editMode ? 'Course updated!' : 'Course added!';
    form.reset();
    editMode = false;
    editingId = null;
    form.querySelector('button').textContent = 'Add Course';
    loadCourses();
  } else {
    message.style.color = 'red';
    message.textContent = result.message || 'Error saving course';
  }
});

function addCourseRow(course) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>${course.code}</td>
    <td>${course.title}</td>
    <td>${course.units}</td>
    <td>
      <span class="action-btn" onclick="editCourse('${course._id}')">Edit</span> |
      <span class="action-btn" onclick="deleteCourse('${course._id}')">Delete</span>
    </td>
  `;
  tbody.appendChild(tr);
}

async function editCourse(id) {
  const c = allCourses.find(x => x._id === id);
  if (!c) return alert('Course not found');

  document.getElementById('code').value = c.code;
  document.getElementById('title').value = c.title;
  document.getElementById('units').value = c.units;

  editMode = true;
  editingId = id;
  form.querySelector('button').textContent = 'Update Course';
  message.textContent = 'Editing course...';
  message.style.color = 'blue';
}

async function deleteCourse(id) {
  if (!confirm('Are you sure you want to delete this course?')) return;
  const res = await fetch(API_URL + '/' + id, {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + token }
  });

  const result = await res.json();
  if (res.ok) {
    message.style.color = 'green';
    message.textContent = 'Course deleted.';
    loadCourses();
  } else {
    message.style.color = 'red';
    message.textContent = result.message || 'Error deleting course';
  }
}

searchInput.addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  const filtered = allCourses.filter(c =>
    c.code.toLowerCase().includes(q) ||
    c.title.toLowerCase().includes(q)
  );
  renderCourses(filtered);
});

loadCourses();
