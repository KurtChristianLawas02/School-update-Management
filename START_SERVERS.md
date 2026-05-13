# 🚀 How to Start Both Servers

## Quick Start

### Option 1: Use Startup Scripts (Recommended)

#### Windows

```bash
# Start both servers simultaneously
./start-all.bat
```

#### Linux/Mac

```bash
# Make script executable (first time only)
chmod +x start-all.sh

# Start both servers simultaneously
./start-all.sh
```

### Option 2: Manual Start (Two Terminals)

#### Terminal 1 - Backend Server

```bash
cd backend
npm start
```

Backend will run on: **http://localhost:5000**

#### Terminal 2 - Frontend Server

```bash
npm run dev
```

Frontend will run on: **http://localhost:5173**

---

## 📋 Prerequisites

### 1. Node.js and npm

Make sure you have Node.js installed (v18 or higher):

```bash
node --version
npm --version
```

### 2. PostgreSQL Database

You need PostgreSQL installed and running:

```bash
# Check if PostgreSQL is installed
psql --version
```

### 3. Install Dependencies

#### Backend Dependencies

```bash
cd backend
npm install
```

#### Frontend Dependencies

```bash
npm install
```

---

## 🗄️ Database Setup

### Step 1: Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE capstone_db;

# Exit psql
\q
```

### Step 2: Configure Environment Variables

Edit `backend/.env` file:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=capstone_db
DB_USER=postgres
DB_PASSWORD=your_password_here
JWT_SECRET=your_secret_key_here
```

### Step 3: Run Migrations

```bash
cd backend
npm run migrate
```

### Step 4: Seed Database (Optional)

```bash
cd backend
npm run seed
```

---

## 🔐 Default Test Accounts

After seeding, you can login with:

### Admin Account

- **Email:** admin@gmail.com
- **Password:** admin123

### Organization Account

- **Email:** org@gmail.com
- **Password:** org123

---

## 🌐 API Endpoints

Once backend is running, you can access:

- **API Base URL:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/health
- **Auth Endpoints:** http://localhost:5000/api/auth
- **Posts Endpoints:** http://localhost:5000/api/posts
- **Events Endpoints:** http://localhost:5000/api/events
- **Organizations:** http://localhost:5000/api/organizations
- **Users:** http://localhost:5000/api/users

---

## 🧪 Testing

### Test Backend API

```bash
cd backend
npm test
```

### Test Health Endpoint

```bash
curl http://localhost:5000/health
```

---

## 🐛 Troubleshooting

### Backend won't start

- Check if PostgreSQL is running
- Verify database credentials in `.env`
- Ensure port 5000 is not in use

### Frontend won't start

- Check if port 5173 is available
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

### Database connection errors

- Verify PostgreSQL service is running
- Check database name, user, and password in `.env`
- Ensure database exists: `psql -U postgres -l`

### CORS errors

- Verify `CORS_ORIGIN` in `backend/.env` matches frontend URL
- Default is `http://localhost:5173`

---

## 📦 Project Structure

```
capstone1.1/
├── backend/              # Backend server (Express + PostgreSQL)
│   ├── config/          # Database & JWT configuration
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Auth, validation, error handling
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── scripts/         # Migration & seed scripts
│   ├── .env             # Environment variables
│   ├── package.json     # Backend dependencies
│   └── server.js        # Main server file
│
├── src/                 # Frontend (React + Vite)
│   ├── components/      # React components
│   ├── pages/           # Page components
│   ├── store/           # Zustand state management
│   ├── utils/           # Utility functions (API client)
│   └── App.jsx          # Main app component
│
├── package.json         # Frontend dependencies
└── vite.config.js       # Vite configuration
```

---

## 🔄 Development Workflow

1. Start PostgreSQL database
2. Start backend server: `cd backend && npm start`
3. Start frontend dev server: `npm run dev`
4. Access application at http://localhost:5173
5. Make changes - Vite will hot-reload automatically

---

## 📝 Available Scripts

### Backend

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run migrate` - Run database migrations
- `npm run seed` - Seed database with sample data
- `npm test` - Run tests

### Frontend

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

---

## 🎯 Next Steps

1. ✅ Backend is fully configured with all API endpoints
2. ✅ Frontend has API integration utilities
3. ⏳ Update frontend stores to use backend API (in progress)
4. ⏳ Test end-to-end functionality
5. ⏳ Deploy to production

---

## 📚 Documentation

- [Backend README](backend/README.md)
- [API Documentation](backend/IMPLEMENTATION_SUMMARY.md)
- [Database Schema](backend/scripts/migration.sql)

---

## 💡 Tips

- Use the `.env.example` files as templates
- Never commit `.env` files to version control
- Keep dependencies up to date: `npm outdated`
- Check logs if something doesn't work
- Use Postman or Thunder Client to test API endpoints

---

## 🆘 Need Help?

If you encounter any issues:

1. Check the console/terminal for error messages
2. Verify all environment variables are set correctly
3. Ensure all dependencies are installed
4. Check if required ports (5000, 5173) are available
5. Review the troubleshooting section above

