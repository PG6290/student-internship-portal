const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { pool, dbConfig, testConnection } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
app.use(cors({
  origin: true,
  credentials: true
}));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session Store configuration with MySQL
let sessionStore;
try {
  sessionStore = new MySQLStore({
    clearExpired: true,
    checkExpirationInterval: 900000, // 15 mins
    expiration: 86400000, // 24 hours
    createDatabaseTable: true,
    schema: {
      tableName: 'sessions',
      columnNames: {
        session_id: 'session_id',
        expires: 'expires',
        data: 'data'
      }
    }
  }, pool);
} catch (err) {
  console.warn('MySQL session store fallback to default memory:', err.message);
}

app.use(session({
  key: 'connect.sid',
  secret: process.env.SESSION_SECRET || 'internship-portal-secret-key-321',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  }
}));

// Health check endpoint
app.get('/api/health', async (req, res) => {
  const dbHealth = await testConnection();
  if (dbHealth.connected) {
    return res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'Student Internship Portal REST API',
      database: {
        status: 'connected',
        name: dbHealth.database,
        host: dbHealth.host,
        port: dbHealth.port
      }
    });
  } else {
    return res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      service: 'Student Internship Portal REST API',
      database: {
        status: 'disconnected',
        error: dbHealth.error,
        code: dbHealth.code
      }
    });
  }
});

// Import modular routes
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const companyRoutes = require('./routes/companies');
const internshipRoutes = require('./routes/internships');
const applicationRoutes = require('./routes/applications');
const adminRoutes = require('./routes/admin');

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/admin', adminRoutes);

// Direct shortcuts for company-specific collections
// /api/company/internships and /api/company/applications
app.get('/api/company/internships', (req, res, next) => {
  req.url = '/company/internships';
  internshipRoutes(req, res, next);
});
app.get('/api/company/applications', (req, res, next) => {
  req.url = '/company/applications';
  applicationRoutes(req, res, next);
});

// Serve static frontend files from project root
const publicDir = path.join(__dirname, '..');
app.use(express.static(publicDir));

// Fallback for SPA or unknown HTML route
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: `Endpoint '${req.path}' not found.` });
  }
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'An internal server error occurred.' : err.message
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Student Internship Portal Server is LIVE!`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`🏥 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`====================================================`);
  });
}

module.exports = app;
