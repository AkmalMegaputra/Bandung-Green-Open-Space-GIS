// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

const kecamatanRoutes = require('./Routes/kecamatan');
const rthKecamatanRoutes = require('./Routes/rthKecamatan');
const authRoutes = require('./Routes/auth');
const adminRoutes = require('./Routes/admin');

dotenv.config();

const app = express();

/*
|--------------------------------------------------------------------------
| CORS configuration
|--------------------------------------------------------------------------
*/

const localOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173'
];

// Bisa diisi dari Environment Variables Vercel.
// Pisahkan dengan koma apabila ada lebih dari satu domain.
const environmentOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = new Set([
  ...localOrigins,

  // Domain production frontend Vercel
  'https://website-sig-blue.vercel.app',

  // Domain yang dimasukkan melalui Environment Variables
  ...environmentOrigins
]);

// Mengizinkan preview deployment milik project Vercel kamu.
const vercelPreviewPattern =
  /^https:\/\/website-sig-[a-z0-9-]+-cakeoats-projects\.vercel\.app$/i;

const corsOptions = {
  origin(origin, callback) {
    // Request tanpa Origin, seperti Postman, curl, atau server-to-server.
    if (!origin) {
      return callback(null, true);
    }

    const isAllowed =
      allowedOrigins.has(origin) ||
      vercelPreviewPattern.test(origin);

    if (isAllowed) {
      return callback(null, true);
    }

    console.warn(`CORS rejected origin: ${origin}`);

    return callback(
      new Error(`Origin ${origin} is not allowed by CORS`)
    );
  },

  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],

  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept'
  ],

  exposedHeaders: [
    'Content-Range',
    'X-Content-Range'
  ],

  credentials: false,
  maxAge: 86400,
  optionsSuccessStatus: 204
};

// Cukup satu middleware CORS.
// Tidak perlu middleware res.header() manual lagi.
app.use(cors(corsOptions));

/*
|--------------------------------------------------------------------------
| General middleware
|--------------------------------------------------------------------------
*/

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/*
|--------------------------------------------------------------------------
| MongoDB connection
|--------------------------------------------------------------------------
*/

let mongoConnectionPromise = null;

const mongoOptions = {
  // Database dipilih melalui option ini.
  // Jadi MONGO_URI tidak perlu dimodifikasi secara manual.
  dbName: 'bandung-gis',

  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 45000,

  maxPoolSize: 10,
  minPoolSize: 0,

  retryWrites: true,
  w: 'majority'
};

const connectToMongoDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is not set');
  }

  // Sudah terhubung.
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Sedang melakukan koneksi, gunakan promise yang sama.
  if (
    mongoose.connection.readyState === 2 &&
    mongoConnectionPromise
  ) {
    await mongoConnectionPromise;
    return mongoose.connection;
  }

  console.log('Connecting to MongoDB...');

  mongoConnectionPromise = mongoose.connect(
    process.env.MONGO_URI,
    mongoOptions
  );

  try {
    await mongoConnectionPromise;

    console.log('MongoDB connected successfully');
    console.log(
      'MongoDB database:',
      mongoose.connection.db?.databaseName
    );

    return mongoose.connection;
  } catch (error) {
    mongoConnectionPromise = null;
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
};

mongoose.connection.on('connected', () => {
  console.log('Mongoose connection connected');
});

mongoose.connection.on('disconnected', () => {
  console.warn('Mongoose connection disconnected');
  mongoConnectionPromise = null;
});

mongoose.connection.on('error', (error) => {
  console.error('Mongoose connection error:', error.message);
});

/*
|--------------------------------------------------------------------------
| Public diagnostic routes
|--------------------------------------------------------------------------
*/

// Endpoint ini tidak memerlukan koneksi database.
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API SIG Ruang Terbuka Hijau Bandung berjalan',
    timestamp: new Date().toISOString()
  });
});

// Health endpoint tetap bisa dibuka walaupun MongoDB sedang bermasalah.
app.get('/health', (req, res) => {
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  const currentState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    status: 'ok',
    database: {
      status: stateMap[currentState] || 'unknown',
      readyState: currentState,
      name: mongoose.connection.db?.databaseName || 'unknown'
    },
    timestamp: new Date().toISOString()
  });
});

// Endpoint khusus untuk menguji koneksi MongoDB.
app.get('/testconnection', async (req, res) => {
  try {
    await connectToMongoDB();

    const pingResult =
      await mongoose.connection.db.admin().ping();

    res.status(200).json({
      success: true,
      message: 'MongoDB connection successful',
      connection: {
        status: 'connected',
        readyState: mongoose.connection.readyState,
        host: mongoose.connection.host,
        port: mongoose.connection.port,
        database: mongoose.connection.db.databaseName,
        ping: pingResult
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
      error: error.message,
      readyState: mongoose.connection.readyState,
      timestamp: new Date().toISOString()
    });
  }
});

/*
|--------------------------------------------------------------------------
| Database middleware
|--------------------------------------------------------------------------
*/

const ensureMongoConnection = async (req, res, next) => {
  try {
    await connectToMongoDB();
    next();
  } catch (error) {
    console.error(
      'Database middleware error:',
      error.message
    );

    res.status(503).json({
      success: false,
      message: 'Database connection failed',
      error: error.message,
      readyState: mongoose.connection.readyState,
      timestamp: new Date().toISOString()
    });
  }
};

// Semua route di bawah ini membutuhkan database.
app.use(ensureMongoConnection);

/*
|--------------------------------------------------------------------------
| Application routes
|--------------------------------------------------------------------------
*/

app.use('/api/kecamatan', kecamatanRoutes);
app.use('/api/rth-kecamatan', rthKecamatanRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

/*
|--------------------------------------------------------------------------
| 404 handler
|--------------------------------------------------------------------------
*/

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

/*
|--------------------------------------------------------------------------
| Error handler
|--------------------------------------------------------------------------
*/

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error('Application error:', err);

  const isCorsError =
    err.message &&
    err.message.includes('is not allowed by CORS');

  const statusCode = isCorsError
    ? 403
    : err.status || err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Something went wrong',
    error:
      process.env.NODE_ENV === 'development'
        ? err.stack
        : undefined
  });
});

/*
|--------------------------------------------------------------------------
| Local server
|--------------------------------------------------------------------------
*/

// Saat dijalankan menggunakan "node server.js" di komputer lokal.
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Digunakan oleh Vercel/serverless function.
module.exports = app;
