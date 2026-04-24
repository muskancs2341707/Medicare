const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database path
const dbPath = path.join(__dirname, 'hr_database.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
  }
});

// Create tables
const createTables = () => {
  // Employees table
  db.run(`
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      position TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      score REAL NOT NULL CHECK(score >= 1 AND score <= 10),
      status TEXT DEFAULT 'Active',
      hire_date TEXT,
      created_date TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating employees table:', err.message);
    else console.log('Employees table ready.');
  });

  // Evaluations table
  db.run(`
    CREATE TABLE IF NOT EXISTS evaluations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employee_id INTEGER NOT NULL,
      period TEXT NOT NULL,
      quality REAL NOT NULL CHECK(quality >= 1 AND quality <= 10),
      productivity REAL NOT NULL CHECK(productivity >= 1 AND productivity <= 10),
      communication REAL NOT NULL CHECK(communication >= 1 AND communication <= 10),
      leadership REAL NOT NULL CHECK(leadership >= 1 AND leadership <= 10),
      overall REAL GENERATED ALWAYS AS ((quality + productivity + communication + leadership) / 4) STORED,
      status TEXT DEFAULT 'Complete',
      created_date TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (employee_id) REFERENCES employees (id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creating evaluations table:', err.message);
    else console.log('Evaluations table ready.');
  });

  // Decisions table
  db.run(`
    CREATE TABLE IF NOT EXISTS decisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employee_id INTEGER NOT NULL,
      recommendation TEXT NOT NULL,
      justification TEXT,
      priority TEXT DEFAULT 'Medium',
      decision TEXT DEFAULT 'Pending',
      decision_type TEXT,
      created_date TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (employee_id) REFERENCES employees (id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creating decisions table:', err.message);
    else console.log('Decisions table ready.');
  });

  // Insert sample data
  insertSampleData();
};

// Insert sample data
const insertSampleData = () => {
  // Sample employees
  const employees = [
    ['Alice Cooper', 'IT', 'Senior Developer', 'alice@company.com', 8.9],
    ['David Chen', 'Marketing', 'Marketing Manager', 'david@company.com', 8.4],
    ['Patricia Lee', 'Sales', 'Sales Director', 'patricia@company.com', 8.3],
    ['Thomas Green', 'HR', 'HR Specialist', 'thomas@company.com', 7.9],
    ['Rebecca White', 'Finance', 'Financial Analyst', 'rebecca@company.com', 8.0],
    ['Kevin Martinez', 'IT', 'Junior Developer', 'kevin@company.com', 7.6],
    ['Linda Garcia', 'Operations', 'Operations Manager', 'linda@company.com', 7.8],
    ['Charles Thompson', 'Sales', 'Sales Associate', 'charles@company.com', 8.2]
  ];

  employees.forEach(emp => {
    db.run(`
      INSERT OR IGNORE INTO employees (name, department, position, email, score, hire_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [...emp, '2023-01-15'], function(err) {
      if (err) {
        console.error('Error inserting employee:', err.message);
      } else if (this.changes > 0) {
        console.log(`Inserted employee: ${emp[0]}`);
      }
    });
  });

  // Sample evaluations will be inserted after employees
  setTimeout(() => {
    insertSampleEvaluations();
  }, 1000);
};

// Insert sample evaluations
const insertSampleEvaluations = () => {
  const evaluations = [
    [1, 'Q1-2026', 9, 8, 8, 8], // Alice
    [2, 'Q1-2026', 8, 8, 9, 8], // David
    [3, 'Q1-2026', 8, 9, 8, 8], // Patricia
    [4, 'Q1-2026', 8, 8, 7, 8], // Thomas
    [5, 'Q1-2026', 8, 7, 8, 8], // Rebecca
    [6, 'Q1-2026', 8, 7, 7, 8], // Kevin
    [7, 'Q1-2026', 8, 8, 8, 7], // Linda
    [8, 'Q1-2026', 8, 8, 8, 8]  // Charles
  ];

  evaluations.forEach(eval => {
    db.run(`
      INSERT OR IGNORE INTO evaluations (employee_id, period, quality, productivity, communication, leadership)
      VALUES (?, ?, ?, ?, ?, ?)
    `, eval, function(err) {
      if (err) {
        console.error('Error inserting evaluation:', err.message);
      } else if (this.changes > 0) {
        console.log(`Inserted evaluation for employee ID: ${eval[0]}`);
      }
    });
  });

  // Generate decisions after evaluations
  setTimeout(() => {
    generateDecisions();
  }, 1000);
};

// Generate HR decisions based on scores
const generateDecisions = () => {
  db.all(`
    SELECT e.id, e.name, e.department, e.position, e.score,
           AVG(ev.overall) as avg_score
    FROM employees e
    LEFT JOIN evaluations ev ON e.id = ev.employee_id
    GROUP BY e.id
  `, [], (err, rows) => {
    if (err) {
      console.error('Error fetching employees for decisions:', err.message);
      return;
    }

    rows.forEach(emp => {
      let recommendation, justification, priority, decisionType;

      const score = emp.avg_score || emp.score;

      if (score >= 8.5) {
        recommendation = 'Promotion Eligible';
        justification = 'Consistently exceeds expectations with outstanding performance';
        priority = 'High';
        decisionType = 'promotion';
      } else if (score >= 8.0) {
        recommendation = 'Raise (3-5%)';
        justification = 'Strong performer deserving salary adjustment';
        priority = 'Medium';
        decisionType = 'raise';
      } else if (score >= 7.5) {
        recommendation = 'Development Training';
        justification = 'Good foundation with room for growth through training';
        priority = 'Medium';
        decisionType = 'training';
      } else {
        recommendation = 'Performance Improvement Plan';
        justification = 'Needs focused development to meet expectations';
        priority = 'High';
        decisionType = 'performance';
      }

      db.run(`
        INSERT OR IGNORE INTO decisions (employee_id, recommendation, justification, priority, decision_type)
        VALUES (?, ?, ?, ?, ?)
      `, [emp.id, recommendation, justification, priority, decisionType], function(err) {
        if (err) {
          console.error('Error inserting decision:', err.message);
        } else if (this.changes > 0) {
          console.log(`Generated decision for: ${emp.name}`);
        }
      });
    });
  });
};

// Initialize database
createTables();

// Close database connection after setup
setTimeout(() => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database setup complete. Run "npm start" to start the server.');
    }
  });
}, 3000);