# 🚀 Complete Setup Guide - Fix 401 Error

## ❌ Problem: 401 Unauthorized Error

The error happens because either:

1. ✅ Backend is running (confirmed)
2. ❌ **Database is not seeded with user data**
3. ❌ **Backend `.env` file is missing or has wrong password**

## ✅ Solution: Complete Setup in 3 Steps

### **Step 1: Configure Backend Environment**

1. Navigate to backend folder:

   ```bash
   cd backend
   ```

2. Copy the environment template:

   ```bash
   cp env.example .env
   ```

3. Edit `.env` file with your PostgreSQL password:

   ```bash
   # Use notepad or any text editor
   notepad .env
   ```

4. Update these critical values:

   ```env
   # Database Configuration
   DB_USER=postgres
   DB_PASSWORD=YOUR_ACTUAL_POSTGRES_PASSWORD
   DB_NAME=capstone_db

   # JWT Configuration (generate a random secret)
   JWT_SECRET=your_super_secret_jwt_key_change_this_to_something_random
   ```

---

### **Step 2: Setup Database**

**Option A: Automated (Recommended)**

From the project root:

```bash
cd backend/scripts
setup-db.bat
```

This will:

- Create the database
- Enable UUID extension
- Run migrations
- Seed sample data (including test users)

**Option B: Manual**

```bash
# 1. Create database
psql -U postgres -c "CREATE DATABASE capstone_db;"

# 2. Enable UUID extension
psql -U postgres -d capstone_db -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"

# 3. Run migrations
cd backend
npm run migrate

# 4. Seed data
npm run seed
```

---

### **Step 3: Restart Backend**

After setting up the database, restart the backend server:

1. Stop the current backend (Ctrl+C in the terminal)

2. Start it again:
   ```bash
   cd backend
   npm start
   ```

---

## 🔐 Test Login Credentials

After seeding, use these credentials:

### Admin Account:

```
Email: admin@gmail.com
Password: admin123
```

### Organization Account:

```
Email: org@gmail.com
Password: org123
```

---

## ✅ Verification Checklist

Run these commands to verify everything is working:

### 1. Check Backend Health

```bash
curl http://localhost:5000/health
```

Should return:

```json
{
  "status": "OK",
  "timestamp": "...",
  "uptime": ...
}
```

### 2. Check Database Connection

```bash
cd backend
node -p "const pool = require('./config/database.js').default; pool.query('SELECT COUNT(*) FROM users').then(r => console.log('Users:', r.rows[0].count))"
```

### 3. Test Login API Directly

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@gmail.com\",\"password\":\"admin123\"}"
```

Should return:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "..."
  }
}
```

---

## 🐛 Troubleshooting

### Error: "password authentication failed for user postgres"

**Solution:** Update `backend/.env` with correct PostgreSQL password

```bash
# Find your PostgreSQL password
# Common defaults: 'postgres', 'admin', 'root'

# Update .env
DB_USER=postgres
DB_PASSWORD=your_actual_password
```

### Error: "database capstone_db does not exist"

**Solution:** Create the database

```bash
psql -U postgres -c "CREATE DATABASE capstone_db;"
```

### Error: "function uuid_generate_v4() does not exist"

**Solution:** Enable UUID extension

```bash
psql -U postgres -d capstone_db -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"
```

### Error: "Invalid email or password" (but credentials are correct)

**Solution:** Database is empty, seed it

```bash
cd backend
npm run seed
```

### Error: "Cannot connect to database"

**Solutions:**

1. Check if PostgreSQL is running:

   ```bash
   # Windows
   net start postgresql-x64-14  # or your PostgreSQL version
   ```

2. Verify PostgreSQL port (default: 5432)

3. Check PostgreSQL service status in Task Manager

---

## 📋 Quick Setup Commands (Copy & Paste)

```bash
# 1. Create .env file
cd backend
cp env.example .env

# 2. Edit .env (UPDATE DB_PASSWORD!)
notepad .env

# 3. Setup database (automated)
cd scripts
setup-db.bat
cd ../..

# 4. Restart backend
# Stop current backend (Ctrl+C), then:
cd backend
npm start

# 5. In a new terminal, start frontend
npm run dev
```

---

## 🎯 What Happens When You Login?

1. **Frontend** sends email + password to `http://localhost:5000/api/auth/login`
2. **Backend** checks database for user with that email
3. **Backend** compares password hash
4. **Backend** returns user data + JWT token
5. **Frontend** stores token in localStorage
6. **Frontend** includes token in all future API requests

---

## 🔄 Database Schema

The database has 4 main tables:

```
users
├── id (UUID)
├── email (unique)
├── password_hash
├── name
├── role (admin | organization)
└── organization_id (FK to organizations)

organizations
├── id (UUID)
├── name
├── email (unique)
├── description
├── contact_person
└── status (pending | approved | rejected)

posts
├── id (UUID)
├── title
├── content
├── author_id (FK to users)
├── organization_id (FK to organizations)
├── status (draft | published | scheduled)
├── category
└── ... (views, likes, etc.)

events
├── id (UUID)
├── title
├── description
├── date
├── time
├── location
├── category (event | deadline | activity)
├── created_by (FK to users)
└── organization_id (FK to organizations)
```

---

## 📁 Project Structure

```
capstone1.1/
├── backend/
│   ├── .env                    ← CREATE THIS!
│   ├── env.example             ← Copy from here
│   ├── server.js
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── scripts/
│   │   ├── migration.sql
│   │   ├── migrate.js
│   │   ├── seed.js
│   │   └── setup-db.bat        ← Use this!
│   └── package.json
├── src/
│   ├── store/
│   │   └── authStore.js        ← Login logic
│   └── utils/
│       └── api.js              ← API client
├── run-both.bat                ← Start both servers
└── HOW_TO_RUN.md
```

---

## 🎉 Success!

After completing these steps:

1. ✅ Backend running on http://localhost:5000
2. ✅ Frontend running on http://localhost:5173
3. ✅ Database created and seeded
4. ✅ Can login with test credentials

**Try it now:**

1. Go to http://localhost:5173
2. Click "Sign In"
3. Enter: `admin@gmail.com` / `admin123`
4. Should redirect to admin dashboard!

---

## 📞 Still Having Issues?

Common mistakes:

- [ ] Forgot to create `.env` file
- [ ] Wrong PostgreSQL password in `.env`
- [ ] Didn't run database migrations
- [ ] Didn't seed the database
- [ ] PostgreSQL service not running
- [ ] Using wrong port (backend should be 5000)

**Debug checklist:**

1. Check backend terminal for errors
2. Check browser console (F12) for errors
3. Check PostgreSQL is running
4. Verify `.env` file exists and has correct password
5. Verify database exists: `psql -U postgres -l | grep capstone`
6. Verify users exist: `psql -U postgres -d capstone_db -c "SELECT * FROM users;"`

---

## 🚀 Next Steps

Once login works:

1. Test organization features
2. Create posts
3. Create events
4. Test calendar functionality
5. Test file uploads
6. Build frontend stores (posts, events, organizations)

Happy coding! 🎉
