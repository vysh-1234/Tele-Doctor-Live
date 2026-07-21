# Node.js + Express + MongoDB Backend Setup Guide

Complete guide to set up and run the Tele Doctor Live backend with MongoDB.

## 📋 Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - Either:
  - MongoDB locally installed, OR
  - MongoDB Atlas (cloud) account - [Free tier available](https://www.mongodb.com/cloud/atlas)

## 🚀 Quick Start

### Step 1: Install MongoDB

#### Option A: Local MongoDB

**Windows:**
1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Run the installer and follow the setup wizard
3. MongoDB will run as a Windows service automatically

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

#### Option B: MongoDB Atlas (Cloud - Recommended for beginners)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (free tier M0)
4. Click "Connect" → "Connect your application"
5. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
6. Replace `<password>` with your database user password

### Step 2: Install Node.js Dependencies

Open terminal/command prompt and navigate to the backend folder:

```bash
cd backend
npm install
```

### Step 3: Configure Environment

1. Open `backend/.env` file
2. Update the MongoDB connection string:

**For Local MongoDB:**
```
MONGODB_URI=mongodb://localhost:27017/tele-doctor-live
```

**For MongoDB Atlas:**
```
MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.xxxxx.mongodb.net/tele-doctor-live?retryWrites=true&w=majority
```

3. Update the JWT secret (use a strong random string):
```
JWT_SECRET=your-very-secret-jwt-key-here-change-in-production
```

### Step 4: Start the Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

You should see:
```
✅ MongoDB Connected: localhost (or your cluster)
╔═══════════════════════════════════════════════════════════╗
║   🏥  Tele Doctor Live API Server                        ║
║   🚀 Server running on port 5000                         ║
║   📡 Environment: development                            ║
║   🗄️  Database: Connected                                ║
╚═══════════════════════════════════════════════════════════╝
```

### Step 5: Test the API

Open your browser and go to:
- **API Root:** http://localhost:5000
- **Health Check:** http://localhost:5000/api/health

You should see the API documentation and available endpoints.

## 📝 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Appointments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/appointments` | Create appointment |
| GET | `/api/appointments` | Get user's appointments |
| GET | `/api/appointments/:id` | Get single appointment |
| PUT | `/api/appointments/:id` | Update appointment |
| DELETE | `/api/appointments/:id` | Cancel appointment |

## 🧪 Testing the API

### Using cURL

**Register a user:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Create appointment (requires auth token):**
```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "patientName": "John Doe",
    "patientEmail": "john@example.com",
    "patientPhone": "1234567890",
    "patientAge": 30,
    "doctor": {"id": 1, "name": "Dr. Sarah Johnson", "specialty": "General Physician", "fee": 500},
    "location": {"id": 1, "name": "Main Clinic", "address": "123 Health St"},
    "date": "2024-01-15",
    "time": {"timeString": "10:00", "hour": 10, "minute": 0}
  }'
```

### Using Postman/Insomnia

1. Import the API endpoints
2. Set Content-Type: application/json
3. For authenticated endpoints, add header: `Authorization: Bearer YOUR_TOKEN`

## 🌐 Connect Frontend to Backend

The frontend is already configured to connect to the backend at `http://localhost:5000/api`.

1. Start the backend server (`npm run dev`)
2. Open `index.html` in your browser
3. The app will automatically use the backend API
4. If backend is unavailable, it falls back to demo mode (localStorage)

## 📊 Database Structure

### Collections

**users:**
```javascript
{
  _id: ObjectId,
  username: String,
  email: String,
  password: String (hashed),
  phone: String,
  role: String (patient/doctor/admin),
  profileComplete: Boolean,
  avatar: String,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**appointments:**
```javascript
{
  _id: ObjectId,
  patient: ObjectId (ref: User),
  patientName: String,
  patientEmail: String,
  patientPhone: String,
  patientAge: Number,
  doctor: { id, name, specialty, fee, ... },
  location: { id, name, address, distance },
  date: String,
  time: { timeString, hour, minute },
  status: String (pending/confirmed/completed/cancelled),
  notes: String,
  prescription: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔧 Troubleshooting

### MongoDB Connection Failed

**Error:** `MongooseError: connect ECONNREFUSED`

**Solution:**
1. Make sure MongoDB is running:
   - Windows: Check Services for "MongoDB Server"
   - macOS: `brew services list`
   - Linux: `sudo systemctl status mongodb`

2. For MongoDB Atlas, verify:
   - Connection string is correct
   - IP address is whitelisted (0.0.0.0/0 for testing)
   - Database user credentials are correct

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
# Find process using port 5000
# Windows:
netstat -ano | findstr :5000

# macOS/Linux:
lsof -i :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F  # Windows
kill -9 <PID>           # macOS/Linux
```

### CORS Errors

**Error:** `Access to fetch at 'http://localhost:5000' has been blocked by CORS policy`

**Solution:**
1. Check `backend/.env` - ensure `FRONTEND_URL` matches your frontend URL
2. The server already allows common development URLs (localhost:3000, localhost:5500, etc.)

### JWT Token Issues

**Error:** `JsonWebTokenError: secretOrPrivateKey must have a value`

**Solution:**
1. Check `backend/.env` file exists
2. Ensure `JWT_SECRET` is set to a non-empty value

## 🚀 Deployment

### Deploy Backend to Render.com (Free)

1. Create account at [Render.com](https://render.com)
2. Create new "Web Service"
3. Connect your GitHub repository
4. Build Command: `cd backend && npm install`
5. Start Command: `cd backend && npm start`
6. Add Environment Variables:
   - `MONGODB_URI` (use MongoDB Atlas)
   - `JWT_SECRET`
   - `NODE_ENV=production`

### Deploy Backend to Heroku (Free tier discontinued, paid only)

### Deploy Backend to Railway.app (Free)

1. Create account at [Railway.app](https://railway.app)
2. Deploy from GitHub
3. Add MongoDB plugin
4. Set environment variables

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [JWT.io](https://jwt.io/)

## 🆘 Need Help?

1. Check the server logs in the terminal
2. Enable debug mode: Set `NODE_ENV=development` in `.env`
3. Test endpoints individually using Postman
4. Verify MongoDB connection separately using MongoDB Compass

---

**Note:** This backend is designed to work seamlessly with the Tele Doctor Live frontend. The frontend will automatically fall back to demo mode (localStorage) if the backend is not available.


Successfully connected your Tele Doctor Live project to a Node.js + Express + MongoDB backend!

## 📁 Backend Structure Created:

```javascript
backend/
├── .env                    # Environment configuration
├── package.json            # Dependencies and scripts
├── server.js               # Main Express server
├── middleware/
│   └── auth.js             # JWT authentication middleware
├── models/
│   ├── User.js             # User schema with password hashing
│   ├── Appointment.js      # Appointment schema
│   ├── MedicalRecord.js    # Medical records schema
│   └── Payment.js          # Payment records schema
└── routes/
    ├── auth.js             # Register, login, profile routes
    └── appointments.js     # CRUD operations for appointments
```

## 📝 Frontend Updates:

- __api-service.js__ - New API service layer for backend communication
- __index.html__ - Updated to use backend authentication
- __appointment.html__ - Updated to save appointments to backend

## 🚀 How to Run:

### 1. Install MongoDB

- Download from [mongodb.com](https://www.mongodb.com/try/download/community), OR
- Use MongoDB Atlas (free cloud): [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

### 2. Install Dependencies & Start Server

```bash
cd project1/project/tele-doctor-live/backend
npm install
npm run dev
```

### 3. Update Configuration

Edit `backend/.env`:

```javascript
MONGODB_URI=mongodb://localhost:27017/tele-doctor-live
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/tele-doctor-live
JWT_SECRET=your-secret-key-here
```

### 4. Open Frontend

Open `index.html` in your browser - it will automatically connect to the backend!

## 📖 Documentation:

- __BACKEND_SETUP_GUIDE.md__ - Complete setup instructions with troubleshooting
- __QUICK_START.md__ - Quick reference guide

## ✅ Features:

- User registration/login with JWT authentication
- Password hashing with bcrypt
- Appointment booking with MongoDB storage
- CORS enabled for frontend communication
- Automatic fallback to demo mode if backend unavailable
- RESTful API with proper error handling

The app will use the backend when available, and fall back to localStorage demo mode when the server is not running.
