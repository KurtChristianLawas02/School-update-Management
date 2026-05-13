# 🔧 Fix 401 Unauthorized Error - Complete Solution

## 📊 **Current Status**

✅ **What's Working:**

- Backend server is RUNNING on port 5000
- Frontend server is RUNNING on port 5173
- `.env` file EXISTS with correct configuration
- API endpoint is accessible

❌ **What's Not Working:**

- Login returns: `{"success":false,"message":"Invalid email or password"}`
- This means: **Database is empty (no users)**

---

## 🎯 **Root Cause**

The database hasn't been seeded with test users yet. Even though the tables were created via migrations, they're empty.

---

## ✅ **Solution: Seed the Database**

### **Option 1: Automated Setup Script (Recommended)**

Run this single command:

```bash
cd backend/scripts
setup-db.bat
```

This will:

1. Create database (if needed)
2. Enable UUID extension
3. Run migrations
4. **Seed test users** ← This is what we need!

### **Option 2: Manual Seed Only**

If you've already run migrations and just need to add test users:

```bash
cd backend
npm run seed
```

### **Option 3: Using PostgreSQL GUI/Command Line**

If you prefer using pgAdmin or Windows Command Prompt:

1. Open **pgAdmin** or **Windows Command Prompt** (not Git Bash)

2. Connect to your database:

   ```sql
   -- In pgAdmin or psql
   \c capstone_db
   ```

3. Check if users exist:

   ```sql
   SELECT email, role FROM users;
   ```

4. If empty, run the seed script from Node:
   ```bash
   # In Windows Command Prompt (not Git Bash)
   cd C:\Users\jvyag\OneDrive\Desktop\Capstone1.1\capstone1.1\backend
   npm run seed
   ```

---

## 🔐 **Test Users Created by Seed Script**

After seeding, these users will exist:

### Admin User:

```
Email: admin@gmail.com
Password: admin123
Role: admin
```

### Organization User:

```
Email: org@gmail.com
Password: org123
Role: organization
Associated with: "BSIT Department"
```

Plus several more sample organizations and posts!

---

## ✅ **Verify the Fix**

### Step 1: Test Login API via Terminal

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@gmail.com\",\"password\":\"admin123\"}"
```

**Expected Response (SUCCESS):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "...",
      "email": "admin@gmail.com",
      "name": "Admin User",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI..."
  }
}
```

**Current Response (FAIL):**

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### Step 2: Test in Browser

1. Go to http://localhost:5173
2. Click "Sign In"
3. Enter:
   - Email: `admin@gmail.com`
   - Password: `admin123`
4. Click "Sign In"
5. Should redirect to Admin Dashboard!

---

## 🐛 **Troubleshooting**

### Issue 1: "npm run seed" doesn't output anything

**Possible Causes:**

- Database connection failed
- Seed script has an error

**Solutions:**

1. Check backend terminal for errors

2. Run seed script with verbose output:

   ```bash
   cd backend
   node scripts/seed.js
   ```

3. Check if database exists:
   - Open pgAdmin
   - Look for "capstone_db" database
   - If not there, create it:
     ```sql
     CREATE DATABASE capstone_db;
     ```

### Issue 2: "Database connection error"

**Check `.env` file:**

```bash
cd backend
cat .env
```

Should have:

```env
DB_USER=postgres
DB_PASSWORD=postgres123  # Your actual password!
DB_NAME=capstone_db
```

**Test connection:**

- Open pgAdmin
- Try connecting with same credentials
- If it fails, your password is wrong

### Issue 3: Seed runs but users still don't exist

**Check for errors in seed script:**

1. Add error logging to `backend/scripts/seed.js`:

   ```javascript
   // At the top, after imports
   process.on("unhandledRejection", (err) => {
     console.error("Unhandled rejection:", err);
   });
   ```

2. Run again:
   ```bash
   node scripts/seed.js
   ```

---

## 📋 **Complete Step-by-Step Fix**

### **Windows Command Prompt** (Recommended - Not Git Bash):

```cmd
REM 1. Navigate to project
cd C:\Users\jvyag\OneDrive\Desktop\Capstone1.1\capstone1.1

REM 2. Check if database exists (using pgAdmin or psql if available)
REM    If not, create it

REM 3. Run seed script
cd backend
npm run seed

REM 4. Verify it worked
node -e "import('./config/database.js').then(db => db.default.query('SELECT email FROM users').then(r => console.log('Users:', r.rows)))"

REM 5. Test login
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@gmail.com\",\"password\":\"admin123\"}"
```

### **Or use the automated script:**

```bash
# Double-click this file or run:
quick-fix-401.bat
```

---

## 🎯 **Why This Happens**

The migration script creates the **structure** (tables, columns, indexes):

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255),
  ...
);
```

But it doesn't add any **data** (rows). That's what the seed script does:

```javascript
// seed.js
await User.create({
  email: 'admin@gmail.com',
  password: 'admin123',
  ...
});
```

---

## 🔍 **Quick Diagnostic**

Run this to see current state:

```bash
# Check backend health
curl http://localhost:5000/health

# Check if .env exists
ls backend/.env

# Try to login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@gmail.com\",\"password\":\"admin123\"}"
```

If login fails with "Invalid email or password", database needs seeding.

---

## ✅ **Final Checklist**

Before trying to login again:

- [ ] Backend server is running (`npm start` in backend/)
- [ ] Frontend server is running (`npm run dev` in root)
- [ ] `.env` file exists in backend/ with correct password
- [ ] Database "capstone_db" exists in PostgreSQL
- [ ] UUID extension is enabled
- [ ] **Migrations have been run** (`npm run migrate`)
- [ ] **Database has been seeded** (`npm run seed`) ← **CRITICAL!**

---

## 🚀 **After It Works**

Once login succeeds, you should be able to:

1. ✅ Login as admin (`admin@gmail.com` / `admin123`)
2. ✅ Login as organization (`org@gmail.com` / `org123`)
3. ✅ See sample posts on homepage
4. ✅ See sample events in calendar
5. ✅ Manage organizations (admin only)
6. ✅ Create posts (organization users)
7. ✅ Create events (organization users)

---

## 📞 **Need More Help?**

If seeding still doesn't work, share the output of:

```bash
cd backend
node scripts/seed.js
```

This will show any errors that occur during seeding.

Happy coding! 🎉
