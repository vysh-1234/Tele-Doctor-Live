const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// ==================== MIDDLEWARE ====================

// Security middleware
app.use(helmet());

// CORS configuration
const corsOptions = {
    origin: [
        process.env.FRONTEND_URL || 'http://localhost:3000',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://localhost:5500', // VS Code Live Server
        'http://127.0.0.1:5500'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// ==================== DATABASE CONNECTION ====================

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            // These options are no longer needed in Mongoose 6+
            // but included for compatibility
        });
        
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};

// ==================== ROUTES ====================

// Import routes
const authRoutes = require('./routes/auth');
const appointmentRoutes = require('./routes/appointments');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);

// Future routes (to be implemented)
// app.use('/api/medical-records', medicalRecordRoutes);
// app.use('/api/payments', paymentRoutes);
// app.use('/api/doctors', doctorRoutes);

// ==================== HEALTH CHECK ====================

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Tele Doctor Live API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV
    });
});

// ==================== ROOT ENDPOINT ====================

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to Tele Doctor Live API',
        version: '1.0.0',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
                me: 'GET /api/auth/me',
                profile: 'PUT /api/auth/profile'
            },
            appointments: {
                create: 'POST /api/appointments',
                list: 'GET /api/appointments',
                get: 'GET /api/appointments/:id',
                update: 'PUT /api/appointments/:id',
                cancel: 'DELETE /api/appointments/:id'
            },
            health: 'GET /api/health'
        }
    });
});

// ==================== ERROR HANDLING ====================

// 404 handler
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Server Error:', err.stack);
    
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    
    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// ==================== SERVER STARTUP ====================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    // Connect to database
    await connectDB();
    
    // Start server
    app.listen(PORT, () => {
        console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🏥  Tele Doctor Live API Server                        ║
║                                                           ║
║   🚀 Server running on port ${PORT}                       ║
║   📡 Environment: ${process.env.NODE_ENV || 'development'}                             ║
║   🗄️  Database: Connected                                ║
║                                                           ║
║   📖 API Documentation: http://localhost:${PORT}          ║
║   💚 Health Check: http://localhost:${PORT}/api/health    ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
        `);
    });
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.error(`❌ Unhandled Rejection: ${err.message}`);
    // Close server & exit process
    process.exit(1);
});

// Start the server
startServer();

app.get('/api/appointments', async (req, res) => {
    try {
        const appointments = await Appointment.find(); // MongoDB example
        res.json({ success: true, data: appointments });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = app;