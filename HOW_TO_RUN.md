# 🚀 How to Run Both Frontend and Backend

## ⚡ Quick Start (3 Options)

### **Option 1: Automated Script (Recommended)**

Simply double-click or run:

```bash
run-both.bat
```

This will:

- ✅ Start backend on http://localhost:5000
- ✅ Start frontend on http://localhost:5173
- ✅ Open two terminal windows automatically

---

### **Option 2: One Command**

From the project root:

```bash
# Windows (PowerShell)
Start-Process -FilePath "cmd" -ArgumentList "/k cd backend && npm start"
Start-Process -FilePath "cmd" -ArgumentList "/k npm run dev"

# Or use the batch file
run-both.bat
```

---

### **Option 3: Two Separate Terminals**

#### Terminal 1 - Backend Server:

```bash
cd backend
npm start
```

**Expected output:**

```
🚀 Server running on port 5000
📊 Environment: development
🌐 CORS Origin: http://localhost:5173
📁 Upload Path: ./uploads
🔗 API Base URL: http://localhost:5000/api
❤️  Health Check: http://localhost:5000/health
```

#### Terminal 2 - Frontend Server:

```bash
# From project root
npm run dev
```

**Expected output:**

```
VITE v7.1.8  ready in 1789 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

---

## 📋 **Before First Run - Setup Database**

Make sure you've set up the database first:

```bash
# Quick setup
cd backend/scripts
setup-db.bat

# Or manual
psql -U postgres -d capstone_db -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"
cd backend
npm run migrate
npm run seed
```

---

## 🌐 **Access Your Application**

Once both servers are running:

| Service          | URL                          | Description           |
| ---------------- | ---------------------------- | --------------------- |
| **Frontend**     | http://localhost:5173        | Main application UI   |
| **Backend API**  | http://localhost:5000/api    | API endpoints         |
| **Health Check** | http://localhost:5000/health | Backend health status |

---

## 🔐 **Test Login**

After seeding the database, use these credentials:

### Admin Account:

- **Email:** admin@gmail.com
- **Password:** admin123
- **Access:** Full admin dashboard, manage organizations, users, posts, events

### Organization Account:

- **Email:** org@gmail.com
- **Password:** org123
- **Access:** Organization dashboard, create posts and events

---

## 📝 **Full Startup Checklist**

### First Time Setup:

1. ✅ **Install Dependencies**

   ```bash
   # Backend
   cd backend
   npm install

   # Frontend (from project root)
   npm install
   ```

2. ✅ **Setup PostgreSQL**

   ```bash
   # Create database and enable UUID
   psql -U postgres -c "CREATE DATABASE capstone_db;"
   psql -U postgres -d capstone_db -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"
   ```

3. ✅ **Configure Environment**

   - Edit `backend/.env` with your PostgreSQL password

   ```env
   DB_USER=postgres
   DB_PASSWORD=your_password
   DB_NAME=capstone_db
   ```

4. ✅ **Run Migrations**

   ```bash
   cd backend
   npm run migrate
   npm run seed
   ```

5. ✅ **Start Both Servers**
   ```bash
   # From project root
   run-both.bat
   ```

### Subsequent Runs:

Just run:

```bash
run-both.bat
```

---

## 🛑 **How to Stop Servers**

### If using automated script:

- Close the terminal windows that opened

### If running manually:

- Press `Ctrl + C` in each terminal

---

## 🐛 **Troubleshooting**

### Backend won't start

**Error: "Cannot find module"**

```bash
cd backend
npm install
```

**Error: "Database connection failed"**

```bash
# Check PostgreSQL is running
# Check backend/.env credentials
psql -U postgres -d capstone_db
```

**Error: "Port 5000 already in use"**

```bash
# Find and kill the process
netstat -ano | findstr :5000
taskkill /PID <process_id> /F
```

### Frontend won't start

**Error: "Port 5173 already in use"**

```bash
# Find and kill the process
netstat -ano | findstr :5173
taskkill /PID <process_id> /F
```

**Error: "Cannot find module"**

```bash
# From project root
npm install
```

### Can't connect frontend to backend

**CORS errors:**

- Check `backend/.env` has: `CORS_ORIGIN=http://localhost:5173`
- Restart backend server

**404 errors:**

- Make sure backend is running on port 5000
- Check `.env` has: `VITE_API_URL=http://localhost:5000/api`
- Restart frontend server

---

## 📊 **Development Workflow**

```bash
# 1. Start both servers
run-both.bat

# 2. Access frontend
# Open browser: http://localhost:5173

# 3. Make changes to code
# Frontend: src/ folder - Vite will hot reload
# Backend: backend/ folder - Restart server manually

# 4. Test API directly
curl http://localhost:5000/health
curl http://localhost:5000/api/posts/public

# 5. Check logs
# Backend: Terminal 1
# Frontend: Terminal 2 + Browser DevTools (F12)
```

---

## 🔄 **Available Scripts**

### Backend (`backend/` directory):

```bash
npm start          # Start production server
npm run dev        # Start with nodemon (auto-reload)
npm run migrate    # Run database migrations
npm run seed       # Seed sample data
npm test           # Run tests
```

### Frontend (project root):

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

---

## 🎯 **Quick Commands Reference**

```bash
# Start everything (automated)
run-both.bat

# Or manually:
# Terminal 1
cd backend && npm start

# Terminal 2
npm run dev

# Setup database (first time only)
cd backend/scripts && setup-db.bat

# Reset database (if needed)
cd backend
npm run migrate
npm run seed

# Test backend
curl http://localhost:5000/health

# Stop everything
# Press Ctrl+C in both terminals
```

---

## ✅ **Verification Steps**

After starting both servers, verify they're working:

1. **Backend Health Check:**

   ```bash
   curl http://localhost:5000/health
   ```

   Should return:

   ```json
   {
     "status": "OK",
     "timestamp": "2024-...",
     "uptime": 123.456
   }
   ```

2. **Frontend Loading:**

   - Open http://localhost:5173
   - Should see the landing page

3. **API Connection:**
   - Try logging in with test credentials
   - Check browser console (F12) for errors

---

## 📚 **Related Documentation**

- [Database Setup Guide](DATABASE_SETUP_GUIDE.md)
- [Quick Start Guide](QUICK_START.md)
- [Project Analysis](PROJECT_ANALYSIS.md)
- [Backend README](backend/README.md)

---

## 🎉 **You're Ready!**

Both servers should now be running:

- ✅ Backend: http://localhost:5000
- ✅ Frontend: http://localhost:5173

Happy coding! 🚀

