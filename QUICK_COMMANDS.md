# ⚡ Quick Commands Reference

## 🚀 **Start Everything**

```bash
# Start both servers (opens 2 terminals)
run-both.bat
```

---

## 🔧 **Individual Commands**

### Start Backend:

```bash
cd backend
npm start
```

### Start Frontend:

```bash
npm run dev
```

### Seed Database:

```bash
cd backend
npm run seed
```

### Run Migrations:

```bash
cd backend
npm run migrate
```

---

## 🧪 **Testing**

### Test Backend Health:

```bash
curl http://localhost:5000/health
```

### Test Login:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@gmail.com\",\"password\":\"admin123\"}"
```

### Run Diagnostic:

```bash
./diagnose.bat
```

---

## 🔐 **Login Credentials**

**Admin:**

- Email: `admin@gmail.com`
- Password: `admin123`

**Organization:**

- Email: `org@gmail.com`
- Password: `org123`

---

## 🌐 **URLs**

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/health

---

## 🐛 **Quick Fixes**

### Fix 401 Error:

```bash
cd backend
npm run seed
```

### Reset Database:

```bash
cd backend/scripts
setup-db.bat
```

### Restart Everything:

```bash
# Press Ctrl+C in both terminals, then:
run-both.bat
```

---

## 📁 **Important Files**

- `backend/.env` - Database & JWT configuration
- `backend/scripts/migration.sql` - Database schema
- `backend/scripts/seed.js` - Sample data
- `src/utils/api.js` - Frontend API client
- `src/store/authStore.js` - Authentication state

---

## 🔄 **NPM Scripts**

### Backend (`cd backend`):

```bash
npm start          # Start server
npm run dev        # Start with nodemon
npm run migrate    # Run migrations
npm run seed       # Seed database
npm test           # Run tests
```

### Frontend:

```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview build
npm run lint       # Run linter
```
