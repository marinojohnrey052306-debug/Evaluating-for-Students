// System Data State (Initial Class Sections & Students)
let sectionsData = {
  "BSIT 1A": [
    { id: 1, name: "Juan Dela Cruz", quizzes: 88, assignments: 92, exam: 85 },
    { id: 2, name: "Maria Clara", quizzes: 95, assignments: 98, exam: 94 }
  ],
  "BSOA 2B": [
    { id: 3, name: "Pedro Penduko", quizzes: 60, assignments: 55, exam: 50 },
    { id: 4, name: "Jose Rizal", quizzes: 75, assignments: 70, exam: 75 }
  ]
};

let isAuthenticated = false;

// Login Handler
document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const pass = document.getElementById('admin-pass').value;

  if (pass === 'admin') {
    isAuthenticated = true;
    document.getElementById('login-section').classList.remove('active');
    document.getElementById('dashboard-section').classList.add('active');
    document.getElementById('nav-user-controls').style.display = 'block';
    renderAllSections();
  } else {
    const alert = document.getElementById('login-alert');
    alert.innerText = 'Incorrect password! (Use "admin")';
    alert.style.display = 'block';
  }
});

function logoutAdmin() {
  isAuthenticated = false;
  document.getElementById('dashboard-section').classList.remove('active');
  document.getElementById('login-section').classList.add('active');
  document.getElementById('nav-user-controls').style.display = 'none';
  document.getElementById('admin-pass').value = '';
}

// Dynamic Grade Calculation (30% Quizzes, 20% Assignments, 50% Final Exam)
// PASSING SCORE THRESHOLD: 75%
function calculateGrade(quizzes, assignments, exam) {
  const q = parseFloat(quizzes) || 0;
  const a = parseFloat(assignments) || 0;
  const e = parseFloat(exam) || 0;

  const finalScore = (q * 0.3) + (a * 0.2) + (e * 0.5);
  let letterGrade = 'F';
  
  if (finalScore >= 90) letterGrade = 'A';
  else if (finalScore >= 80) letterGrade = 'B';
  else if (finalScore >= 75) letterGrade = 'C';
  else if (finalScore >= 60) letterGrade = 'D';

  // 75 PASSING SCORE RULE
  const status = finalScore >= 75 ? 'PASS' : 'FAIL';

  return {
    score: finalScore.toFixed(1),
    letter: letterGrade,
    status: status
  };
}

// Render All Active Class Sections
function renderAllSections() {
  const wrapper = document.getElementById('sections-wrapper');
  wrapper.innerHTML = '';

  const sectionKeys = Object.keys(sectionsData);

  if (sectionKeys.length === 0) {
    wrapper.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 2rem;">Walang aktibong class section. Gumawa ng bago sa ibaba.</p>`;
    return;
  }

  sectionKeys.sort().forEach(secName => {
    const secCard = document.createElement('div');
    secCard.className = 'section-card';

    const students = sectionsData[secName];

    let tableRowsHtml = '';
    if (students.length === 0) {
      tableRowsHtml = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted);">No students enrolled in this section.</td></tr>`;
    } else {
      students.forEach((s) => {
        const evalRes = calculateGrade(s.quizzes, s.assignments, s.exam);
        const badgeClass = evalRes.status === 'PASS' ? 'badge-pass' : 'badge-fail';

        tableRowsHtml += `
          <tr id="row-${secName.replace(/\s+/g, '_')}-${s.id}">
            <td><strong>${escapeHtml(s.name)}</strong></td>
            <td>
              <input type="number" class="score-input" min="0" max="100" value="${s.quizzes}" 
                oninput="updateStudentGrade('${secName}', ${s.id}, 'quizzes', this.value)">
            </td>
            <td>
              <input type="number" class="score-input" min="0" max="100" value="${s.assignments}" 
                oninput="updateStudentGrade('${secName}', ${s.id}, 'assignments', this.value)">
            </td>
            <td>
              <input type="number" class="score-input" min="0" max="100" value="${s.exam}" 
                oninput="updateStudentGrade('${secName}', ${s.id}, 'exam', this.value)">
            </td>
            <td><strong class="final-score">${evalRes.score}%</strong></td>
            <td><span class="letter-grade">${evalRes.letter}</span></td>
            <td><span class="badge ${badgeClass} status-badge">${evalRes.status}</span></td>
            <td><button class="btn btn-danger" onclick="deleteStudent('${secName}', ${s.id})">Delete Student</button></td>
          </tr>
        `;
      });
    }

    secCard.innerHTML = `
      <div class="section-header">
        <div>
          <span class="section-badge">${secName}</span>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button class="btn btn-outline" onclick="toggleAddBox('${secName}')">+ Add Student</button>
          <button class="btn btn-danger" onclick="deleteSection('${secName}')">🗑️ Delete Section</button>
        </div>
      </div>

      <!-- Add Student Form inside Section -->
      <div class="add-student-box" id="add-box-${secName.replace(/\s+/g, '_')}">
        <h4 style="margin-bottom: 0.75rem; color: #93c5fd;">Add Student to ${secName}</h4>
        <div class="form-grid">
          <div class="form-group" style="grid-column: span 2;">
            <label>Student Full Name</label>
            <input type="text" id="name-in-${secName.replace(/\s+/g, '_')}" placeholder="e.g., Juan Dela Cruz">
          </div>
          <div class="form-group">
            <label>Quizzes (30%)</label>
            <input type="number" id="q-in-${secName.replace(/\s+/g, '_')}" min="0" max="100" placeholder="0-100">
          </div>
          <div class="form-group">
            <label>Assignments (20%)</label>
            <input type="number" id="a-in-${secName.replace(/\s+/g, '_')}" min="0" max="100" placeholder="0-100">
          </div>
          <div class="form-group">
            <label>Final Exam (50%)</label>
            <input type="number" id="e-in-${secName.replace(/\s+/g, '_')}" min="0" max="100" placeholder="0-100">
          </div>
        </div>
        <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
          <button class="btn btn-outline" onclick="toggleAddBox('${secName}')">Cancel</button>
          <button class="btn btn-success" onclick="saveNewStudent('${secName}')">Save Student</button>
        </div>
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Quizzes (30%)</th>
              <th>Assignments (20%)</th>
              <th>Final Exam (50%)</th>
              <th>Final Score</th>
              <th>Grade</th>
              <th>Status (Min. 75%)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="tbody-${secName.replace(/\s+/g, '_')}">
            ${tableRowsHtml}
          </tbody>
        </table>
      </div>
    `;

    wrapper.appendChild(secCard);
  });
}

// Real-Time Inline Grade Updater
function updateStudentGrade(secName, studentId, field, val) {
  const student = sectionsData[secName].find(s => s.id === studentId);
  if (!student) return;

  student[field] = parseFloat(val) || 0;

  // Re-calculate
  const res = calculateGrade(student.quizzes, student.assignments, student.exam);

  // Update DOM Row Real-Time
  const rowId = `row-${secName.replace(/\s+/g, '_')}-${studentId}`;
  const tr = document.getElementById(rowId);
  if (tr) {
    tr.querySelector('.final-score').innerText = `${res.score}%`;
    tr.querySelector('.letter-grade').innerText = res.letter;

    const badge = tr.querySelector('.status-badge');
    badge.innerText = res.status;
    badge.className = `badge status-badge ${res.status === 'PASS' ? 'badge-pass' : 'badge-fail'}`;
  }
}

// Create New Section Form Event Handler (Sa Baba)
document.getElementById('create-section-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const course = document.getElementById('new-course').value;
  const year = document.getElementById('new-year').value;
  const section = document.getElementById('new-section').value;

  const classCode = `${course} ${year}${section}`;

  if (sectionsData[classCode]) {
    alert(`Ang section na "${classCode}" ay umiiral na!`);
    return;
  }

  sectionsData[classCode] = [];
  renderAllSections();

  // Scroll smoothly to the newly created section
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
});

// Delete Entire Section
function deleteSection(secName) {
  const confirmDelete = confirm(`Sigurado ka bang gusto mong tanggalin ang buong section na "${secName}"?`);
  if (confirmDelete) {
    delete sectionsData[secName];
    renderAllSections();
  }
}

// Toggle Add Student Form Box inside Section
function toggleAddBox(secName) {
  const box = document.getElementById(`add-box-${secName.replace(/\s+/g, '_')}`);
  if (box) {
    box.classList.toggle('active');
  }
}

// Save New Student to Section
function saveNewStudent(secName) {
  const cleanSec = secName.replace(/\s+/g, '_');
  const nameInput = document.getElementById(`name-in-${cleanSec}`);
  const qInput = document.getElementById(`q-in-${cleanSec}`);
  const aInput = document.getElementById(`a-in-${cleanSec}`);
  const eInput = document.getElementById(`e-in-${cleanSec}`);

  const name = nameInput.value.trim();
  if (!name) {
    alert("Please enter a student name.");
    return;
  }

  const quizzes = parseFloat(qInput.value) || 0;
  const assignments = parseFloat(aInput.value) || 0;
  const exam = parseFloat(eInput.value) || 0;

  sectionsData[secName].push({
    id: Date.now(),
    name,
    quizzes,
    assignments,
    exam
  });

  renderAllSections();
}

// Delete Student
function deleteStudent(secName, studentId) {
  sectionsData[secName] = sectionsData[secName].filter(s => s.id !== studentId);
  renderAllSections();
}

// CSV Export Functionality
function exportToCSV() {
  const allRows = [];
  const headers = ["Class Section", "Student Name", "Quizzes (30%)", "Assignments (20%)", "Final Exam (50%)", "Final Score (%)", "Letter Grade", "Status (Pass >= 75%)"];

  Object.keys(sectionsData).forEach(secName => {
    sectionsData[secName].forEach(s => {
      const res = calculateGrade(s.quizzes, s.assignments, s.exam);
      allRows.push([
        secName,
        `"${s.name.replace(/"/g, '""')}"`,
        s.quizzes,
        s.assignments,
        s.exam,
        `${res.score}%`,
        res.letter,
        res.status
      ]);
    });
  });

  if (allRows.length === 0) {
    alert("No evaluation records available to export.");
    return;
  }

  const csvContent = "data:text/csv;charset=utf-8," 
    + [headers.join(","), ...allRows.map(e => e.join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `All_Sections_Evaluations_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link);

  link.click();
  document.body.removeChild(link);
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
