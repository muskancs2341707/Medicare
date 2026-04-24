## HR Management Platform - Developer Reference & API Documentation

### Complete Function Reference & Extension Guide

---

## 📖 **Table of Contents**

1. [Core Functions](#core-functions)
2. [CSV Functions](#csv-functions)
3. [Data Structure](#data-structure)
4. [Event Handlers](#event-handlers)
5. [Rendering Functions](#rendering-functions)
6. [Analytics Functions](#analytics-functions)
7. [Utility Functions](#utility-functions)
8. [Extending the Platform](#extending-the-platform)
9. [CSS Classes Reference](#css-classes-reference)
10. [Troubleshooting Guide](#troubleshooting-guide)

---

## 🔧 **Core Functions**

### Application Initialization

#### `window.addEventListener('DOMContentLoaded', ...)`
**Purpose**: Initialize application on page load
**Called**: Automatically on page load
**Initializes**: All data, event listeners, modals

```javascript
// Runs these setup functions:
setupModal()           // Employee modal
setupCsvImport()       // CSV import modal
setupEmployeeSearch()  // Search functionality
setupEvaluationFilters()  // Evaluation filters
setupDecisionFilters() // Decision filters
renderEmployees([])    // Initial employee display
renderEvaluations([])  // Initial evaluation display
renderDecisions([])    // Initial decision display
renderAnalytics()      // Initial analytics
updateMetrics()        // Initial metrics
```

---

## 📤 **CSV Import/Export Functions**

### `openCsvModal()`
**Purpose**: Open CSV import modal window
**Parameters**: None
**Returns**: Void
**Usage**: Called when "Import Data" button clicked

```javascript
// Example: Called from HTML onclick
<button onclick="openCsvModal()">Import Data</button>

// What it does:
// 1. Shows modal window
// 2. Resets form
// 3. Prepares for import
```

### `closeCsvModal()`
**Purpose**: Close CSV import modal and reset form
**Parameters**: None
**Returns**: Void

```javascript
// Called when user closes modal
closeCsvModal()
```

### `setupCsvImport()`
**Purpose**: Initialize CSV import handlers (drag-drop, file input)
**Parameters**: None
**Returns**: Void
**Called**: On page load (one-time setup)

```javascript
// Sets up:
// - Drag and drop zone
// - File input listener
// - Modal close button
// - Process button
// - Tab switching
```

### `handleFileSelect(file)`
**Purpose**: Handle file selection from drag-drop or file input
**Parameters**: 
- `file` (File object): The selected CSV file

**Returns**: Void

```javascript
// Internal flow:
handleFileSelect(file) {
  // 1. Create FileReader
  // 2. Read file as text
  // 3. Call parseCSV()
  // 4. Call displayPreview()
}

// Example usage:
const file = document.getElementById('csv-input').files[0]
handleFileSelect(file)
```

### `parseCSV(csv)`
**Purpose**: Parse CSV text into JSON array
**Parameters**:
- `csv` (string): Raw CSV text

**Returns**: `Array<Object>` - Array of data objects

```javascript
// Example usage:
const csvText = "name,department,score\nAlice,IT,8.5"
const data = parseCSV(csvText)
// Returns: [{name: "Alice", department: "IT", score: "8.5"}]

// CSV Format Support:
// - Comma-separated values
// - First line = headers
// - Numeric values converted to numbers
// - Handles quoted strings with commas

// Example CSV:
/*
name,department,email
"Smith, John",IT,john@co.com
Alice,Sales,alice@co.com
*/
```

### `displayPreview(data)`
**Purpose**: Display preview of CSV data before import
**Parameters**:
- `data` (Array<Object>): Parsed CSV data

**Returns**: Void

```javascript
// Shows:
// - Table preview (max 10 rows visible)
// - Total row count
// - Column names
// - Sample values

// Example:
displayPreview([
  {name: "Alice", department: "IT", score: "8.5"},
  {name: "Bob", department: "Sales", score: "7.9"}
])
// Renders HTML table in modal
```

### `processCsvImport()`
**Purpose**: Validate and execute CSV import
**Parameters**: None
**Returns**: Void

```javascript
// Process:
// 1. Get import type (Employees / Evaluations)
// 2. Validate file was loaded
// 3. Call appropriate import function
// 4. Show success/error message
// 5. Update metrics and analytics

// Called when user clicks [Process Import]
```

### `importEmployees(data)`
**Purpose**: Import employee records from CSV
**Parameters**:
- `data` (Array<Object>): Parsed employee data

**Returns**: Void

```javascript
// Required fields: name, department, position, email, score
// Optional fields: hireDate, status

// Process:
// 1. Validate all required fields present
// 2. Check for duplicates
// 3. Create employee objects
// 4. Add to employees array
// 5. Auto-generate evaluations
// 6. Auto-generate decisions
// 7. Re-render displays
// 8. Update analytics

// Example CSV:
/*
name,department,position,email,score
Alice,IT,Developer,alice@co.com,8.5
Bob,Sales,Manager,bob@co.com,7.9
*/

// CSV Headers (required):
// - name: Employee name
// - department: Department name
// - position: Job title
// - email: Email address
// - score: Performance score (1-10)

// Validation Rules:
// - Score must be 1-10
// - name required (no empty names)
// - department required
// - Duplicate name = skip with warning
```

### `importEvaluations(data)`
**Purpose**: Import evaluation records from CSV
**Parameters**:
- `data` (Array<Object>): Parsed evaluation data

**Returns**: Void

```javascript
// Required fields: employee, period, quality, productivity, communication, leadership
// All scores convert to numbers, invalid scores show error

// Process:
// 1. Validate required fields
// 2. Find matching employee
// 3. Validate scores (1-10)
// 4. Create evaluation object
// 5. Update employee overall score
// 6. Recalculate HR recommendation
// 7. Re-render displays
// 8. Update analytics

// Example CSV:
/*
employee,period,quality,productivity,communication,leadership
Alice,Q1-2026,9,8,8,8
Bob,Q1-2026,8,8,7,8
*/

// CSV Headers (required):
// - employee: Employee name (must match exactly)
// - period: Period like "Q1-2026"
// - quality: Score 1-10
// - productivity: Score 1-10
// - communication: Score 1-10
// - leadership: Score 1-10

// Calculation:
// Overall = (quality + productivity + communication + leadership) / 4
// Example: (9 + 8 + 8 + 8) / 4 = 8.25

// Auto-Decision Rules:
// if (overall >= 8.5): Promotion
// else if (overall >= 8.0): Raise
// else if (overall >= 7.5): Training
// else: Performance Improvement
```

### `downloadTemplate()`
**Purpose**: Download CSV template file for import
**Parameters**: None
**Returns**: Void

```javascript
// Gets selected import type from radio buttons
// Generates appropriate template
// Creates Blob and triggers download

// Employee Template:
/*
name,department,position,email,score
John Doe,IT,Developer,john@example.com,8.5
Jane Smith,Sales,Manager,jane@example.com,7.9
*/

// Evaluation Template:
/*
employee,period,quality,productivity,communication,leadership
John Doe,Q1-2026,8,8,9,8
Jane Smith,Q1-2026,8,7,8,7
*/
```

### `switchTab(tabName, btn)`
**Purpose**: Switch CSV import modal tabs
**Parameters**:
- `tabName` (string): "upload", "preview", or "template"
- `btn` (HTMLElement): The clicked tab button

**Returns**: Void

```javascript
// Visibility states:
// - upload-tab: CSV file upload area
// - preview-tab: Data preview table
// - template-tab: Download template

// Example:
<button onclick="switchTab('upload', this)">Upload</button>
<button onclick="switchTab('preview', this)">Preview</button>
<button onclick="switchTab('template', this)">Template</button>

// Changes:
// - Hides current tab
// - Shows selected tab
// - Updates button styling
```

---

## 👥 **Employee Management Functions**

### `renderEmployees(list)`
**Purpose**: Render employee directory table
**Parameters**:
- `list` (Array<Object>): Employee array to display

**Returns**: Void (modifies DOM)

```javascript
// Displays:
// - Name
// - Department
// - Position
// - Email
// - Performance Score (with bar visual)
// - Status (Active/Inactive)
// - Action buttons (Edit, Delete)

// Empty state: Shows message if no employees

// Performance score bar:
// Displays visual bar representing score
// Red: < 7.0
// Yellow: 7.0-7.9
// Green: 8.0-10.0

// Example:
renderEmployees(employees)
```

### `editEmployee(id)`
**Purpose**: Open employee edit modal
**Parameters**:
- `id` (number): Employee ID

**Returns**: Void

```javascript
// Process:
// 1. Find employee by ID
// 2. Populate modal form with data
// 3. Show modal
// 4. User edits fields
// 5. Click save

// Example:
editEmployee(1)

// Fields editable:
// - Name
// - Department
// - Position
// - Email
// - Score
```

### `deleteEmployee(id)`
**Purpose**: Delete employee record
**Parameters**:
- `id` (number): Employee ID

**Returns**: Void

```javascript
// Process:
// 1. Confirm deletion with user
// 2. Remove from employees array
// 3. Remove associated evaluations
// 4. Remove associated decisions
// 5. Re-render all displays
// 6. Update metrics

// Example:
deleteEmployee(1)
```

### `setupEmployeeSearch()`
**Purpose**: Initialize employee search functionality
**Parameters**: None
**Returns**: Void
**Called**: On page load

```javascript
// Sets up:
// - Search input listener
// - Search button click handler
// - Filters employees by name/department/position

// Search behavior:
// - Real-time filtering as user types
// - Case-insensitive
// - Partial match support
```

---

## 📊 **Evaluation Functions**

### `renderEvaluations(list)`
**Purpose**: Render evaluation table
**Parameters**:
- `list` (Array<Object>): Evaluation array

**Returns**: Void

```javascript
// Displays:
// - Employee name
// - Period (Q1-2026, etc.)
// - Quality score + bar
// - Productivity score + bar
// - Communication score + bar
// - Leadership score + bar
// - Overall score
// - Status badge
// - Action buttons

// Status badges:
// - Blue: Complete
// - Orange: Pending
// - Red: Below target

// Example:
renderEvaluations(evaluations)
```

### `setupEvaluationFilters()`
**Purpose**: Initialize evaluation filtering
**Parameters**: None
**Returns**: Void
**Called**: On page load

```javascript
// Sets up filters for:
// - Department dropdown
// - Period dropdown

// Filter behavior:
// - Click dropdown to select
// - Table updates immediately
// - Shows all if "All" selected
```

### `exportEvaluation(id)`
**Purpose**: Export individual evaluation as CSV
**Parameters**:
- `id` (number): Evaluation ID

**Returns**: Void

```javascript
// Process:
// 1. Find evaluation
// 2. Format as CSV
// 3. Create Blob
// 4. Trigger download
// 5. Filename: evaluation_[employeeName]_[date].csv

// Example output:
/*
Employee,Period,Quality,Productivity,Communication,Leadership,Overall
Alice Johnson,Q1-2026,9,8,8,8,8.25
*/

// Example:
exportEvaluation(1)
```

### `viewEvaluation(id)`
**Purpose**: View detailed evaluation
**Parameters**:
- `id` (number): Evaluation ID

**Returns**: Void

```javascript
// Shows modal with:
// - All scores
// - Breakdown by competency
// - Historical trend (if available)
// - Notes/comments

// Example:
viewEvaluation(1)
```

---

## 🎯 **Decision Functions**

### `renderDecisions(list)`
**Purpose**: Render HR decision recommendations table
**Parameters**:
- `list` (Array<Object>): Decision array

**Returns**: Void

```javascript
// Displays:
// - Employee name
// - Department
// - Role
// - Average score
// - Recommendation text
// - Justification
// - Priority badge
// - Decision dropdown
// - Action buttons

// Priority badges:
// - Red: High
// - Orange: Medium
// - Green: Low

// Example:
renderDecisions(decisions)
```

### `setupDecisionFilters()`
**Purpose**: Initialize decision filtering
**Parameters**: None
**Returns**: Void
**Called**: On page load

```javascript
// Sets up filter for:
// - Decision type dropdown
// - All Decisions / Promotion / Raise / Training / Performance

// Filter behavior:
// - Click to select
// - Table updates immediately

// Recommendation types:
// - "Promotion Eligible" (score >= 8.5)
// - "Raise (3-5%)" (score 8.0-8.4)
// - "Development Training" (score 7.5-7.9)
// - "Performance Improvement Plan" (score < 7.5)
```

### `makeDecision(id, decision)`
**Purpose**: Record HR decision for a recommendation
**Parameters**:
- `id` (number): Decision ID
- `decision` (string): "Approved" / "Pending" / "Rejected"

**Returns**: Void

```javascript
// Process:
// 1. Find decision record
// 2. Update decision status
// 3. Update decision timestamp
// 4. Update metrics
// 5. Re-render decision table
// 6. Update analytics

// Example:
makeDecision(1, "Approved")

// Options:
// - "Approved": HR approved the recommendation
// - "Pending": Under review
// - "Rejected": Not approved at this time
```

### `viewDecision(id)`
**Purpose**: View decision details
**Parameters**:
- `id` (number): Decision ID

**Returns**: Void

```javascript
// Shows modal with:
// - Full recommendation details
// - Justification explanation
// - Score breakdown
// - Comparison to peers
// - Historical data

// Example:
viewDecision(1)
```

---

## 📈 **Analytics Functions**

### `renderAnalytics()`
**Purpose**: Master function to render all analytics
**Parameters**: None
**Returns**: Void

```javascript
// Calls:
renderPerformanceChart()    // Score distribution
renderDepartmentBreakdown() // Employees per dept
renderTopPerformers()       // Top 5 employees

// Called from:
// - Page initialization
// - After data import
// - After decisions update
// - Real-time updates
```

### `renderPerformanceChart()`
**Purpose**: Render performance distribution bar chart
**Parameters**: None
**Returns**: Void

```javascript
// Displays:
// - X-axis: Score ranges (0-6, 6-7, 7-8, 8-9, 9-10)
// - Y-axis: Number of employees
// - Bars with values and percentages

// Example output:
// 0-6:   [=]  0 employees (0%)
// 6-7:   [===]  2 employees (13%)
// 7-8:   [======]  4 employees (27%)
// 8-9:   [==========]  7 employees (47%)
// 9-10:  [===]  2 employees (13%)

// Colors:
// - Gradient blue bars
// - Hover effect
```

### `renderDepartmentBreakdown()`
**Purpose**: Render department employee count breakdown
**Parameters**: None
**Returns**: Void

```javascript
// Displays:
// - Department name
// - Employee count badge
// - Horizontal listing

// Example output:
// IT: [5] employees
// Sales: [3] employees
// Marketing: [4] employees
// HR: [2] employees
// Finance: [1] employee

// Total: 15 employees
```

### `renderTopPerformers()`
**Purpose**: Render top 5 highest-scoring employees
**Parameters**: None
**Returns**: Void

```javascript
// Displays:
// - Rank (1-5)
// - Employee name
// - Score badge
// - Department

// Example output:
// 1. Alice Johnson (8.9) - IT
// 2. Carol Lee (8.7) - Marketing
// 3. David Chen (8.5) - Sales
// 4. Emily Davis (8.4) - Finance
// 5. Frank Moore (8.2) - HR

// Sorted by score descending
```

---

## 📊 **Metrics Functions**

### `updateMetrics()`
**Purpose**: Update metrics dashboard cards
**Parameters**: None
**Returns**: Void

```javascript
// Updates:
// - Total Employees: Count from employees array
// - Avg Performance Score: Average of all employee scores
// - Promotions Pending: Count of "Promotion Eligible" decisions
// - Pending Decisions: Count of "Pending" status decisions

// Calculations:
totalEmployees = employees.length
avgScore = employees.reduce((sum, emp) => sum + emp.score, 0) / employees.length
promotionsPending = decisions.filter(d => d.recommendation.includes("Promotion")).length
pendingDecisions = decisions.filter(d => d.decision === "Pending").length

// Called after:
// - CSV import
// - Employee add/delete
// - Decision update
// - Evaluation update
```

---

## 🛠️ **Utility Functions**

### `setupModal()`
**Purpose**: Initialize employee modal setup
**Parameters**: None
**Returns**: Void
**Called**: On page load

```javascript
// Sets up:
// - Modal open/close buttons
// - Form submit handler
// - Clear form on close
// - Validation on submit

// Modal handles:
// - Add new employee
// - Edit existing employee
```

### `saveEmployee()`
**Purpose**: Save employee form data
**Parameters**: None
**Returns**: Void

```javascript
// Processes:
// 1. Get form values
// 2. Validate required fields
// 3. If editing: Update existing
// 4. If new: Create and add to array
// 5. Close modal
// 6. Re-render employees
// 7. Update analytics

// Validation:
// - Name required
// - Department required
// - Position required
// - Email required
// - Score 1-10
```

### `generateReport()`
**Purpose**: Export comprehensive HR report as CSV
**Parameters**: None
**Returns**: Void

```javascript
// Creates CSV with:
// - All employees
// - All evaluations
// - All decisions
// - Summary statistics

// Report filename: hr_report_[date].csv

// Includes:
// - Summary metrics
// - Employee roster
// - Evaluation details
// - Decision trail
// - Department summary
// - Performance statistics
```

---

## 📝 **Data Structures**

### Employee Object
```javascript
{
  id: number,              // Unique ID
  name: string,            // Full name
  department: string,      // Department name
  position: string,        // Job title
  email: string,           // Email address
  score: number,           // Performance score (1-10)
  status: string,          // "Active" or "Inactive"
  hireDate: string,        // ISO date string
  createdDate: string      // Creation date
}

// Example:
{
  id: 1,
  name: "Alice Johnson",
  department: "IT",
  position: "Senior Developer",
  email: "alice@example.com",
  score: 8.5,
  status: "Active",
  hireDate: "2022-01-15",
  createdDate: "2026-01-15"
}
```

### Evaluation Object
```javascript
{
  id: number,              // Unique ID
  employee: string,        // Employee name
  period: string,          // Period (Q1-2026)
  quality: number,         // Score 1-10
  productivity: number,    // Score 1-10
  communication: number,   // Score 1-10
  leadership: number,      // Score 1-10
  overall: number,         // Calculated average
  status: string,          // "Complete" or "Pending"
  createdDate: string      // Creation date
}

// Example:
{
  id: 1,
  employee: "Alice Johnson",
  period: "Q1-2026",
  quality: 9,
  productivity: 8,
  communication: 8,
  leadership: 8,
  overall: 8.25,
  status: "Complete",
  createdDate: "2026-02-01"
}
```

### Decision Object
```javascript
{
  id: number,              // Unique ID
  employee: string,        // Employee name
  dept: string,            // Department
  role: string,            // Position/Role
  avgScore: number,        // Average evaluation score
  recommendation: string,  // Recommendation text
  justification: string,   // Why this recommendation
  priority: string,        // "High", "Medium", "Low"
  decision: string,        // "Pending", "Approved", "Rejected"
  type: string,            // "promotion", "raise", "training", "performance"
  createdDate: string      // Creation date
}

// Example:
{
  id: 1,
  employee: "Alice Johnson",
  dept: "IT",
  role: "Senior Developer",
  avgScore: 8.5,
  recommendation: "Promotion",
  justification: "Consistently exceeds expectations, ready for leadership",
  priority: "High",
  decision: "Pending",
  type: "promotion",
  createdDate: "2026-01-15"
}
```

---

## 🎨 **Event Handlers**

### Employee Search
```javascript
// Listen to search button/input
document.getElementById('search-btn').addEventListener('click', function() {
  const searchTerm = document.getElementById('search-input').value
  const filtered = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchTerm.toLowerCase())
  )
  renderEmployees(filtered)
})
```

### Evaluation Filter
```javascript
// Listen to department dropdown
document.getElementById('eval-dept-filter').addEventListener('change', function() {
  const dept = this.value
  const filtered = evaluations.filter(e => dept === "All" || e.department === dept)
  renderEvaluations(filtered)
})
```

### Decision Filter
```javascript
// Listen to decision type dropdown
document.getElementById('decision-filter').addEventListener('change', function() {
  const type = this.value
  const filtered = decisions.filter(d => type === "All" || d.type === type)
  renderDecisions(filtered)
})
```

### Decision Dropdown
```javascript
// Listen to decision selection
addEventListener('change', function() {
  const decisionId = this.dataset.decisionId
  const decision = this.value
  makeDecision(decisionId, decision)
  updateMetrics()
})
```

---

## 🔌 **CSS Classes Reference**

### Container Classes
```css
.app-container      /* Main app wrapper */
.section            /* Section container */
.controls           /* Control buttons area */
.table-wrapper      /* Table scroll container */
```

### Modal Classes
```css
.modal              /* Modal overlay */
.modal-content      /* Modal dialog box */
.modal-content.large /* Large variant for CSV import */
.modal-header       /* Modal title */
.modal-footer       /* Modal buttons */
```

### Form Classes
```css
.form-group         /* Form field wrapper */
.form-input         /* Text input */
.form-select        /* Dropdown select */
.form-button        /* Button styling */
.form-error         /* Error message */
```

### Table Classes
```css
.table              /* Table styling */
.score-bar          /* Performance score bar */
.status-badge       /* Status badge (success/warning/danger) */
.action-buttons     /* Action button group */
```

### CSV Import Classes
```css
.import-tabs        /* Tab navigation */
.tab-btn            /* Tab button */
.tab-btn.active     /* Active tab button */
.upload-area        /* Drag-drop upload zone */
.preview-table      /* CSV preview table */
.import-options     /* Import settings */
```

### Analytics Classes
```css
.analytics-section  /* Analytics container */
.analytics-grid     /* Analytics cards grid */
.analytics-card     /* Individual card */
.chart-bar          /* Bar in chart */
.dept-item          /* Department breakdown item */
.performer-item     /* Top performer item */
```

### Badge Classes
```css
.badge-success      /* Green badge */
.badge-warning      /* Yellow badge */
.badge-danger       /* Red badge */
.badge-info         /* Blue badge */
```

---

## 🔍 **Extending the Platform**

### Add New Feature: Custom Reports

```javascript
// 1. Add function to script.js
function generateCustomReport() {
  // Collect data
  const data = employees.map(emp => ({
    name: emp.name,
    dept: emp.department,
    score: emp.score,
    status: emp.status
  }))
  
  // Format as CSV
  const csv = "Name,Department,Score,Status\n"
  const rows = data.map(row => 
    `${row.name},${row.dept},${row.score},${row.status}`
  ).join("\n")
  
  // Download
  downloadFile(csv + rows, "custom_report.csv")
}

// 2. Add button to index.html
<button onclick="generateCustomReport()">Generate Custom Report</button>

// 3. Add CSS styling in styles.css
```

### Add New Data Field: Hire Date

```javascript
// 1. Modify Employee Object in script.js
const employee = {
  id: nextId++,
  name: form.name.value,
  department: form.dept.value,
  position: form.position.value,
  email: form.email.value,
  score: parseFloat(form.score.value),
  status: "Active",
  hireDate: new Date().toISOString(),  // NEW FIELD
  createdDate: new Date().toISOString()
}

// 2. Add to renderEmployees() function
const yearsEmployed = (new Date() - new Date(emp.hireDate)) / (365.25 * 24 * 60 * 60 * 1000)
row.innerHTML += `<td>${yearsEmployed.toFixed(1)} years</td>`

// 3. Add column to index.html table header
<th>Years Employed</th>

// 4. Update CSV import in importEmployees()
if (row.hireDate) emp.hireDate = row.hireDate
```

### Add New Filter: Performance Level

```javascript
// 1. Add function to script.js
function filterByPerformanceLevel(level) {
  let filtered = employees
  
  switch(level) {
    case 'expert':
      filtered = employees.filter(e => e.score >= 8.5)
      break
    case 'proficient':
      filtered = employees.filter(e => e.score >= 7.5 && e.score < 8.5)
      break
    case 'developing':
      filtered = employees.filter(e => e.score < 7.5)
      break
  }
  
  renderEmployees(filtered)
}

// 2. Add HTML filter dropdown
<select onchange="filterByPerformanceLevel(this.value)">
  <option value="">All Levels</option>
  <option value="expert">Expert (8.5+)</option>
  <option value="proficient">Proficient (7.5-8.4)</option>
  <option value="developing">Developing (<7.5)</option>
</select>
```

### Add New Calculation: Years to Promotion

```javascript
// 1. Add function to script.js
function calculatePromotionTimeline(employeeId) {
  const emp = employees.find(e => e.id === employeeId)
  const score = emp.score
  
  // Prediction based on score improvement trend
  const improvementRate = 0.1  // 0.1 per year
  const promotionThreshold = 8.5
  
  if (score >= promotionThreshold) {
    return "Eligible now"
  } else {
    const yearsNeeded = ((promotionThreshold - score) / improvementRate).toFixed(1)
    return `${yearsNeeded} years (estimated)`
  }
}

// 2. Display in employee details
const timeline = calculatePromotionTimeline(empId)
document.getElementById('promotion-timeline').innerText = timeline
```

---

## 🐛 **Troubleshooting Guide**

### Issue: CSV Import Not Working

**Symptoms**: CSV upload shows error

**Debug Steps**:
```javascript
// 1. Check CSV parsed correctly
const testCSV = "name,dept\nAlice,IT"
const result = parseCSV(testCSV)
console.log(result)  // Should show [{name: "Alice", dept: "IT"}]

// 2. Check data structure
console.log("Employees:", employees)
console.log("Import data:", importedData)

// 3. Check for duplicate prevention
const isDuplicate = employees.some(e => e.name === "Alice")
console.log("Duplicate?", isDuplicate)
```

### Issue: Analytics Not Updating

**Symptoms**: Chart shows old data

**Debug Steps**:
```javascript
// 1. Check data
console.log("Current employees:", employees)
console.log("Current evaluations:", evaluations)

// 2. Force re-render
renderAnalytics()
updateMetrics()

// 3. Check calculations
const avgScore = employees.reduce((sum, e) => sum + e.score, 0) / employees.length
console.log("Calculated avg:", avgScore)
```

### Issue: Modal Not Opening

**Symptoms**: Click button but modal doesn't show

**Debug Steps**:
```javascript
// 1. Check button handler
console.log("Button onclick working?")

// 2. Check modal element exists
const modal = document.getElementById('employee-modal')
console.log("Modal exists?", !!modal)

// 3. Check CSS display
console.log("Modal visible?", window.getComputedStyle(modal).display)

// 4. Manual open test
modal.style.display = 'flex'
```

### Issue: Save Data Lost After Refresh

**Symptoms**: Data disappeared when page reloaded

**Explanation**: Data stored in browser memory only

**Solution**:
```javascript
// Export and save regularly:
generateReport()
// Files save to Downloads folder

// Or implement localStorage:
function saveToLocalStorage() {
  localStorage.setItem('employees', JSON.stringify(employees))
  localStorage.setItem('evaluations', JSON.stringify(evaluations))
  localStorage.setItem('decisions', JSON.stringify(decisions))
}

function loadFromLocalStorage() {
  if (localStorage.getItem('employees')) {
    employees = JSON.parse(localStorage.getItem('employees'))
  }
}

// Call after each update and on page load
```

---

## 📚 **Best Practices for Developers**

### 1. Always Validate Input
```javascript
// ❌ Wrong
function addEmployee(data) {
  employees.push(data)
}

// ✅ Right
function addEmployee(data) {
  if (!data.name || !data.department) throw "Missing required fields"
  if (data.score < 1 || data.score > 10) throw "Score must be 1-10"
  employees.push(data)
}
```

### 2. Update Derived Data
```javascript
// ❌ Wrong - analytics might be stale
employees.push(newEmp)

// ✅ Right - keep analytics current
employees.push(newEmp)
renderAnalytics()
updateMetrics()
```

### 3. Use Consistent IDs
```javascript
// ❌ Wrong - brittle IDs
let nextId = 1

// ✅ Right - proper ID generation
let nextId = Math.max(...employees.map(e => e.id), 0) + 1
```

### 4. Document Complex Functions
```javascript
// ✅ Good documentation
/**
 * Calculate employee performance score
 * @param {Array} evaluations - Employee evaluations
 * @return {Number} Average score 1-10
 * @throws {Error} If no evaluations found
 */
function calculateScore(evaluations) {
  // Implementation
}
```

### 5. Handle Edge Cases
```javascript
// ✅ Consider edge cases
function renderEmployees(list) {
  if (!list || list.length === 0) {
    // Show empty state message
    container.innerHTML = '<p>No employees found</p>'
    return
  }
  // Render list
}
```

---

## 🚀 **Performance Optimization Tips**

### Avoid Unnecessary Re-renders
```javascript
// ❌ Slow: Re-renders unnecessarily
employees.forEach(emp => renderEmployees([emp]))

// ✅ Fast: Single render with all data
renderEmployees(employees)
```

### Cache Complex Calculations
```javascript
// ❌ Slow: Recalculates every time
function getTopPerformers() {
  return employees
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
}

// ✅ Fast: Cache result
let cachedTopPerformers = null
function getTopPerformers(force = false) {
  if (!force && cachedTopPerformers) return cachedTopPerformers
  cachedTopPerformers = employees
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
  return cachedTopPerformers
}
```

### Use Efficient DOM Operations
```javascript
// ❌ Slow: DOM update in loop
list.forEach(item => {
  container.innerHTML += item.name
})

// ✅ Fast: Single DOM update
const html = list.map(item => item.name).join('')
container.innerHTML = html
```

---

**Questions about extending?** See code comments for details.

**Ready to build?** Start with the "Add New Feature" examples above!
