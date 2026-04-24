# HR Management Platform - Backend Integration

## 🚀 Overview

This enhanced HR Management Platform now includes a full backend API built with Node.js, Express, and SQLite. The application provides persistent data storage, RESTful API endpoints, and real-time analytics.

## 🏗️ Architecture

### Backend Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite3
- **File Upload**: Multer
- **CORS**: Enabled for frontend integration

### Database Schema
- **employees**: Employee records with performance scores
- **evaluations**: Performance evaluation data
- **decisions**: HR recommendations and decisions

### API Endpoints
- `GET /api/employees` - List all employees
- `POST /api/employees` - Create employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee
- `GET /api/evaluations` - List evaluations with filters
- `POST /api/evaluations` - Create evaluation
- `GET /api/decisions` - List decisions with filters
- `PUT /api/decisions/:id` - Update decision status
- `POST /api/import/*` - CSV import endpoints
- `GET /api/analytics/*` - Analytics data

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## 🛠️ Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Initialize Database
```bash
npm run init-db
```
This creates `hr_database.db` and populates it with sample data.

### 3. Start the Backend Server
```bash
npm start
```
Server runs on `http://localhost:3001`

### 4. Open the Frontend
Open `index.html` in your browser, or serve it through the backend:
```
http://localhost:3001
```

## 📁 Project Structure

```
hr-management-platform/
├── index.html              # Frontend UI
├── styles.css              # Frontend styling
├── script.js               # Frontend logic (API integration)
├── package.json            # Backend dependencies
├── server.js               # Express server & API routes
├── init-db.js              # Database initialization
├── hr_database.db          # SQLite database (created)
├── employees_sample.csv    # Sample data
├── evaluations_sample.csv  # Sample data
└── README.md              # This file
```

## 🔧 Configuration

### Backend Port
Default: `3001`
Change in `server.js`:
```javascript
const PORT = process.env.PORT || 3001;
```

### Database Path
Default: `hr_database.db` in project root
Change in `server.js`:
```javascript
const dbPath = path.join(__dirname, 'hr_database.db');
```

### CORS Origins
Currently allows all origins. For production, restrict to your domain:
```javascript
app.use(cors({
  origin: 'https://yourdomain.com'
}));
```

## 🚀 Usage

### Starting the Application

1. **Terminal 1**: Start backend
   ```bash
   npm start
   ```

2. **Terminal 2**: Serve frontend (optional)
   ```bash
   npx http-server -p 8080
   ```

3. **Browser**: Open `http://localhost:3001`

### API Testing

Test endpoints with curl:

```bash
# Get all employees
curl http://localhost:3001/api/employees

# Create employee
curl -X POST http://localhost:3001/api/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","department":"IT","position":"Developer","email":"john@example.com","score":8.5}'

# Get analytics
curl http://localhost:3001/api/analytics/metrics
```

## 📊 Database Schema

### Employees Table
```sql
CREATE TABLE employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  position TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  score REAL NOT NULL CHECK(score >= 1 AND score <= 10),
  status TEXT DEFAULT 'Active',
  hire_date TEXT,
  created_date TEXT DEFAULT CURRENT_TIMESTAMP
);
```

### Evaluations Table
```sql
CREATE TABLE evaluations (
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
);
```

### Decisions Table
```sql
CREATE TABLE decisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL,
  recommendation TEXT NOT NULL,
  justification TEXT,
  priority TEXT DEFAULT 'Medium',
  decision TEXT DEFAULT 'Pending',
  decision_type TEXT,
  created_date TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees (id) ON DELETE CASCADE
);
```

## 🔄 Data Flow

### Employee Creation
1. Frontend → POST `/api/employees`
2. Backend validates data
3. Creates employee record
4. Auto-generates initial evaluation
5. Auto-generates HR decision
6. Returns success

### CSV Import
1. Frontend uploads file → POST `/api/import/employees`
2. Backend parses CSV
3. Validates each row
4. Creates records with relationships
5. Updates analytics
6. Returns import summary

### Analytics Update
1. Frontend requests → GET `/api/analytics/*`
2. Backend queries database
3. Calculates metrics in real-time
4. Returns formatted data
5. Frontend renders charts

## 🛡️ Security Features

- Input validation on all endpoints
- SQL injection prevention (parameterized queries)
- CORS configuration
- File upload restrictions (CSV only)
- Score range validation (1-10)

## 📈 Performance

### Database Optimization
- Indexed foreign keys
- Generated columns for calculations
- Connection pooling ready
- Query optimization for analytics

### API Performance
- Parallel data loading
- Efficient JSON responses
- Streaming for large datasets
- Caching ready for production

## 🔧 Development

### Adding New API Endpoints

1. Add route in `server.js`:
```javascript
app.get('/api/new-endpoint', async (req, res) => {
  // Implementation
});
```

2. Add frontend call in `script.js`:
```javascript
async function callNewEndpoint() {
  return await apiRequest('/new-endpoint');
}
```

### Database Schema Changes

1. Update `init-db.js` with new table/migrations
2. Run `npm run init-db` to recreate database
3. Update API endpoints accordingly

### Frontend-Backend Sync

- Frontend automatically reloads data after mutations
- Real-time metrics updates
- Error handling with user feedback

## 🚀 Deployment

### Production Setup

1. **Environment Variables**:
   ```bash
   export PORT=3001
   export NODE_ENV=production
   ```

2. **Database Backup**:
   ```bash
   cp hr_database.db hr_database_backup.db
   ```

3. **Process Manager**:
   ```bash
   npm install -g pm2
   pm2 start server.js --name hr-platform
   ```

4. **Reverse Proxy** (nginx example):
   ```nginx
   server {
     listen 80;
     server_name yourdomain.com;

     location / {
       proxy_pass http://localhost:3001;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
     }
   }
   ```

## 🐛 Troubleshooting

### Backend Won't Start
```bash
# Check Node.js version
node --version

# Check if port 3001 is available
netstat -an | grep 3001

# Check database file
ls -la hr_database.db
```

### Frontend Can't Connect
```bash
# Check backend is running
curl http://localhost:3001/api/employees

# Check CORS headers
curl -I http://localhost:3001

# Check API_BASE in script.js
grep "API_BASE" script.js
```

### Database Issues
```bash
# Recreate database
rm hr_database.db
npm run init-db

# Check database integrity
sqlite3 hr_database.db ".integrity_check"
```

### CSV Import Fails
- Check CSV format matches template
- Verify headers are lowercase
- Ensure no special characters in data
- Check file encoding (UTF-8)

## 📊 Monitoring

### Health Check
```bash
curl http://localhost:3001/api/employees | head -5
```

### Database Stats
```bash
sqlite3 hr_database.db "SELECT COUNT(*) FROM employees;"
sqlite3 hr_database.db "SELECT COUNT(*) FROM evaluations;"
sqlite3 hr_database.db "SELECT COUNT(*) FROM decisions;"
```

### API Logs
Server logs all requests and errors to console.

## 🔄 Backup & Recovery

### Database Backup
```bash
# Daily backup script
cp hr_database.db "backup_$(date +%Y%m%d).db"
```

### Data Export
```bash
# Export all data as JSON
curl http://localhost:3001/api/employees > employees_backup.json
curl http://localhost:3001/api/evaluations > evaluations_backup.json
curl http://localhost:3001/api/decisions > decisions_backup.json
```

## 🎯 Next Steps

### Planned Enhancements
- User authentication & authorization
- Role-based access control
- Advanced reporting & dashboards
- Email notifications for decisions
- Performance trend analysis
- Employee self-service portal

### Scaling Considerations
- Database migration to PostgreSQL
- Redis caching layer
- Load balancer setup
- API rate limiting
- File storage for documents

---

## 📞 Support

### Quick Start Issues
1. Run `npm install` - ensure all dependencies install
2. Run `npm run init-db` - check for database creation
3. Run `npm start` - verify server starts on port 3001
4. Open browser to `http://localhost:3001`

### API Documentation
All endpoints documented in `server.js` comments.

### Frontend Integration
Frontend automatically connects to backend API. No configuration needed.

---

**Ready to launch?** 🚀

1. `npm install`
2. `npm run init-db`
3. `npm start`
4. Open `http://localhost:3001`

Your HR Management Platform with full backend is now running!