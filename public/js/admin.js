// public/js/admin.js
// Handles admin.html behavior: navigation, CRUD actions, generate download

const adminInit = () => {
  // user area
  const user = authGetUser();
  document.getElementById('userArea').innerHTML = `
    <span style="margin-right:12px">Signed in as <strong>${user?.name || 'Staff'}</strong></span>
    <button class="btn-ghost" id="logoutBtn">Sign out</button>
  `;
  document.getElementById('logoutBtn').addEventListener('click', authLogout);

async function populateDropdowns() {
  try {
    // Students
    const students = await apiGet('/students');
    const studentSelect = document.getElementById('gStudentId');
    studentSelect.innerHTML = '<option value="">-- Select Student --</option>';
    students.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s._id;
      opt.textContent = `${s.name} (${s.matricNo})`;
      studentSelect.appendChild(opt);
    });
    studentSelect.addEventListener('change', (e) => {
      const id = e.target.value;
      loadGradesForStudent(id);
    });


    // Courses
    const courses = await apiGet('/courses');
    const courseSelect = document.getElementById('gCourseId');
    courseSelect.innerHTML = '<option value="">-- Select Course --</option>';
    courses.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c._id;
      opt.textContent = `${c.code} - ${c.title}`;
      courseSelect.appendChild(opt);
    });
  } catch (err) {
    showToast('⚠ Failed to load students/courses', 'error');
    console.error(err);
  }
}

async function loadGradesForStudent(studentId) {
  try {
    const out = document.getElementById('studentGrades');
    if (!out) {
      console.error('❌ Missing #studentGrades element in HTML');
      return;
    }

    const grades = await apiGet('/grades/student/' + studentId);
    out.innerHTML = '';

    if (!grades || grades.length === 0) {
      out.innerHTML = '<div class="muted">No grades found</div>';
      return;
    }

    let totalPoints = 0;
    let totalUnits = 0;

    const table = document.createElement('table');
    table.className = 'table';
    table.innerHTML = `<thead><tr><th>Course</th><th>Score</th><th>Grade</th></tr></thead>`;
    const tbody = document.createElement('tbody');

    grades.forEach(g => {
      const course = g.course || {};
      const unit = course.unit || 0;
      const grade = g.grade;

      let point = 0;
      if (grade === 'A') point = 5;
      else if (grade === 'B') point = 4;
      else if (grade === 'C') point = 3;
      else if (grade === 'D') point = 2;
      else if (grade === 'E') point = 1;
      else point = 0;

      totalPoints += point * unit;
      totalUnits += unit;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${course.code || ''} - ${course.title || ''}</td>
        <td>${g.score}</td>
        <td>${g.grade}</td>
      `;
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    out.appendChild(table);

    if (totalUnits > 0) {
      const gpa = (totalPoints / totalUnits).toFixed(2);
      const summary = document.createElement('h3');
      summary.textContent = `GPA: ${gpa}`;
      out.appendChild(summary);
    }
  } catch (err) {
    showToast('Failed to load grades', 'error');
    console.error(err);
  }
}

async function loadRequests() {
  try {
    const requests = await apiGet('/requests');
    if (!requests.length) {
      requestsList.innerHTML = '<p>No transcript requests yet.</p>';
      return;
    }
    requestsList.innerHTML = `
      <table class="table">
        <tr><th>Student</th><th>Matric</th><th>Status</th><th>Created</th></tr>
        ${requests.map(r => `
          <tr>
            <td>${r.student?.name || 'N/A'}</td>
            <td>${r.student?.matricNo || 'N/A'}</td>
            <td>${r.status}</td>
            <td>${new Date(r.createdAt).toLocaleString()}</td>
          </tr>
        `).join('')}
      </table>
    `;
  } catch (err) {
    requestsList.innerHTML = 'Failed to load requests.';
  }
}

// tabs navigation (cleaner switch version)
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    // remove active state from all buttons
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const tabName = btn.getAttribute('data-tab');

    // hide all tabs
    document.querySelectorAll('.tab').forEach(tab => tab.classList.add('hidden'));

    // show selected tab
    document.getElementById('tab-' + tabName).classList.remove('hidden');

    // load tab content
    switch (tabName) {
      case 'dashboard':
        loadDashboard();
        break;
      case 'students':
        loadStudents();
        break;
      case 'courses':
        loadCourses();
        break;
      case 'grades':
        populateDropdowns(); // refresh dropdowns for grade form
        break;
      case 'requests':
        loadRequests();
        break;
      case 'generate':
        // optional: if you want to refresh something for generate tab later
        console.log('Generate tab opened');
        break;
      default:
        console.warn('Unknown tab:', tabName);
    }
  });
});

  // create student
  document.getElementById('studentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      matricNo: el('matric').value.trim(),
      name: el('sname').value.trim(),
      program: el('program').value.trim()
    };
    try {
      await apiPost('/students', body);
      showToast('✅ Student created successfully', 'success');
      e.target.reset();
      loadStudents();
    } catch (err) {
      showToast(err.message || 'Failed to create student', 'error');
      console.error(err);
    }
  });

  // create course
  document.getElementById('courseForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      code: el('courseCode').value.trim(),
      title: el('courseTitle').value.trim(),
      unit: Number(el('courseUnit').value || 3)
    };
    try {
      await apiPost('/courses', body);
      showToast('📘 Course created successfully', 'success');
      e.target.reset();
      loadCourses();
    } catch (err) {
      showToast(err.message || 'Failed to create course', 'error');
      console.error(err);
    }
  });

  // submit grade
  document.getElementById('gradeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      studentId: el('gStudentId').value.trim(),
      courseId: el('gCourseId').value.trim(),
      session: el('gSession').value.trim(),
      score: Number(el('gScore').value)
    };
    try {
      await apiPost('/grades', body);
      showToast('📝 Grade saved successfully', 'success');
      loadGradesForStudent(body.studentId);
      e.target.reset();
    } catch (err) {
      showToast(err.message || 'Failed to save grade', 'error');
      console.error(err);
    }
  });

  // create transcript request
document.getElementById('requestForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = { studentMatric: el('reqStudentId').value.trim() }; // ✅ changed key name
  try {
    const r = await apiPost('/requests', body);
    showToast(`📄 Request created successfully!`, 'success');
    e.target.reset();
    loadRequests();
  } catch (err) {
    showToast(err.message || 'Failed to create request', 'error');
    console.error(err);
  }
});

  // Generate Transcript
document.getElementById('generateBtn').addEventListener('click', async (e) => {
  e.preventDefault();
  const matricNo = document.getElementById('generateMatric').value.trim();
  if (!matricNo) return alert('Please enter a matric number');

  try {
    const blob = await apiDownloadPdf('/transcripts/generate', { matricNo });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript_${matricNo}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
    document.getElementById('generateResult').textContent = 'Transcript downloaded successfully.';
  } catch (err) {
    console.error(err);
    alert('Failed to generate transcript: ' + err.message);
  }
});


  // initial load
  loadDashboard();
  loadStudents();
  loadCourses();
  loadRequests();
};

// helpers
function el(id) { return document.getElementById(id); }

async function loadDashboard() {
  try {
    const info = await apiGet('/admin/dashboard');
    const stats = [
      { title: 'Students', value: info.students },
      { title: 'Pending Requests', value: info.requestsPending },
      { title: 'Recent Actions', value: (info.recentActions || []).length }
    ];
    const container = el('dashboardStats');
    container.innerHTML = '';
    stats.forEach(s => {
      const d = document.createElement('div');
      d.className = 'stat card';
      d.innerHTML = `<div class="small">${s.title}</div>
        <div style="font-size:20px;font-weight:700">${s.value}</div>`;
      container.appendChild(d);
    });

    // audit list
    const auditEl = el('auditList');
    auditEl.innerHTML = '';
    (info.recentActions || []).forEach(a => {
      const who = a.user ? (a.user.name || a.user.email) : 'System';
      const p = document.createElement('div');
      p.className = 'card small';
      p.style.marginBottom = '8px';
      p.innerHTML = `<div><strong>${who}</strong> — ${a.action}</div>
                     <div class="muted small">${new Date(a.createdAt).toLocaleString()}</div>`;
      auditEl.appendChild(p);
    });
  } catch (err) {
    showToast('Failed to load dashboard', 'error');
    console.error(err);
  }
}

async function loadStudents() {
  try {
    const students = await apiGet('/students');
    const out = el('studentsList');
    if (!students || students.length === 0)
      return out.innerHTML = '<div class="muted">No students yet</div>';

    const table = document.createElement('table');
    table.className = 'table';
    table.innerHTML = `<thead><tr><th>Matric</th><th>Name</th><th>Program</th><th>Actions</th></tr></thead>`;
    const tbody = document.createElement('tbody');
    students.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${s.matricNo || ''}</td>
        <td>${s.name}</td>
        <td>${s.program || ''}</td>
        <td>
          <button class="btn" onclick="viewStudent('${s._id}')">View</button>
          <button class="btn ghost" onclick="delItem('/students/${s._id}', loadStudents)">Delete</button>
        </td>`;
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    out.innerHTML = '';
    out.appendChild(table);
  } catch (err) {
    showToast('Failed to load students', 'error');
    console.error(err);
  }
}

async function loadCourses() {
  try {
    const courses = await apiGet('/courses');
    const out = el('coursesList');
    if (!courses || courses.length === 0)
      return out.innerHTML = '<div class="muted">No courses yet</div>';

    const table = document.createElement('table');
    table.className = 'table';
    table.innerHTML = `<thead><tr><th>Code</th><th>Title</th><th>Unit</th><th>Actions</th></tr></thead>`;
    const tbody = document.createElement('tbody');
    courses.forEach(c => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${c.code}</td>
        <td>${c.title}</td>
        <td>${c.unit}</td>
        <td><button class="btn ghost" onclick="delItem('/courses/${c._id}', loadCourses)">Delete</button></td>`;
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    out.innerHTML = '';
    out.appendChild(table);
  } catch (err) {
    showToast('Failed to load courses', 'error');
    console.error(err);
  }
}

async function loadRequests() {
  try {
    const requests = await apiGet('/requests');
    const out = el('requestsList');
    if (!requests || requests.length === 0)
      return out.innerHTML = '<div class="muted">No requests yet</div>';

    const table = document.createElement('table');
    table.className = 'table';
    table.innerHTML = `<thead><tr><th>Student</th><th>Requested by</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>`;
    const tbody = document.createElement('tbody');
    requests.forEach(r => {
      const student = r.student ? `${r.student.name} (${r.student.matricNo || ''})` : '—';
      const by = r.requestedBy ? (r.requestedBy.name || r.requestedBy.email) : '—';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${student}</td>
        <td>${by}</td>
        <td>${r.status}</td>
        <td>${new Date(r.createdAt).toLocaleString()}</td>
        <td>
          <button class="btn" onclick="generateFromRequest('${r._id}')">Generate</button>
          <button class="btn ghost" onclick="delItem('/requests/${r._id}', loadRequests)">Delete</button>
        </td>`;
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    out.innerHTML = '';
    out.appendChild(table);
  } catch (err) {
    showToast('Failed to load requests', 'error');
    console.error(err);
  }
}

async function viewStudent(id) {
  try {
    const s = await apiGet('/students/' + id);
    const grades = await apiGet('/grades/student/' + id);
    const w = window.open('', '_blank', 'width=800,height=600');
    let html = `<h2>${s.name} (${s.matricNo || ''})</h2><p>${s.program || ''}</p>`;
    html += '<h3>Grades</h3>';
    if (!grades || grades.length === 0) html += '<div class="muted">No grades</div>';
    else {
      html += '<table style="width:100%;border-collapse:collapse"><thead><tr><th>Course</th><th>Score</th><th>Grade</th></tr></thead><tbody>';
      grades.forEach(g => {
        const course = g.course || {};
        html += `<tr><td>${course.code || ''} - ${course.title || ''}</td><td>${g.score}</td><td>${g.grade}</td></tr>`;
      });
      html += '</tbody></table>';
    }
    w.document.body.innerHTML = '<div style="font-family:Inter,sans-serif;padding:16px">' + html + '</div>';
  } catch (err) {
    showToast('Failed to view student details', 'error');
    console.error(err);
  }
}

async function generateFromRequest(requestId) {
  try {
    const blob = await apiDownloadPdf('/transcripts/generate', { requestId });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript_${requestId}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Transcript downloaded', 'success');
    loadRequests();
  } catch (err) {
    showToast(err.message || 'Failed to generate transcript', 'error');
    console.error(err);
  }
}

async function delItem(path, after) {
  if (!confirm('Delete this record?')) return;
  try {
    await apiDelete(path);
    showToast('Deleted successfully', 'success');
    if (after) after();
  } catch (err) {
    showToast(err.message || 'Failed to delete', 'error');
    console.error(err);
  }
}

// Toast helper
function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toastContainer');
  if (!container) return alert(message);

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
document.getElementById('generateTranscriptBtn').addEventListener('click', async () => {
  const matric = document.getElementById('transcriptMatric').value.trim();
  if (!matric) return alert('Please enter a matric number');

  try {
    const blob = await apiDownloadPdf('/transcripts/generate', { matricNo: matric });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript_${matric}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    alert('Failed to generate transcript: ' + err.message);
  }
});
