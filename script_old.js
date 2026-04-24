// HR MANAGEMENT PLATFORM - BACKEND INTEGRATION VERSION

// API Base URL - automatically detects if served by backend or opened directly
const API_BASE = (window.location.protocol === 'file:') ?
  'http://localhost:3001/api' : // When opened as file://, use localhost
  window.location.protocol + '//' + window.location.hostname + ':3001/api'; // When served by backend

// Global state (for caching and UI state)
let currentEmployees = [];
let currentEvaluations = [];
let currentDecisions = [];
let importedData = null;

// Initialize application
document.addEventListener('DOMContentLoaded', function () {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Load initial data from API
  loadInitialData();

  // Setup event handlers
  setupEmployeeSearch();
  setupEvaluationFilters();
  setupDecisionFilters();
  setupModal();
  setupCsvImport();
});

// API Helper Functions
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  console.log(`🌐 API Request: ${url}`);

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  try {
    const response = await fetch(url, config);
    console.log(`📥 API Response status: ${response.status} for ${endpoint}`);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    console.log(`✅ API Success: ${endpoint} returned ${Array.isArray(data) ? data.length : 'object'} items`);
    return data;
  } catch (error) {
    console.error(`❌ API Error (${endpoint}):`, error);
    throw error;
  }
}

// Load initial data from backend
async function loadInitialData() {
  console.log('🚀 Starting to load initial data...');
  console.log('📡 API_BASE:', API_BASE);

  try {
    showLoading();
    console.log('⏳ Showing loading indicators...');

    // Load all data in parallel
    console.log('📊 Fetching data from API...');
    const [employees, evaluations, decisions] = await Promise.all([
      apiRequest('/employees'),
      apiRequest('/evaluations'),
      apiRequest('/decisions')
    ]);

    console.log('✅ Data loaded successfully:', {
      employees: employees.length,
      evaluations: evaluations.length,
      decisions: decisions.length
    });

    currentEmployees = employees;
    currentEvaluations = evaluations;
    currentDecisions = decisions;

    // Render all sections
    console.log('🎨 Rendering UI...');
    renderEmployees(currentEmployees);
    renderEvaluations(currentEvaluations);
    renderDecisions(currentDecisions);
    renderAnalytics();

    hideLoading();
    console.log('🎉 Application loaded successfully!');
  } catch (error) {
    console.error('❌ Failed to load initial data:', error);
    showError('Failed to connect to backend server. Please make sure the backend is running (npm start) and access the application at http://localhost:3001');
    hideLoading();
  } catch (error) {
    console.error('Failed to load initial data:', error);
    showError('Failed to connect to backend server. Please make sure the backend is running (npm start) and access the application at http://localhost:3001');
    hideLoading();

    // Show helpful message in the UI
    const container = document.querySelector('.container');
    if (container) {
      const errorDiv = document.createElement('div');
      errorDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #ffebee;
        border: 2px solid #f44336;
        border-radius: 8px;
        padding: 2rem;
        text-align: center;
        z-index: 10000;
        max-width: 500px;
      `;
      errorDiv.innerHTML = `
        <h2 style="color: #d32f2f; margin-bottom: 1rem;">🔌 Backend Connection Failed</h2>
        <p style="margin-bottom: 1rem;">The HR Management Platform requires a backend server to function.</p>
        <div style="background: #f5f5f5; padding: 1rem; border-radius: 4px; margin-bottom: 1rem;">
          <strong>Solution:</strong><br>
          1. Open command prompt/terminal<br>
          2. Run: <code style="background: #e0e0e0; padding: 2px 4px; border-radius: 2px;">npm start</code><br>
          3. Visit: <strong>http://localhost:3001</strong>
        </div>
        <button onclick="window.location.reload()" style="background: #2196F3; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer;">Retry Connection</button>
      `;
      container.appendChild(errorDiv);
    }
  }
}

// Loading and Error Handling
function showLoading() {
  // Add loading indicators to main sections
  const sections = ['employees', 'evaluations', 'decisions', 'analytics'];
  sections.forEach(section => {
    const el = document.getElementById(section);
    if (el) {
      el.style.opacity = '0.5';
      el.style.pointerEvents = 'none';
    }
  });
}

function hideLoading() {
  const sections = ['employees', 'evaluations', 'decisions', 'analytics'];
  sections.forEach(section => {
    const el = document.getElementById(section);
    if (el) {
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
    }
  });
}

function showError(message) {
  // Simple error display - could be enhanced with a toast notification
  alert(`Error: ${message}`);
}

// Employee Management Functions
async function renderEmployees(employeeList = currentEmployees) {
  const container = document.getElementById('employee-tbody');
  if (!container) return;

  if (employeeList.length === 0) {
    container.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem;">No employees found</td></tr>';
    return;
  }

  container.innerHTML = employeeList.map(emp => {
    const scorePercentage = (emp.score / 10) * 100;
    const scoreColor = emp.score >= 8 ? '#28a745' : emp.score >= 7 ? '#ffc107' : '#dc3545';

    return `
      <tr>
        <td>${emp.name}</td>
        <td>${emp.department}</td>
        <td>${emp.position}</td>
        <td>${emp.email}</td>
        <td>
          <div class="score-bar">
            <div class="score-fill" style="width: ${scorePercentage}%; background-color: ${scoreColor};">
              ${emp.score.toFixed(1)}
            </div>
          </div>
        </td>
        <td><span class="status-badge ${emp.status.toLowerCase()}">${emp.status}</span></td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="editEmployee(${emp.id})">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteEmployee(${emp.id})">Delete</button>
        </td>
      </tr>
    `;
  }).join('');

  updateMetrics();
}

async function editEmployee(id) {
  try {
    const employee = await apiRequest(`/employees/${id}`);
    if (!employee) return;

    // Populate modal form
    document.getElementById('emp-name').value = employee.name;
    document.getElementById('emp-dept').value = employee.department;
    document.getElementById('emp-position').value = employee.position;
    document.getElementById('emp-email').value = employee.email;
    document.getElementById('emp-score').value = employee.score;
    document.getElementById('emp-status').value = employee.status;

    // Store ID for update
    document.getElementById('employee-form').dataset.employeeId = id;

    // Show modal
    document.getElementById('employee-modal').style.display = 'flex';
  } catch (error) {
    showError('Failed to load employee details');
  }
}

async function deleteEmployee(id) {
  if (!confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
    return;
  }

  try {
    await apiRequest(`/employees/${id}`, { method: 'DELETE' });

    // Reload data
    await loadInitialData();
    showSuccess('Employee deleted successfully');
  } catch (error) {
    showError('Failed to delete employee');
  }
}

function showSuccess(message) {
  // Simple success message - could be enhanced
  alert(message);
}

// Employee Search
function setupEmployeeSearch() {
  const searchBtn = document.getElementById('search-btn');
  const searchInput = document.getElementById('search-input');

  if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', () => filterEmployees());
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') filterEmployees();
    });
  }
}

function filterEmployees() {
  const searchTerm = document.getElementById('search-input').value.toLowerCase().trim();

  if (!searchTerm) {
    renderEmployees(currentEmployees);
    return;
  }

  const filtered = currentEmployees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm) ||
    emp.department.toLowerCase().includes(searchTerm) ||
    emp.position.toLowerCase().includes(searchTerm) ||
    emp.email.toLowerCase().includes(searchTerm)
  );

  renderEmployees(filtered);
}

// Evaluation Functions
async function renderEvaluations(evaluationList = currentEvaluations) {
  const container = document.getElementById('evaluation-table-body');
  if (!container) return;

  if (evaluationList.length === 0) {
    container.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 2rem;">No evaluations found</td></tr>';
    return;
  }

  container.innerHTML = evaluationList.map(eval => {
    const overall = ((eval.quality + eval.productivity + eval.communication + eval.leadership) / 4).toFixed(1);

    return `
      <tr>
        <td>${eval.employee_name}</td>
        <td>${eval.period}</td>
        <td><div class="score-bar"><div class="score-fill" style="width: ${(eval.quality/10)*100}%">${eval.quality}</div></div></td>
        <td><div class="score-bar"><div class="score-fill" style="width: ${(eval.productivity/10)*100}%">${eval.productivity}</div></div></td>
        <td><div class="score-bar"><div class="score-fill" style="width: ${(eval.communication/10)*100}%">${eval.communication}</div></div></td>
        <td><div class="score-bar"><div class="score-fill" style="width: ${(eval.leadership/10)*100}%">${eval.leadership}</div></div></td>
        <td>${overall}</td>
        <td><span class="status-badge ${eval.status.toLowerCase()}">${eval.status}</span></td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="viewEvaluation(${eval.id})">View</button>
          <button class="btn btn-sm btn-primary" onclick="exportEvaluation(${eval.id})">Export</button>
        </td>
      </tr>
    `;
  }).join('');
}

function setupEvaluationFilters() {
  const deptFilter = document.getElementById('eval-dept-filter');
  const periodFilter = document.getElementById('eval-period-filter');

  if (deptFilter) {
    deptFilter.addEventListener('change', () => filterEvaluations());
  }

  if (periodFilter) {
    periodFilter.addEventListener('change', () => filterEvaluations());
  }
}

async function filterEvaluations() {
  const dept = document.getElementById('eval-dept-filter').value;
  const period = document.getElementById('eval-period-filter').value;

  try {
    const params = new URLSearchParams();
    if (dept && dept !== 'All') params.append('department', dept);
    if (period && period !== 'All') params.append('period', period);

    const evaluations = await apiRequest(`/evaluations?${params}`);
    currentEvaluations = evaluations;
    renderEvaluations(evaluations);
  } catch (error) {
    showError('Failed to filter evaluations');
  }
}

async function exportEvaluation(id) {
  try {
    const evaluation = currentEvaluations.find(e => e.id === id);
    if (!evaluation) return;

    const csvContent = [
      'Employee,Period,Quality,Productivity,Communication,Leadership,Overall',
      `${evaluation.employee_name},${evaluation.period},${evaluation.quality},${evaluation.productivity},${evaluation.communication},${evaluation.leadership},${((evaluation.quality + evaluation.productivity + evaluation.communication + evaluation.leadership) / 4).toFixed(1)}`
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evaluation_${evaluation.employee_name.replace(/\s+/g, '_')}_${evaluation.period}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    showError('Failed to export evaluation');
  }
}

function viewEvaluation(id) {
  // Could implement a detailed view modal
  alert('Detailed evaluation view - feature coming soon!');
}

// Decision Functions
async function renderDecisions(decisionList = currentDecisions) {
  const container = document.getElementById('decision-table-body');
  if (!container) return;

  if (decisionList.length === 0) {
    container.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 2rem;">No decisions found</td></tr>';
    return;
  }

  container.innerHTML = decisionList.map(dec => `
    <tr>
      <td>${dec.employee}</td>
      <td>${dec.dept}</td>
      <td>${dec.role}</td>
      <td>${dec.avgScore.toFixed(1)}</td>
      <td>${dec.recommendation}</td>
      <td>${dec.justification}</td>
      <td><span class="priority-badge ${dec.priority.toLowerCase()}">${dec.priority}</span></td>
      <td>
        <select onchange="makeDecision(${dec.id}, this.value)" class="decision-select">
          <option value="">Choose Action</option>
          <option value="Approved" ${dec.decision === 'Approved' ? 'selected' : ''}>Approve</option>
          <option value="Pending" ${dec.decision === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Rejected" ${dec.decision === 'Rejected' ? 'selected' : ''}>Reject</option>
        </select>
      </td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="viewDecision(${dec.id})">View</button>
      </td>
    </tr>
  `).join('');

  updateMetrics();
}

function setupDecisionFilters() {
  const typeFilter = document.getElementById('decision-filter');

  if (typeFilter) {
    typeFilter.addEventListener('change', () => filterDecisions());
  }
}

async function filterDecisions() {
  const type = document.getElementById('decision-filter').value;

  try {
    const params = new URLSearchParams();
    if (type && type !== 'All') params.append('type', type);

    const decisions = await apiRequest(`/decisions?${params}`);
    currentDecisions = decisions;
    renderDecisions(decisions);
  } catch (error) {
    showError('Failed to filter decisions');
  }
}

async function makeDecision(id, decision) {
  if (!decision) return;

  try {
    await apiRequest(`/decisions/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ decision })
    });

    // Update local data
    const decisionItem = currentDecisions.find(d => d.id === id);
    if (decisionItem) {
      decisionItem.decision = decision;
    }

    updateMetrics();
    showSuccess(`Decision updated to: ${decision}`);
  } catch (error) {
    showError('Failed to update decision');
  }
}

function viewDecision(id) {
  const decision = currentDecisions.find(d => d.id === id);
  if (!decision) return;

  alert(`Decision Details:
Employee: ${decision.employee}
Recommendation: ${decision.recommendation}
Justification: ${decision.justification}
Current Status: ${decision.decision || 'Pending'}`);
}

// Analytics Functions
async function renderAnalytics() {
  try {
    const [chartData, deptData, topPerformers] = await Promise.all([
      apiRequest('/analytics/performance-chart'),
      apiRequest('/analytics/department-breakdown'),
      apiRequest('/analytics/top-performers')
    ]);

    renderPerformanceChart(chartData);
    renderDepartmentBreakdown(deptData);
    renderTopPerformers(topPerformers);
  } catch (error) {
    console.error('Failed to load analytics:', error);
  }
}

function renderPerformanceChart(chartData) {
  const container = document.getElementById('performance-chart');
  if (!container) return;

  if (chartData.length === 0) {
    container.innerHTML = '<p>No data available</p>';
    return;
  }

  const maxCount = Math.max(...chartData.map(d => d.count));

  container.innerHTML = chartData.map(item => {
    const percentage = ((item.count / currentEmployees.length) * 100).toFixed(1);
    const barWidth = maxCount > 0 ? (item.count / maxCount) * 100 : 0;

    return `
      <div class="chart-bar-item">
        <div class="chart-bar-label">${item.range}</div>
        <div class="chart-bar-container">
          <div class="chart-bar" style="width: ${barWidth}%"></div>
        </div>
        <div class="chart-bar-value">${item.count} (${percentage}%)</div>
      </div>
    `;
  }).join('');
}

function renderDepartmentBreakdown(deptData) {
  const container = document.getElementById('department-breakdown');
  if (!container) return;

  if (deptData.length === 0) {
    container.innerHTML = '<p>No department data</p>';
    return;
  }

  container.innerHTML = deptData.map(dept => `
    <div class="dept-item">
      <span class="dept-name">${dept.department}</span>
      <span class="dept-count">${dept.count}</span>
    </div>
  `).join('');
}

function renderTopPerformers(topPerformers) {
  const container = document.getElementById('top-performers');
  if (!container) return;

  if (topPerformers.length === 0) {
    container.innerHTML = '<p>No performance data</p>';
    return;
  }

  container.innerHTML = topPerformers.map((performer, index) => `
    <div class="performer-item">
      <span class="performer-rank">${index + 1}</span>
      <span class="performer-name">${performer.name}</span>
      <span class="performer-score">${performer.score.toFixed(1)}</span>
    </div>
  `).join('');
}

// Metrics Update
async function updateMetrics() {
  try {
    const metrics = await apiRequest('/analytics/metrics');

    document.getElementById('total-employees').textContent = metrics.totalEmployees;
    document.getElementById('avg-performance').textContent = metrics.avgPerformance.toFixed(1);
    document.getElementById('promotions-pending').textContent = metrics.promotionsPending;
    document.getElementById('pending-decisions').textContent = metrics.pendingDecisions;
  } catch (error) {
    console.error('Failed to update metrics:', error);
  }
}

// Modal Functions
function setupModal() {
  const modal = document.getElementById('employee-modal');
  const closeBtn = modal.querySelector('.close');
  const form = document.getElementById('employee-form');

  // Close modal when clicking the close button
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.style.display = 'none';
      form.reset();
      delete form.dataset.employeeId;
    });
  }

  // Close modal when clicking outside the modal content
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
      form.reset();
      delete form.dataset.employeeId;
    }
  });

  if (form) {
    form.addEventListener('submit', handleEmployeeSubmit);
  }

  // Add Employee button
  const addBtn = document.getElementById('add-employee');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      form.reset();
      delete form.dataset.employeeId;
      modal.style.display = 'flex';
    });
  }
}

async function handleEmployeeSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const employeeId = form.dataset.employeeId;

  const employeeData = {
    name: document.getElementById('emp-name').value,
    department: document.getElementById('emp-dept').value,
    position: document.getElementById('emp-position').value,
    email: document.getElementById('emp-email').value,
    score: parseFloat(document.getElementById('emp-score').value),
    status: document.getElementById('emp-status').value
  };

  try {
    if (employeeId) {
      // Update existing
      await apiRequest(`/employees/${employeeId}`, {
        method: 'PUT',
        body: JSON.stringify(employeeData)
      });
      showSuccess('Employee updated successfully');
    } else {
      // Create new
      await apiRequest('/employees', {
        method: 'POST',
        body: JSON.stringify(employeeData)
      });
      showSuccess('Employee created successfully');
    }

    // Close modal and reload data
    document.getElementById('employee-modal').style.display = 'none';
    form.reset();
    delete form.dataset.employeeId;

    await loadInitialData();
  } catch (error) {
    showError(error.message);
  }
}

// CSV Import Functions
function openCsvModal() {
  document.getElementById('csv-import-modal').style.display = 'flex';
}

function closeCsvModal() {
  document.getElementById('csv-import-modal').style.display = 'none';
  document.getElementById('csv-form').reset();
  document.getElementById('preview-table').innerHTML = '';
  importedData = null;
}

function setupCsvImport() {
  const modal = document.getElementById('csv-import-modal');
  const closeBtn = modal.querySelector('.modal-close');
  const fileInput = document.getElementById('csv-file-input');
  const uploadArea = document.getElementById('upload-area');
  const processBtn = document.getElementById('process-csv-btn');

  if (closeBtn) {
    closeBtn.addEventListener('click', closeCsvModal);
  }

  // Close modal when clicking outside the modal content
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeCsvModal();
    }
  });

  if (fileInput) {
    fileInput.addEventListener('change', handleFileSelect);
  }

  if (uploadArea) {
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });
    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('dragover');
    });
    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFileSelect({ target: { files } });
      }
    });
  }

  if (processBtn) {
    processBtn.addEventListener('click', handleCsvImport);
  }

  // Tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const tabName = this.getAttribute('onclick').match(/'([^']+)'/)[1];
      switchTab(tabName, this);
    });
  });
}

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const csv = e.target.result;
    importedData = parseCSV(csv);
    displayPreview(importedData);
    switchTab('import-preview');
  };
  reader.readAsText(file);
}

function parseCSV(csv) {
  const lines = csv.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    if (values.length === headers.length) {
      const row = {};
      headers.forEach((header, index) => {
        const value = values[index];
        // Convert numeric values
        if (['score', 'quality', 'productivity', 'communication', 'leadership'].includes(header)) {
          row[header] = parseFloat(value) || 0;
        } else {
          row[header] = value;
        }
      });
      data.push(row);
    }
  }

  return data;
}

function convertToCSV(data) {
  if (!data || !data.length) return '';

  const headers = Object.keys(data[0]);
  const csvRows = [];

  // Add headers
  csvRows.push(headers.join(','));

  // Add data rows
  data.forEach(row => {
    const values = headers.map(header => {
      const value = row[header];
      // Escape commas and quotes in values
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    });
    csvRows.push(values.join(','));
  });

  return csvRows.join('\n');
}

function displayPreview(data) {
  const container = document.getElementById('preview-content');
  if (!container || !data.length) return;

  const headers = Object.keys(data[0]);
  const previewData = data.slice(0, 10); // Show first 10 rows

  let html = `
    <table>
      <thead>
        <tr>
          ${headers.map(h => `<th>${h}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${previewData.map(row => `
          <tr>
            ${headers.map(h => `<td>${row[h]}</td>`).join('')}
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  if (data.length > 10) {
    html += `<p style="margin-top: 1rem; color: #666;">Showing first 10 of ${data.length} rows</p>`;
  }

  container.innerHTML = html;
}

async function handleCsvImport(e) {
  e.preventDefault();

  if (!importedData || !importedData.length) {
    showError('No data to import');
    return;
  }

  const importType = document.querySelector('input[name="import-type"]:checked').value;

  try {
    let formData = new FormData();
    // Convert importedData back to CSV for backend processing
    const csvContent = convertToCSV(importedData);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    formData.append('file', blob, 'import.csv');

    let result;
    if (importType === 'employees') {
      result = await apiRequest('/import/employees', {
        method: 'POST',
        body: formData
      });
    } else {
      result = await apiRequest('/import/evaluations', {
        method: 'POST',
        body: formData
      });
    }

    showSuccess(result.message || `Successfully imported ${importedData.length} records!`);
    closeCsvModal();
    await loadInitialData();
  } catch (error) {
    showError(error.message);
  }
}

function switchTab(tabName, button) {
  // Hide all tabs
  document.querySelectorAll('.import-tab').forEach(content => {
    content.classList.remove('active');
  });

  // Remove active class from all buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  // Show selected tab
  document.getElementById(tabName).classList.add('active');
  if (button) {
    button.classList.add('active');
  }
}

function downloadTemplate() {
  const importType = document.querySelector('input[name="import-type"]:checked').value;
  let template, filename;

  if (importType === 'employees') {
    template = 'name,department,position,email,score\nJohn Doe,IT,Developer,john@example.com,8.5\nJane Smith,HR,Manager,jane@example.com,7.9';
    filename = 'employees_template.csv';
  } else {
    template = 'employee,period,quality,productivity,communication,leadership\nJohn Doe,Q1-2026,8,8,9,8\nJane Smith,Q1-2026,8,7,8,7';
    filename = 'evaluations_template.csv';
  }

  const blob = new Blob([template], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}
  setupButtonListeners();
  setupCsvImport();
});

// ===== CSV IMPORT FUNCTIONALITY =====
function openCsvModal() {
  document.getElementById('csv-import-modal').style.display = 'block';
}

function closeCsvModal() {
  document.getElementById('csv-import-modal').style.display = 'none';
}

function setupCsvImport() {
  const uploadArea = document.getElementById('upload-area');
  const csvInput = document.getElementById('csv-file-input');
  const processBtn = document.getElementById('process-csv-btn');
  const csvModal = document.getElementById('csv-import-modal');

  // Click upload area to open file dialog
  uploadArea.addEventListener('click', () => csvInput.click());

  // Drag and drop
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--primary)';
    uploadArea.style.background = '#f0f4f8';
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = 'var(--border)';
    uploadArea.style.background = '#f9fbfc';
  });

  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--border)';
    uploadArea.style.background = '#f9fbfc';
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      csvInput.files = files;
      handleFileSelect(files[0]);
    }
  });

  csvInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  });

  processBtn.addEventListener('click', processCsvImport);

  // Modal close
  document.querySelectorAll('#csv-import-modal .modal-close').forEach(btn => {
    btn.addEventListener('click', closeCsvModal);
  });

  window.addEventListener('click', (e) => {
    if (e.target === csvModal) {
      closeCsvModal();
    }
  });
}

function handleFileSelect(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const csv = e.target.result;
    const data = parseCSV(csv);
    importedData = data;
    displayPreview(data);
  };
  reader.readAsText(file);
}

function parseCSV(csv) {
  const lines = csv.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '') continue;
    
    const obj = {};
    const values = lines[i].split(',').map(v => v.trim());
    headers.forEach((header, idx) => {
      const value = values[idx];
      // Try to parse as number if it looks like one
      obj[header] = isNaN(value) ? value : parseFloat(value);
    });
    data.push(obj);
  }
  return data;
}

function displayPreview(data) {
  const previewDiv = document.getElementById('preview-content');
  
  if (!data || data.length === 0) {
    previewDiv.innerHTML = '<p style="color: #d73a49;">No valid data found in CSV</p>';
    return;
  }

  const headers = Object.keys(data[0]);
  let html = `<table><thead><tr>`;
  
  headers.forEach(h => {
    html += `<th>${h}</th>`;
  });
  
  html += `</tr></thead><tbody>`;
  
  data.slice(0, 10).forEach(row => {
    html += `<tr>`;
    headers.forEach(h => {
      html += `<td>${row[h]}</td>`;
    });
    html += `</tr>`;
  });
  
  if (data.length > 10) {
    html += `<tr><td colspan="${headers.length}" style="text-align: center; color: #999;">... and ${data.length - 10} more rows</td></tr>`;
  }
  
  html += `</tbody></table>`;
  previewDiv.innerHTML = html;
}

function processCsvImport() {
  if (!importedData || importedData.length === 0) {
    alert('Please select a CSV file first');
    return;
  }

  const importType = document.querySelector('input[name="import-type"]:checked').value;
  
  try {
    if (importType === 'employees') {
      importEmployees(importedData);
    } else {
      importEvaluations(importedData);
    }
    alert(`Successfully imported ${importedData.length} records!`);
    closeCsvModal();
    renderEmployees(employees);
    renderEvaluations(evaluations);
    updateMetrics();
    renderAnalytics();
  } catch (error) {
    alert('Error importing data: ' + error.message);
  }
}

function importEmployees(data) {
  const maxId = Math.max(...employees.map(e => e.id), 0);
  let newCount = 0;

  data.forEach((row, idx) => {
    if (!row.name || !row.department) {
      throw new Error(`Row ${idx + 2}: Missing required fields (name, department)`);
    }

    const exists = employees.find(e => e.name.toLowerCase() === row.name.toLowerCase());
    
    if (!exists) {
      employees.push({
        id: maxId + newCount + 1,
        name: row.name,
        department: row.department,
        position: row.position || 'Employee',
        email: row.email || `${row.name.replace(/\s/g, '.').toLowerCase()}@company.com`,
        score: parseFloat(row.score) || 7.5,
        status: row.status || 'Active',
        hireDate: row.hireDate || new Date().toISOString().split('T')[0]
      });
      newCount++;
    }
  });

  // Auto-generate decisions and evaluations for new employees
  const newEmployees = employees.slice(-newCount);
  newEmployees.forEach(emp => {
    if (!evaluations.find(e => e.employee === emp.name)) {
      evaluations.push({
        id: Math.max(...evaluations.map(e => e.id), 0) + 1,
        employee: emp.name,
        period: 'Q1-2026',
        quality: Math.round(emp.score * 10) / 10,
        productivity: Math.round((emp.score - 0.2) * 10) / 10,
        communication: Math.round((emp.score - 0.1) * 10) / 10,
        leadership: Math.round((emp.score - 0.3) * 10) / 10,
        status: 'Completed'
      });
    }

    if (!decisions.find(d => d.employee === emp.name)) {
      const score = emp.score;
      let recommendation, type, priority;

      if (score >= 8.5) {
        recommendation = 'Promotion Candidate';
        type = 'promotion';
        priority = 'High';
      } else if (score >= 8.0) {
        recommendation = 'Raise Consideration (3-5%)';
        type = 'raise';
        priority = 'Medium';
      } else if (score >= 7.5) {
        recommendation = 'Development Training';
        type = 'training';
        priority = 'Medium';
      } else {
        recommendation = 'Performance Improvement Plan';
        type = 'performance';
        priority = 'High';
      }

      decisions.push({
        id: Math.max(...decisions.map(d => d.id), 0) + 1,
        employee: emp.name,
        department: emp.department,
        role: emp.position,
        avgScore: score,
        recommendation: recommendation,
        justification: `Based on performance score of ${score}`,
        priority: priority,
        decision: '',
        type: type
      });
    }
  });
}

function importEvaluations(data) {
  data.forEach((row, idx) => {
    if (!row.employee || !row.period) {
      throw new Error(`Row ${idx + 2}: Missing required fields (employee, period)`);
    }

    const exists = evaluations.find(
      e => e.employee.toLowerCase() === row.employee.toLowerCase() && e.period === row.period
    );

    if (!exists) {
      evaluations.push({
        id: Math.max(...evaluations.map(e => e.id), 0) + 1,
        employee: row.employee,
        period: row.period,
        quality: parseFloat(row.quality) || 8,
        productivity: parseFloat(row.productivity) || 8,
        communication: parseFloat(row.communication) || 8,
        leadership: parseFloat(row.leadership) || 8,
        status: 'Completed'
      });

      // Update employee score based on evaluation
      const emp = employees.find(e => e.name.toLowerCase() === row.employee.toLowerCase());
      if (emp) {
        const avgScore = ((parseFloat(row.quality) || 8) + (parseFloat(row.productivity) || 8) + 
                         (parseFloat(row.communication) || 8) + (parseFloat(row.leadership) || 8)) / 4;
        emp.score = Math.round(avgScore * 10) / 10;
      }
    }
  });
}

function downloadTemplate() {
  const employeeTemplate = `name,department,position,email,score
John Doe,IT,Senior Developer,john@company.com,8.5
Jane Smith,HR,HR Manager,jane@company.com,8.8
Bob Johnson,Sales,Sales Manager,bob@company.com,7.9
Alice Cooper,Marketing,Marketing Specialist,alice@company.com,8.2`;

  const evaluationTemplate = `employee,period,quality,productivity,communication,leadership
John Doe,Q1-2026,9,8,8,8
Jane Smith,Q1-2026,9,9,9,9
Bob Johnson,Q1-2026,8,8,7,8
Alice Cooper,Q1-2026,8,8,8,8`;

  const importType = document.querySelector('input[name="import-type"]:checked').value;
  const template = importType === 'employees' ? employeeTemplate : evaluationTemplate;
  const filename = importType === 'employees' ? 'employee_template.csv' : 'evaluation_template.csv';

  const blob = new Blob([template], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

function switchTab(tabName, btn) {
  document.querySelectorAll('.import-tab').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  
  document.getElementById(tabName).classList.add('active');
  btn.classList.add('active');
}

// ===== EMPLOYEE MANAGEMENT =====
function renderEmployees(list) {
  const tbody = document.getElementById('employee-tbody');
  tbody.innerHTML = '';

  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem;">No employees found</td></tr>';
    return;
  }

  list.forEach((emp) => {
    const row = document.createElement('tr');
    const scoreColor = emp.score >= 8.5 ? 'success' : emp.score >= 7.5 ? 'info' : 'warning';
    row.innerHTML = `
      <td><strong>${emp.name}</strong></td>
      <td>${emp.department}</td>
      <td>${emp.position}</td>
      <td><span class="score-bar"><span class="bar"><span class="fill" style="width: ${emp.score * 10}%"></span></span>${emp.score}</span></td>
      <td><span class="badge success">${emp.status}</span></td>
      <td>
        <button class="btn secondary" onclick="editEmployee(${emp.id})" title="Edit"><i class="fas fa-edit"></i></button>
        <button class="btn secondary" onclick="deleteEmployee(${emp.id})" title="Delete"><i class="fas fa-trash"></i></button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function setupEmployeeSearch() {
  const searchBtn = document.getElementById('search-btn');
  const searchInput = document.getElementById('employee-search');

  if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', () => {
      const q = searchInput.value.trim().toLowerCase();
      const filtered = employees.filter((emp) =>
        emp.name.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q) ||
        emp.position.toLowerCase().includes(q)
      );
      renderEmployees(filtered);
    });

    searchInput.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') {
        searchBtn.click();
      }
    });
  }
}

function editEmployee(id) {
  const emp = employees.find(e => e.id === id);
  if (emp) {
    document.getElementById('emp-name').value = emp.name;
    document.getElementById('emp-department').value = emp.department;
    document.getElementById('emp-position').value = emp.position;
    document.getElementById('emp-email').value = emp.email;
    document.getElementById('employee-modal').style.display = 'block';
  }
}

function deleteEmployee(id) {
  if (confirm('Are you sure you want to delete this employee?')) {
    const index = employees.findIndex(e => e.id === id);
    if (index > -1) {
      employees.splice(index, 1);
      renderEmployees(employees);
      updateMetrics();
      renderAnalytics();
    }
  }
}

// ===== EVALUATION MANAGEMENT =====
function renderEvaluations(list) {
  const tbody = document.getElementById('evaluation-tbody');
  tbody.innerHTML = '';

  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 2rem;">No evaluations found</td></tr>';
    return;
  }

  list.forEach((eval) => {
    const overall = ((eval.quality + eval.productivity + eval.communication + eval.leadership) / 4).toFixed(1);
    const statusClass = eval.status === 'Completed' ? 'success' : 'warning';
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${eval.employee}</strong></td>
      <td>${eval.period}</td>
      <td><span class="score-bar"><span class="bar"><span class="fill" style="width: ${eval.quality * 10}%"></span></span>${eval.quality}</span></td>
      <td><span class="score-bar"><span class="bar"><span class="fill" style="width: ${eval.productivity * 10}%"></span></span>${eval.productivity}</span></td>
      <td><span class="score-bar"><span class="bar"><span class="fill" style="width: ${eval.communication * 10}%"></span></span>${eval.communication}</span></td>
      <td><span class="score-bar"><span class="bar"><span class="fill" style="width: ${eval.leadership * 10}%"></span></span>${eval.leadership}</span></td>
      <td><strong>${overall}</strong></td>
      <td><span class="badge ${statusClass}">${eval.status}</span></td>
      <td>
        <button class="btn secondary" onclick="viewEvaluation(${eval.id})" title="View"><i class="fas fa-eye"></i></button>
        <button class="btn secondary" onclick="exportEvaluation(${eval.id})" title="Export"><i class="fas fa-download"></i></button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function setupEvaluationFilters() {
  const deptFilter = document.getElementById('eval-filter-department');
  const quarterFilter = document.getElementById('eval-filter-quarter');

  function applyFilters() {
    let filtered = evaluations;

    if (deptFilter.value) {
      filtered = filtered.filter(e => {
        const emp = employees.find(emp => emp.name === e.employee);
        return emp && emp.department === deptFilter.value;
      });
    }

    if (quarterFilter.value) {
      filtered = filtered.filter(e => e.period === quarterFilter.value);
    }

    renderEvaluations(filtered);
  }

  if (deptFilter) deptFilter.addEventListener('change', applyFilters);
  if (quarterFilter) quarterFilter.addEventListener('change', applyFilters);
}

function viewEvaluation(id) {
  const eval = evaluations.find(e => e.id === id);
  if (eval) {
    const overall = ((eval.quality + eval.productivity + eval.communication + eval.leadership) / 4).toFixed(1);
    alert(`Evaluation for ${eval.employee} (${eval.period})\n\nQuality: ${eval.quality}\nProductivity: ${eval.productivity}\nCommunication: ${eval.communication}\nLeadership: ${eval.leadership}\n\nOverall Score: ${overall}`);
  }
}

function exportEvaluation(id) {
  const eval = evaluations.find(e => e.id === id);
  if (eval) {
    const overall = ((eval.quality + eval.productivity + eval.communication + eval.leadership) / 4).toFixed(1);
    const csv = `Employee,Period,Quality,Productivity,Communication,Leadership,Overall\n${eval.employee},${eval.period},${eval.quality},${eval.productivity},${eval.communication},${eval.leadership},${overall}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${eval.employee}_evaluation_${eval.period}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}

// ===== DECISION MANAGEMENT =====
function renderDecisions(list) {
  const tbody = document.getElementById('decision-tbody');
  tbody.innerHTML = '';

  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 2rem;">No decisions pending</td></tr>';
    return;
  }

  list.forEach((dec) => {
    const priorityClass = dec.priority === 'High' ? 'danger' : dec.priority === 'Medium' ? 'warning' : 'info';
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${dec.employee}</strong></td>
      <td>${dec.department}</td>
      <td>${dec.role}</td>
      <td><strong>${dec.avgScore}</strong></td>
      <td>${dec.recommendation}</td>
      <td>${dec.justification}</td>
      <td><span class="badge ${priorityClass}">${dec.priority}</span></td>
      <td>
        <select class="filter-select" onchange="makeDecision(${dec.id}, this.value)">
          <option value="">Choose Action</option>
          <option value="approved">✓ Approve</option>
          <option value="pending">⏳ Pending</option>
          <option value="rejected">✗ Reject</option>
        </select>
      </td>
      <td>
        <button class="btn secondary" onclick="viewDecision(${dec.id})" title="View"><i class="fas fa-eye"></i></button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function setupDecisionFilters() {
  const decisionFilter = document.getElementById('decision-filter');

  if (decisionFilter) {
    decisionFilter.addEventListener('change', () => {
      const filterValue = decisionFilter.value;
      let filtered = decisions;

      if (filterValue) {
        filtered = decisions.filter(d => d.type === filterValue);
      }

      renderDecisions(filtered);
    });
  }
}

function makeDecision(id, decision) {
  const dec = decisions.find(d => d.id === id);
  if (dec && decision) {
    dec.decision = decision;
    const statusClass = decision === 'approved' ? 'success' : decision === 'pending' ? 'warning' : 'danger';
    alert(`Decision "${decision.toUpperCase()}" recorded for ${dec.employee}`);
    renderDecisions(decisions);
    updateMetrics();
  }
}

function viewDecision(id) {
  const dec = decisions.find(d => d.id === id);
  if (dec) {
    alert(`Employee: ${dec.employee}\nDepartment: ${dec.department}\nCurrent Role: ${dec.role}\nAverage Score: ${dec.avgScore}\n\nRecommendation: ${dec.recommendation}\nJustification: ${dec.justification}\nPriority: ${dec.priority}\n\nDecision Status: ${dec.decision || 'Pending'}`);
  }
}

// ===== ANALYTICS & VISUALIZATION =====
function renderAnalytics() {
  renderPerformanceChart();
  renderDepartmentBreakdown();
  renderTopPerformers();
}

function renderPerformanceChart() {
  const chartDiv = document.getElementById('performance-chart');
  
  // Score ranges: 0-6, 6-7, 7-8, 8-9, 9-10
  const ranges = ['0-6', '6-7', '7-8', '8-9', '9-10'];
  const counts = [0, 0, 0, 0, 0];

  employees.forEach(emp => {
    if (emp.score < 6) counts[0]++;
    else if (emp.score < 7) counts[1]++;
    else if (emp.score < 8) counts[2]++;
    else if (emp.score < 9) counts[3]++;
    else counts[4]++;
  });

  const maxCount = Math.max(...counts);
  let html = '';

  counts.forEach((count, idx) => {
    const percentage = (count / maxCount) * 100;
    html += `
      <div class="chart-bar" style="height: ${percentage}%">
        <div class="chart-bar-value">${count}</div>
        <div class="chart-bar-label">${ranges[idx]}</div>
      </div>
    `;
  });

  chartDiv.innerHTML = html;
}

function renderDepartmentBreakdown() {
  const deptDiv = document.getElementById('dept-breakdown');
  const departments = {};

  employees.forEach(emp => {
    departments[emp.department] = (departments[emp.department] || 0) + 1;
  });

  let html = '';
  Object.entries(departments).forEach(([dept, count]) => {
    html += `
      <div class="dept-item">
        <span class="dept-item-name">${dept}</span>
        <span class="dept-item-count">${count}</span>
      </div>
    `;
  });

  deptDiv.innerHTML = html;
}

function renderTopPerformers() {
  const topDiv = document.getElementById('top-performers');
  const sorted = [...employees].sort((a, b) => b.score - a.score).slice(0, 5);

  let html = '';
  sorted.forEach(emp => {
    html += `
      <div class="performer-item">
        <span class="performer-name">${emp.name}</span>
        <span class="performer-score">${emp.score}</span>
      </div>
    `;
  });

  topDiv.innerHTML = html;
}

// ===== METRICS DASHBOARD =====
function updateMetrics() {
  const totalEmp = document.getElementById('total-employees');
  const avgPerf = document.getElementById('avg-performance');
  const promo = document.getElementById('promotions-pending');
  const pending = document.getElementById('pending-decisions');

  if (totalEmp) totalEmp.textContent = employees.length;

  if (avgPerf) {
    const avg = employees.length > 0 
      ? (employees.reduce((acc, e) => acc + e.score, 0) / employees.length).toFixed(1)
      : 0;
    avgPerf.textContent = avg;
  }

  if (promo) {
    const promotionCount = decisions.filter(d => d.type === 'promotion' && !d.decision).length;
    promo.textContent = promotionCount;
  }

  if (pending) {
    const pendingCount = decisions.filter(d => !d.decision).length;
    pending.textContent = pendingCount;
  }
}

// ===== MODAL HANDLING =====
function setupModal() {
  const modal = document.getElementById('employee-modal');
  const addBtn = document.getElementById('add-employee');
  const closeBtn = document.querySelector('.modal-close');
  const form = document.getElementById('employee-form');

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      form.reset();
      modal.style.display = 'block';
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.style.display = 'none';
    });
  }

  window.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const newEmployee = {
        id: Math.max(...employees.map(e => e.id), 0) + 1,
        name: document.getElementById('emp-name').value,
        department: document.getElementById('emp-department').value,
        position: document.getElementById('emp-position').value,
        email: document.getElementById('emp-email').value,
        score: (Math.random() * 2 + 6.5).toFixed(1),
        status: 'Active',
        hireDate: new Date().toISOString().split('T')[0]
      };
      employees.push(newEmployee);
      renderEmployees(employees);
      updateMetrics();
      renderAnalytics();
      modal.style.display = 'none';
      alert(`Employee "${newEmployee.name}" added successfully!`);
    });
  }
}

// ===== BUTTON LISTENERS =====
function setupButtonListeners() {
  const newEvalBtn = document.getElementById('new-evaluation');
  const reportBtn = document.getElementById('generate-report');

  if (newEvalBtn) {
    newEvalBtn.addEventListener('click', () => {
      alert('New evaluation form feature to be implemented');
    });
  }

  if (reportBtn) {
    reportBtn.addEventListener('click', () => {
      const approvedDecisions = decisions.filter(d => d.decision === 'approved');
      const pendingDecisions = decisions.filter(d => !d.decision);
      const rejectedDecisions = decisions.filter(d => d.decision === 'rejected');

      const csv = `HR DECISIONS REPORT
Generated: ${new Date().toLocaleString()}

SUMMARY:
Approved Decisions: ${approvedDecisions.length}
Pending Decisions: ${pendingDecisions.length}
Rejected Decisions: ${rejectedDecisions.length}
Total Decisions: ${decisions.length}

BREAKDOWN BY TYPE:
Promotions: ${decisions.filter(d => d.type === 'promotion').length}
Raises: ${decisions.filter(d => d.type === 'raise').length}
Training: ${decisions.filter(d => d.type === 'training').length}
Performance Issues: ${decisions.filter(d => d.type === 'performance').length}

DETAILS:
`;

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hr_report_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);

      alert(`Report generated!\n✓ Approved: ${approvedDecisions.length}\n⏳ Pending: ${pendingDecisions.length}\n✗ Rejected: ${rejectedDecisions.length}`);
    });
  }
}

// ===== EMPLOYEE MANAGEMENT =====
function renderEmployees(list) {
  const tbody = document.getElementById('employee-tbody');
  tbody.innerHTML = '';

  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem;">No employees found</td></tr>';
    return;
  }

  list.forEach((emp) => {
    const row = document.createElement('tr');
    const scoreColor = emp.score >= 8.5 ? 'success' : emp.score >= 7.5 ? 'info' : 'warning';
    row.innerHTML = `
      <td><strong>${emp.name}</strong></td>
      <td>${emp.department}</td>
      <td>${emp.position}</td>
      <td><span class="score-bar"><span class="bar"><span class="fill" style="width: ${emp.score * 10}%"></span></span>${emp.score}</span></td>
      <td><span class="badge success">${emp.status}</span></td>
      <td>
        <button class="btn secondary" onclick="editEmployee(${emp.id})"><i class="fas fa-edit"></i></button>
        <button class="btn secondary" onclick="deleteEmployee(${emp.id})"><i class="fas fa-trash"></i></button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function setupEmployeeSearch() {
  const searchBtn = document.getElementById('search-btn');
  const searchInput = document.getElementById('employee-search');

  if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', () => {
      const q = searchInput.value.trim().toLowerCase();
      const filtered = employees.filter((emp) =>
        emp.name.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q) ||
        emp.position.toLowerCase().includes(q)
      );
      renderEmployees(filtered);
    });

    searchInput.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') {
        searchBtn.click();
      }
    });
  }
}

function editEmployee(id) {
  const emp = employees.find(e => e.id === id);
  if (emp) {
    document.getElementById('emp-name').value = emp.name;
    document.getElementById('emp-department').value = emp.department;
    document.getElementById('emp-position').value = emp.position;
    document.getElementById('emp-email').value = emp.email;
    document.getElementById('employee-modal').style.display = 'block';
  }
}

function deleteEmployee(id) {
  if (confirm('Are you sure you want to delete this employee?')) {
    const index = employees.findIndex(e => e.id === id);
    if (index > -1) {
      employees.splice(index, 1);
      renderEmployees(employees);
      updateMetrics();
    }
  }
}

// ===== EVALUATION MANAGEMENT =====
function renderEvaluations(list) {
  const tbody = document.getElementById('evaluation-tbody');
  tbody.innerHTML = '';

  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 2rem;">No evaluations found</td></tr>';
    return;
  }

  list.forEach((eval) => {
    const overall = ((eval.quality + eval.productivity + eval.communication + eval.leadership) / 4).toFixed(1);
    const statusClass = eval.status === 'Completed' ? 'success' : 'warning';
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${eval.employee}</strong></td>
      <td>${eval.period}</td>
      <td><span class="score-bar"><span class="bar"><span class="fill" style="width: ${eval.quality * 10}%"></span></span>${eval.quality}</span></td>
      <td><span class="score-bar"><span class="bar"><span class="fill" style="width: ${eval.productivity * 10}%"></span></span>${eval.productivity}</span></td>
      <td><span class="score-bar"><span class="bar"><span class="fill" style="width: ${eval.communication * 10}%"></span></span>${eval.communication}</span></td>
      <td><span class="score-bar"><span class="bar"><span class="fill" style="width: ${eval.leadership * 10}%"></span></span>${eval.leadership}</span></td>
      <td><strong>${overall}</strong></td>
      <td><span class="badge ${statusClass}">${eval.status}</span></td>
      <td>
        <button class="btn secondary" onclick="viewEvaluation(${eval.id})"><i class="fas fa-eye"></i></button>
        <button class="btn secondary" onclick="editEvaluation(${eval.id})"><i class="fas fa-edit"></i></button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function setupEvaluationFilters() {
  const deptFilter = document.getElementById('eval-filter-department');
  const quarterFilter = document.getElementById('eval-filter-quarter');

  function applyFilters() {
    let filtered = evaluations;

    if (deptFilter.value) {
      filtered = filtered.filter(e => {
        const emp = employees.find(emp => emp.name === e.employee);
        return emp && emp.department === deptFilter.value;
      });
    }

    if (quarterFilter.value) {
      filtered = filtered.filter(e => e.period === quarterFilter.value);
    }

    renderEvaluations(filtered);
  }

  if (deptFilter) deptFilter.addEventListener('change', applyFilters);
  if (quarterFilter) quarterFilter.addEventListener('change', applyFilters);
}

function viewEvaluation(id) {
  const eval = evaluations.find(e => e.id === id);
  if (eval) {
    const overall = ((eval.quality + eval.productivity + eval.communication + eval.leadership) / 4).toFixed(1);
    alert(`Evaluation for ${eval.employee} (${eval.period})\n\nQuality: ${eval.quality}\nProductivity: ${eval.productivity}\nCommunication: ${eval.communication}\nLeadership: ${eval.leadership}\n\nOverall Score: ${overall}`);
  }
}

function editEvaluation(id) {
  alert('Edit evaluation feature to be implemented');
}

// ===== DECISION MANAGEMENT =====
function renderDecisions(list) {
  const tbody = document.getElementById('decision-tbody');
  tbody.innerHTML = '';

  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 2rem;">No decisions pending</td></tr>';
    return;
  }

  list.forEach((dec) => {
    const priorityClass = dec.priority === 'High' ? 'danger' : dec.priority === 'Medium' ? 'warning' : 'info';
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${dec.employee}</strong></td>
      <td>${dec.department}</td>
      <td>${dec.role}</td>
      <td><strong>${dec.avgScore}</strong></td>
      <td>${dec.recommendation}</td>
      <td>${dec.justification}</td>
      <td><span class="badge ${priorityClass}">${dec.priority}</span></td>
      <td>
        <select class="filter-select" onchange="makeDecision(${dec.id}, this.value)">
          <option value="">Choose Action</option>
          <option value="approved">Approve</option>
          <option value="pending">Pending</option>
          <option value="rejected">Reject</option>
        </select>
      </td>
      <td>
        <button class="btn secondary" onclick="viewDecision(${dec.id})"><i class="fas fa-eye"></i></button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function setupDecisionFilters() {
  const decisionFilter = document.getElementById('decision-filter');

  if (decisionFilter) {
    decisionFilter.addEventListener('change', () => {
      const filterValue = decisionFilter.value;
      let filtered = decisions;

      if (filterValue) {
        filtered = decisions.filter(d => d.type === filterValue);
      }

      renderDecisions(filtered);
    });
  }
}

function makeDecision(id, decision) {
  const dec = decisions.find(d => d.id === id);
  if (dec && decision) {
    dec.decision = decision;
    const statusClass = decision === 'approved' ? 'success' : decision === 'pending' ? 'warning' : 'danger';
    alert(`Decision "${decision.toUpperCase()}" recorded for ${dec.employee}`);
    renderDecisions(decisions);
    updateMetrics();
  }
}

function viewDecision(id) {
  const dec = decisions.find(d => d.id === id);
  if (dec) {
    alert(`Employee: ${dec.employee}\nDepartment: ${dec.department}\nCurrent Role: ${dec.role}\nAverage Score: ${dec.avgScore}\n\nRecommendation: ${dec.recommendation}\nJustification: ${dec.justification}\nPriority: ${dec.priority}\n\nDecision Status: ${dec.decision || 'Pending'}`);
  }
}

// ===== METRICS DASHBOARD =====
function updateMetrics() {
  const totalEmp = document.getElementById('total-employees');
  const avgPerf = document.getElementById('avg-performance');
  const promo = document.getElementById('promotions-pending');
  const pending = document.getElementById('pending-decisions');

  if (totalEmp) totalEmp.textContent = employees.length;

  if (avgPerf) {
    const avg = (employees.reduce((acc, e) => acc + e.score, 0) / employees.length).toFixed(1);
    avgPerf.textContent = avg;
  }

  if (promo) {
    const promotionCount = decisions.filter(d => d.type === 'promotion' && !d.decision).length;
    promo.textContent = promotionCount;
  }

  if (pending) {
    const pendingCount = decisions.filter(d => !d.decision).length;
    pending.textContent = pendingCount;
  }
}

// ===== MODAL HANDLING =====
function setupModal() {
  const modal = document.getElementById('employee-modal');
  const addBtn = document.getElementById('add-employee');
  const closeBtn = document.querySelector('.modal-close');
  const form = document.getElementById('employee-form');

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      form.reset();
      modal.style.display = 'block';
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.style.display = 'none';
    });
  }

  window.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const newEmployee = {
        id: Math.max(...employees.map(e => e.id), 0) + 1,
        name: document.getElementById('emp-name').value,
        department: document.getElementById('emp-department').value,
        position: document.getElementById('emp-position').value,
        email: document.getElementById('emp-email').value,
        score: (Math.random() * 2 + 6.5).toFixed(1),
        status: 'Active'
      };
      employees.push(newEmployee);
      renderEmployees(employees);
      updateMetrics();
      modal.style.display = 'none';
      alert(`Employee "${newEmployee.name}" added successfully!`);
    });
  }
}

// ===== BUTTON LISTENERS =====
function setupButtonListeners() {
  const newEvalBtn = document.getElementById('new-evaluation');
  const reportBtn = document.getElementById('generate-report');

  if (newEvalBtn) {
    newEvalBtn.addEventListener('click', () => {
      alert('New evaluation form feature to be implemented');
    });
  }

  if (reportBtn) {
    reportBtn.addEventListener('click', () => {
      const approvedDecisions = decisions.filter(d => d.decision === 'approved');
      const pendingDecisions = decisions.filter(d => !d.decision);
      const rejectedDecisions = decisions.filter(d => d.decision === 'rejected');

      alert(`HR DECISIONS REPORT\n\n✓ Approved: ${approvedDecisions.length}\n⏳ Pending: ${pendingDecisions.length}\n✗ Rejected: ${rejectedDecisions.length}\n\nTotal Decisions: ${decisions.length}`);
    });
  }
}
