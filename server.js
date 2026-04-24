const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from current directory
app.use(express.static(path.join(__dirname)));

// Database setup
const dbPath = path.join(__dirname, 'hr_database.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
  }
});

// File upload configuration
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Helper function to run database queries
const runQuery = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

// Helper function to run database operations
const runOperation = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
};

// API Routes

// Get all employees with their latest evaluation data
app.get('/api/employees', async (req, res) => {
  try {
    const employees = await runQuery(`
      SELECT e.*,
             COALESCE(AVG(ev.overall), e.score) as avg_score,
             COUNT(ev.id) as evaluation_count
      FROM employees e
      LEFT JOIN evaluations ev ON e.id = ev.employee_id
      GROUP BY e.id
      ORDER BY e.created_date DESC
    `);

    // Format for frontend compatibility
    const formattedEmployees = employees.map(emp => ({
      id: emp.id,
      name: emp.name,
      department: emp.department,
      position: emp.position,
      email: emp.email,
      score: emp.avg_score || emp.score,
      status: emp.status,
      hireDate: emp.hire_date,
      createdDate: emp.created_date,
      evaluationCount: emp.evaluation_count
    }));

    res.json(formattedEmployees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// Get single employee with evaluations
app.get('/api/employees/:id', async (req, res) => {
  try {
    const employeeId = req.params.id;

    // Get employee details
    const employee = await runQuery(`
      SELECT * FROM employees WHERE id = ?
    `, [employeeId]);

    if (employee.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    // Get evaluations
    const evaluations = await runQuery(`
      SELECT * FROM evaluations WHERE employee_id = ? ORDER BY created_date DESC
    `, [employeeId]);

    // Get decisions
    const decisions = await runQuery(`
      SELECT * FROM decisions WHERE employee_id = ? ORDER BY created_date DESC
    `, [employeeId]);

    const result = {
      ...employee[0],
      evaluations: evaluations,
      decisions: decisions
    };

    res.json(result);
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// Create new employee
app.post('/api/employees', async (req, res) => {
  try {
    const { name, department, position, email, score, hireDate } = req.body;

    // Validation
    if (!name || !department || !position || !email || !score) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (score < 1 || score > 10) {
      return res.status(400).json({ error: 'Score must be between 1 and 10' });
    }

    // Check if email already exists
    const existing = await runQuery('SELECT id FROM employees WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const result = await runOperation(`
      INSERT INTO employees (name, department, position, email, score, hire_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [name, department, position, email, score, hireDate || new Date().toISOString().split('T')[0]]);

    // Auto-generate initial evaluation and decision
    await generateInitialEvaluation(result.id, score);
    await generateDecision(result.id, score);

    res.status(201).json({ id: result.id, message: 'Employee created successfully' });
  } catch (error) {
    console.error('Error creating employee:', error);
    res.status(500).json({ error: 'Failed to create employee' });
  }
});

// Update employee
app.put('/api/employees/:id', async (req, res) => {
  try {
    const employeeId = req.params.id;
    const { name, department, position, email, score, status } = req.body;

    // Validation
    if (score && (score < 1 || score > 10)) {
      return res.status(400).json({ error: 'Score must be between 1 and 10' });
    }

    let query = 'UPDATE employees SET ';
    const params = [];
    const updates = [];

    if (name) { updates.push('name = ?'); params.push(name); }
    if (department) { updates.push('department = ?'); params.push(department); }
    if (position) { updates.push('position = ?'); params.push(position); }
    if (email) { updates.push('email = ?'); params.push(email); }
    if (score !== undefined) { updates.push('score = ?'); params.push(score); }
    if (status) { updates.push('status = ?'); params.push(status); }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    query += updates.join(', ') + ' WHERE id = ?';
    params.push(employeeId);

    const result = await runOperation(query, params);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    // Update decision if score changed
    if (score !== undefined) {
      await updateDecision(employeeId, score);
    }

    res.json({ message: 'Employee updated successfully' });
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({ error: 'Failed to update employee' });
  }
});

// Delete employee
app.delete('/api/employees/:id', async (req, res) => {
  try {
    const employeeId = req.params.id;

    const result = await runOperation('DELETE FROM employees WHERE id = ?', [employeeId]);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
});

// Get all evaluations
app.get('/api/evaluations', async (req, res) => {
  try {
    const { department, period } = req.query;

    let query = `
      SELECT ev.*, e.name as employee_name, e.department, e.position
      FROM evaluations ev
      JOIN employees e ON ev.employee_id = e.id
    `;

    const params = [];
    const conditions = [];

    if (department && department !== 'All') {
      conditions.push('e.department = ?');
      params.push(department);
    }

    if (period && period !== 'All') {
      conditions.push('ev.period = ?');
      params.push(period);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY ev.created_date DESC';

    const evaluations = await runQuery(query, params);
    res.json(evaluations);
  } catch (error) {
    console.error('Error fetching evaluations:', error);
    res.status(500).json({ error: 'Failed to fetch evaluations' });
  }
});

// Create evaluation
app.post('/api/evaluations', async (req, res) => {
  try {
    const { employeeId, period, quality, productivity, communication, leadership } = req.body;

    // Validation
    if (!employeeId || !period || !quality || !productivity || !communication || !leadership) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const scores = [quality, productivity, communication, leadership];
    if (scores.some(score => score < 1 || score > 10)) {
      return res.status(400).json({ error: 'All scores must be between 1 and 10' });
    }

    // Check if employee exists
    const employee = await runQuery('SELECT id FROM employees WHERE id = ?', [employeeId]);
    if (employee.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const result = await runOperation(`
      INSERT INTO evaluations (employee_id, period, quality, productivity, communication, leadership)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [employeeId, period, quality, productivity, communication, leadership]);

    // Update employee's average score
    await updateEmployeeScore(employeeId);

    res.status(201).json({ id: result.id, message: 'Evaluation created successfully' });
  } catch (error) {
    console.error('Error creating evaluation:', error);
    res.status(500).json({ error: 'Failed to create evaluation' });
  }
});

// Get all decisions
app.get('/api/decisions', async (req, res) => {
  try {
    const { type } = req.query;

    let query = `
      SELECT d.*, e.name as employee_name, e.department, e.position,
             COALESCE(AVG(ev.overall), e.score) as avg_score
      FROM decisions d
      JOIN employees e ON d.employee_id = e.id
      LEFT JOIN evaluations ev ON e.id = ev.employee_id
      GROUP BY d.id
    `;

    const params = [];

    if (type && type !== 'All') {
      query += ' HAVING d.decision_type = ?';
      params.push(type);
    }

    query += ' ORDER BY d.created_date DESC';

    const decisions = await runQuery(query, params);

    // Format for frontend compatibility
    const formattedDecisions = decisions.map(dec => ({
      id: dec.id,
      employee: dec.employee_name,
      dept: dec.department,
      role: dec.position,
      avgScore: dec.avg_score,
      recommendation: dec.recommendation,
      justification: dec.justification,
      priority: dec.priority,
      decision: dec.decision,
      type: dec.decision_type,
      createdDate: dec.created_date
    }));

    res.json(formattedDecisions);
  } catch (error) {
    console.error('Error fetching decisions:', error);
    res.status(500).json({ error: 'Failed to fetch decisions' });
  }
});

// Update decision
app.put('/api/decisions/:id', async (req, res) => {
  try {
    const decisionId = req.params.id;
    const { decision } = req.body;

    if (!decision || !['Approved', 'Pending', 'Rejected'].includes(decision)) {
      return res.status(400).json({ error: 'Invalid decision value' });
    }

    const result = await runOperation(`
      UPDATE decisions SET decision = ? WHERE id = ?
    `, [decision, decisionId]);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Decision not found' });
    }

    res.json({ message: 'Decision updated successfully' });
  } catch (error) {
    console.error('Error updating decision:', error);
    res.status(500).json({ error: 'Failed to update decision' });
  }
});

// CSV Import endpoints
app.post('/api/import/employees', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const csvText = req.file.buffer.toString('utf-8');
    const lines = csvText.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

    // Validate headers
    const requiredHeaders = ['name', 'department', 'position', 'email', 'score'];
    const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));

    if (missingHeaders.length > 0) {
      return res.status(400).json({
        error: `Missing required headers: ${missingHeaders.join(', ')}`
      });
    }

    const results = { imported: 0, skipped: 0, errors: [] };

    for (let i = 1; i < lines.length; i++) {
      try {
        const values = lines[i].split(',').map(v => v.trim());
        const row = {};

        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });

        // Validate required fields
        if (!row.name || !row.department || !row.position || !row.email || !row.score) {
          results.errors.push(`Row ${i + 1}: Missing required fields`);
          continue;
        }

        const score = parseFloat(row.score);
        if (isNaN(score) || score < 1 || score > 10) {
          results.errors.push(`Row ${i + 1}: Invalid score (must be 1-10)`);
          continue;
        }

        // Check for duplicate email
        const existing = await runQuery('SELECT id FROM employees WHERE email = ?', [row.email]);
        if (existing.length > 0) {
          results.skipped++;
          continue;
        }

        // Insert employee
        const result = await runOperation(`
          INSERT INTO employees (name, department, position, email, score, hire_date)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [row.name, row.department, row.position, row.email, score, new Date().toISOString().split('T')[0]]);

        // Generate evaluation and decision
        await generateInitialEvaluation(result.id, score);
        await generateDecision(result.id, score);

        results.imported++;
      } catch (error) {
        results.errors.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    res.json({
      message: `Import completed. ${results.imported} imported, ${results.skipped} skipped.`,
      results
    });
  } catch (error) {
    console.error('Error importing employees:', error);
    res.status(500).json({ error: 'Failed to import employees' });
  }
});

app.post('/api/import/evaluations', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const csvText = req.file.buffer.toString('utf-8');
    const lines = csvText.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

    // Validate headers
    const requiredHeaders = ['employee', 'period', 'quality', 'productivity', 'communication', 'leadership'];
    const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));

    if (missingHeaders.length > 0) {
      return res.status(400).json({
        error: `Missing required headers: ${missingHeaders.join(', ')}`
      });
    }

    const results = { imported: 0, skipped: 0, errors: [] };

    for (let i = 1; i < lines.length; i++) {
      try {
        const values = lines[i].split(',').map(v => v.trim());
        const row = {};

        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });

        // Validate required fields
        if (!row.employee || !row.period || !row.quality || !row.productivity || !row.communication || !row.leadership) {
          results.errors.push(`Row ${i + 1}: Missing required fields`);
          continue;
        }

        // Find employee by name
        const employee = await runQuery('SELECT id FROM employees WHERE name = ?', [row.employee]);
        if (employee.length === 0) {
          results.errors.push(`Row ${i + 1}: Employee "${row.employee}" not found`);
          continue;
        }

        const employeeId = employee[0].id;
        const scores = [row.quality, row.productivity, row.communication, row.leadership].map(s => parseFloat(s));

        if (scores.some(score => isNaN(score) || score < 1 || score > 10)) {
          results.errors.push(`Row ${i + 1}: Invalid scores (must be 1-10)`);
          continue;
        }

        // Insert evaluation
        await runOperation(`
          INSERT INTO evaluations (employee_id, period, quality, productivity, communication, leadership)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [employeeId, row.period, ...scores]);

        // Update employee score
        await updateEmployeeScore(employeeId);

        results.imported++;
      } catch (error) {
        results.errors.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    res.json({
      message: `Import completed. ${results.imported} imported, ${results.skipped} skipped.`,
      results
    });
  } catch (error) {
    console.error('Error importing evaluations:', error);
    res.status(500).json({ error: 'Failed to import evaluations' });
  }
});

// Analytics endpoints
app.get('/api/analytics/performance-chart', async (req, res) => {
  try {
    const chartData = await runQuery(`
      SELECT
        CASE
          WHEN avg_score < 6 THEN '0-6'
          WHEN avg_score < 7 THEN '6-7'
          WHEN avg_score < 8 THEN '7-8'
          WHEN avg_score < 9 THEN '8-9'
          ELSE '9-10'
        END as range,
        COUNT(*) as count
      FROM (
        SELECT e.id, COALESCE(AVG(ev.overall), e.score) as avg_score
        FROM employees e
        LEFT JOIN evaluations ev ON e.id = ev.employee_id
        GROUP BY e.id
      )
      GROUP BY range
      ORDER BY range
    `);

    res.json(chartData);
  } catch (error) {
    console.error('Error fetching performance chart:', error);
    res.status(500).json({ error: 'Failed to fetch performance chart' });
  }
});

app.get('/api/analytics/department-breakdown', async (req, res) => {
  try {
    const deptData = await runQuery(`
      SELECT department, COUNT(*) as count
      FROM employees
      GROUP BY department
      ORDER BY count DESC
    `);

    res.json(deptData);
  } catch (error) {
    console.error('Error fetching department breakdown:', error);
    res.status(500).json({ error: 'Failed to fetch department breakdown' });
  }
});

app.get('/api/analytics/top-performers', async (req, res) => {
  try {
    const topPerformers = await runQuery(`
      SELECT e.name, COALESCE(AVG(ev.overall), e.score) as score
      FROM employees e
      LEFT JOIN evaluations ev ON e.id = ev.employee_id
      GROUP BY e.id
      ORDER BY score DESC
      LIMIT 5
    `);

    res.json(topPerformers);
  } catch (error) {
    console.error('Error fetching top performers:', error);
    res.status(500).json({ error: 'Failed to fetch top performers' });
  }
});

app.get('/api/analytics/metrics', async (req, res) => {
  try {
    const metrics = await runQuery(`
      SELECT
        COUNT(DISTINCT e.id) as total_employees,
        ROUND(AVG(COALESCE(ev.overall, e.score)), 2) as avg_performance,
        COUNT(CASE WHEN d.recommendation LIKE '%Promotion%' THEN 1 END) as promotions_pending,
        COUNT(CASE WHEN d.decision = 'Pending' THEN 1 END) as pending_decisions
      FROM employees e
      LEFT JOIN evaluations ev ON e.id = ev.employee_id
      LEFT JOIN decisions d ON e.id = d.employee_id
    `);

    const totalMetrics = {
      totalEmployees: metrics.length,
      avgPerformance: metrics.reduce((sum, m) => sum + m.avg_performance, 0) / metrics.length || 0,
      promotionsPending: metrics.reduce((sum, m) => sum + m.promotions_pending, 0),
      pendingDecisions: metrics.reduce((sum, m) => sum + m.pending_decisions, 0)
    };

    res.json(totalMetrics);
  } catch (error) {
    console.error('Error fetching metrics:', error);
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

// Helper functions
async function generateInitialEvaluation(employeeId, score) {
  // Create a baseline evaluation based on the initial score
  const baseScore = Math.max(1, Math.min(10, score));

  try {
    await runOperation(`
      INSERT INTO evaluations (employee_id, period, quality, productivity, communication, leadership)
      VALUES (?, 'Initial', ?, ?, ?, ?)
    `, [employeeId, baseScore, baseScore, baseScore, baseScore]);
  } catch (error) {
    console.error('Error generating initial evaluation:', error);
  }
}

async function generateDecision(employeeId, score) {
  let recommendation, justification, priority, decisionType;

  if (score >= 8.5) {
    recommendation = 'Promotion Eligible';
    justification = 'Strong performance indicates readiness for advancement';
    priority = 'High';
    decisionType = 'promotion';
  } else if (score >= 8.0) {
    recommendation = 'Raise (3-5%)';
    justification = 'Consistent performance deserving salary adjustment';
    priority = 'Medium';
    decisionType = 'raise';
  } else if (score >= 7.5) {
    recommendation = 'Development Training';
    justification = 'Good foundation with potential for growth';
    priority = 'Medium';
    decisionType = 'training';
  } else {
    recommendation = 'Performance Improvement Plan';
    justification = 'Needs focused development to meet expectations';
    priority = 'High';
    decisionType = 'performance';
  }

  try {
    await runOperation(`
      INSERT INTO decisions (employee_id, recommendation, justification, priority, decision_type)
      VALUES (?, ?, ?, ?, ?)
    `, [employeeId, recommendation, justification, priority, decisionType]);
  } catch (error) {
    console.error('Error generating decision:', error);
  }
}

async function updateEmployeeScore(employeeId) {
  try {
    // This is handled by the view in the database
    // The employee's score is calculated from evaluations
  } catch (error) {
    console.error('Error updating employee score:', error);
  }
}

async function updateDecision(employeeId, newScore) {
  try {
    let recommendation, justification, priority, decisionType;

    if (newScore >= 8.5) {
      recommendation = 'Promotion Eligible';
      justification = 'Updated performance indicates readiness for advancement';
      priority = 'High';
      decisionType = 'promotion';
    } else if (newScore >= 8.0) {
      recommendation = 'Raise (3-5%)';
      justification = 'Updated performance deserving salary adjustment';
      priority = 'Medium';
      decisionType = 'raise';
    } else if (newScore >= 7.5) {
      recommendation = 'Development Training';
      justification = 'Updated assessment shows potential for growth';
      priority = 'Medium';
      decisionType = 'training';
    } else {
      recommendation = 'Performance Improvement Plan';
      justification = 'Updated assessment indicates need for improvement';
      priority = 'High';
      decisionType = 'performance';
    }

    await runOperation(`
      UPDATE decisions
      SET recommendation = ?, justification = ?, priority = ?, decision_type = ?, decision = 'Pending'
      WHERE employee_id = ?
    `, [recommendation, justification, priority, decisionType, employeeId]);
  } catch (error) {
    console.error('Error updating decision:', error);
  }
}

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`HR Management Backend running on http://localhost:${PORT}`);
  console.log('API endpoints:');
  console.log('  GET  /api/employees');
  console.log('  POST /api/employees');
  console.log('  GET  /api/evaluations');
  console.log('  POST /api/evaluations');
  console.log('  GET  /api/decisions');
  console.log('  PUT  /api/decisions/:id');
  console.log('  POST /api/import/employees');
  console.log('  POST /api/import/evaluations');
  console.log('  GET  /api/analytics/*');
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
    process.exit(0);
  });
});