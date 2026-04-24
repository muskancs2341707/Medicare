# 🚀 HR Management Platform - Quick Start

## ⚡ One-Click Startup (Windows)

**Double-click this file:** `start.bat`

That's it! Your HR platform will be running at: **http://localhost:3001**

## 📋 What the startup script does:

1. ✅ Installs all dependencies (`npm install`)
2. ✅ Sets up the database with sample data (`npm run init-db`)
3. ✅ Starts the backend server (`npm start`)
4. ✅ Opens your browser to the application

## 🎯 Features Ready to Use:

- 👥 **Employee Management** - Add, edit, delete employees
- 📊 **Performance Analytics** - Real-time charts and metrics
- 📤 **CSV Import/Export** - Bulk data operations
- 🎯 **HR Decision Support** - Automated recommendations
- 🔍 **Advanced Filtering** - Search and filter all data

## 🛠️ Manual Startup (Alternative):

```bash
npm install
npm run init-db
npm start
```

Then visit: **http://localhost:3001**

## ❗ Critical: Access Method

### ✅ CORRECT WAY:
- Visit: **http://localhost:3001** (served by backend)
- Backend provides data and serves the frontend

### ❌ WRONG WAY:
- Double-clicking `index.html` directly
- Opening via `file://` protocol
- This causes API connection failures

## 🆘 Troubleshooting:

**"No data showing"** → Make sure you're accessing http://localhost:3001, not opening index.html directly

**"Backend not running"** → Run `start.bat` or `npm start`

**"Connection failed"** → Check if port 3001 is available, try `npm start` again

**Questions?** Check the detailed documentation in `BACKEND_README.md`

---

**Ready? Double-click `start.bat` and start managing! 🎉**
```

**Step C**: Upload employees_sample.csv
```
Option 1: Drag employees_sample.csv into the upload area
Option 2: Click upload area and browse to employees_sample.csv
```

**Step D**: Process the import
```
Click [Process Import] button
↓
System validates data
↓
Shows success message with count
↓
New employees appear in directory
↓
Auto-evaluations and recommendations created
```

### What Happens:
- ✓ 8 new employees added
- ✓ 8 evaluations auto-created  
- ✓ 8 HR recommendations auto-generated
- ✓ Employees categorized (promotion/raise/training)
- ✓ Metrics updated in real-time
- ✓ Analytics charts update

---

## Step 4: View the Results

### Check the Employees Table
```
Navigate to: #employees (Employees section)
↓
Scroll through the new employees
↓
Click [Edit] or [Delete] on any employee
```

### View the Evaluations
```
Navigate to: #evaluations (Evaluations section)  
↓
See all imported evaluations
↓
Filter by department or period
↓
Click [Export] to download individual evaluation as CSV
```

### Check the Decisions
```
Navigate to: #decisions (Decisions section)
↓
See auto-generated recommendations
↓
Notice the "Promotion", "Raise", "Training", "Performance" types
↓
Make a decision by selecting "Approve/Pending/Reject"
```

### Review the Analytics
```
Navigate to: #dashboard (top)
↓
Scroll to "Performance Analytics"
↓
See performance distribution chart
↓
View department breakdown
↓
Check top performers list
```

---

## Step 5: Import Evaluations (Advanced)

### Test Import #2: Add Evaluations

**Step A**: Go back to Import
```
Click [Import Data] button
```

**Step B**: Change import type
```
Select "Import Evaluations" radio button
```

**Step C**: Upload evaluations_sample.csv
```
Go to "Upload CSV" tab
Drag evaluations_sample.csv into upload area
```

**Step D**: Process
```
Click [Process Import]
↓
System validates evaluation data
↓
Links evaluations to existing employees
↓
Updates employee performance scores
↓
Recalculates HR recommendations
```

### What Happens:
- ✓ 8 new evaluations for Q1 2026
- ✓ Employee scores updated based on evaluations
- ✓ HR decisions re-categorized
- ✓ Performance metrics recalculated

---

## Step 6: Export Data

### Export Individual Evaluation
```
Go to: Evaluations section (#evaluations)
↓
Find any evaluation row
↓
Click [Download] icon (bottom right of row)
↓
Wait for CSV file download
↓
Open in Excel/spreadsheet app
```

### Export Full HR Report
```
Go to: Decisions section (#decisions)
↓
Click [Generate Report] button
↓
Report downloads as CSV
↓
Includes summary statistics
↓
Shows breakdown by decision type
```

---

## Step 7: Download CSV Template (For Your Own Data)

### Get Employee Template
```
Click [Import Data]
↓
Select "Import Employees"
↓
Go to "Template" tab
↓
Click [Download Template]
↓
Opens employees_template.csv in downloads
↓
Modify with your data
↓
Save and import back
```

### Get Evaluation Template
```
Click [Import Data]
↓
Select "Import Evaluations"
↓
Go to "Template" tab
↓
Click [Download Template]
↓
Opens evaluations_template.csv
↓
Add your Q1/Q2/Q3 evaluation data
↓
Import back into system
```

---

## Step 8: Make HR Decisions

### Approve/Reject Recommendations
```
Go to: Decisions section
↓
Each row has a decision dropdown
↓
Click dropdown: "Choose Action"
↓
Select: Approve / Pending / Reject
↓
System records your decision
↓
Metrics update in real-time
↓
Decision status visible in list
```

### Track Decision Progress
```
Check the "Pending Decisions" metric
↓
Updates as you approve/reject
↓
Use filters to see promotion candidates
↓
Filter by decision type (promotion/raise/training)
```

---

## Step 9: Add Employees Manually

### Add Single Employee (No CSV Needed)
```
Go to: Employees section (#employees)
↓
Click [Add Employee] button
↓
Fill in the form:
  - Name
  - Department
  - Position
  - Email
↓
Click [Save Employee]
↓
New employee appears in table
↓
Auto-assigned random initial score (6.5-8.5)
```

---

## Step 10: Search & Filter

### Search Employees
```
Go to: Employees section
↓
Type in search box (name, department, position)
↓
Click [Search] or press Enter
↓
Table filters to matches
↓
Results show matching employees
```

### Filter Evaluations by Department
```
Go to: Evaluations section
↓
Use dropdown: "All Departments"
↓
Select a department (IT, HR, Sales, Marketing)
↓
Table shows only that department
```

### Filter Decisions by Type
```
Go to: Decisions section
↓
Use dropdown: "All Decisions"
↓
Select type:
  - Promotion Eligible
  - Raise Candidate
  - Training Needed
  - Performance Concern
↓
Table shows only that type
```

---

## 📊 CSV Format Reference

### Employee CSV - Correct Format
```
name,department,position,email,score
Alice,IT,Developer,alice@co.com,8.5
Bob,Sales,Manager,bob@co.com,7.9
Carol,HR,Recruiter,carol@co.com,8.1
```

### Evaluation CSV - Correct Format
```
employee,period,quality,productivity,communication,leadership
Alice,Q1-2026,9,8,8,8
Bob,Q1-2026,8,8,7,8
Carol,Q1-2026,8,8,8,8
```

### ❌ Common Mistakes to Avoid
- ❌ Extra spaces in headers
- ❌ Missing columns
- ❌ Employee name doesn't match exactly
- ❌ Scores outside 1-10 range
- ❌ Wrong period format (use "Q1-2026")

---

## 🎯 Common Tasks

### Task: Update all Q2 scores
1. Create `evaluations_q2.csv` with Q2 data
2. Click Import Data
3. Select "Import Evaluations"
4. Upload Q2 file
5. Process import
6. View updated recommendations

### Task: Add new department
1. Create `new_dept.csv` with new employees
2. Click Import Data
3. Select "Import Employees"
4. Upload file
5. Process import
6. See new department in analytics

### Task: Export all high performers
1. Go to Evaluations
2. Filter by department (if needed)
3. Click "Generate Report"
4. Open exported CSV
5. Filter in spreadsheet for scores > 8.5

### Task: Plan promotions
1. Go to Decisions
2. Filter by "Promotion Eligible"
3. Review all candidates
4. Click each to view details
5. Approve/reject promotion
6. Generate report for management

---

## ⚠️ Important Notes

### Data Persistence
- Data is stored in browser memory
- **Clearing browser cache will delete all data**
- **Solution**: Export data as CSV before clearing cache

### Backups
```
Best Practice:
1. Regularly export evaluations
2. Keep CSV files in Documents folder
3. Re-import after browser reset
```

### Large Datasets
```
Performance:
- 100 employees: Instant
- 1000 employees: <5 seconds
- 10000+ employees: May take 10-30 seconds
```

---

## 🆘 Troubleshooting

### Issue: "CSV not importing"
**Solution**: Verify CSV format
- Check header names match exactly
- Make sure commas separate columns
- Ensure no extra spaces in headers
- Download template to verify format

### Issue: "Employee not found"
**Solution**: Employee name must match exactly
- Check capitalization
- No extra spaces
- Spelling must be exact
- Try searching first to see exact name

### Issue: "Analytics not showing"
**Solution**: Refresh browser
- Close import modal
- Click Dashboard tab
- Metrics and charts should appear
- Scroll down to see analytics

### Issue: "Data disappeared"
**Solution**: Browser cache cleared
- Re-import from CSV backup
- Check Downloads folder for exports
- Cannot recover if not exported

---

## 📞 Support & Tips

### Got Questions?
1. Check README.md for full documentation
2. Review ENHANCEMENT_SUMMARY.md for features
3. Examine sample CSV files for format
4. Check the HTML comments in source code

### Pro Tips
```
✓ Always export before clearing browser data
✓ Use templates to ensure correct format
✓ Start with small imports to test format
✓ Archive weekly exports for compliance
✓ Use "Generate Report" for decision trails
```

---

## ✨ What's Next?

Once you master the basics:
- ✓ Import your real employee data
- ✓ Create quarterly evaluations in CSV
- ✓ Make HR decisions using the system
- ✓ Export reports for stakeholders
- ✓ Use analytics for planning

---

**Ready to go?** 🚀  
Open `index.html` and click **"Import Data"** to start!

**Questions?** See ENHANCEMENT_SUMMARY.md for technical details

**Enjoy the HR Management Platform!** 📊
