
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import projectsRouter from './routes/projects.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
const port = Number(process.env.PORT || 5000);

const allowedOrigins = new Set([
  'http://localhost:5173',
  'https://interactive-photo-canvas.vercel.app',
  ...(process.env.CLIENT_ORIGIN || '').split(',').map((origin) => origin.trim()).filter(Boolean)
]);

app.disable('x-powered-by');
if (process.env.VERCEL) app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

app.use(compression());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type']
  })
);

app.use(
  express.json({
    limit: `${
      Math.ceil(
        Number(process.env.MAX_IMAGE_BYTES || 12582912) /
          1024 / 1024
      ) + 2
    }mb`
  })
);

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false
  })
);

// MongoDB connection
let mongoConnection;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!process.env.MONGODB_URI) {
    const error = new Error('MongoDB is not configured. Set MONGODB_URI in the server deployment environment.');
    error.status = 503;
    error.expose = true;
    throw error;
  }

  if (!mongoConnection) {
    mongoConnection = mongoose
      .connect(process.env.MONGODB_URI)
      .catch((cause) => {
        mongoConnection = null;
        const error = new Error('MongoDB connection failed. Check the URI credentials and Atlas network access list.');
        error.status = 503;
        error.expose = true;
        error.cause = cause;
        throw error;
      });
  }

  await mongoConnection;
}

// API health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'interactive-photo-canvas-api',
    health: '/api/health'
  });
});

app.get('/api/health', async (req, res, next) => {
  try {
    await connectDB();

    res.json({
      success: true,
      service: 'interactive-photo-canvas-api',
      database: 'connected'
    });
  } catch (error) {
    next(error);
  }
});

// Ensure database connection for project APIs
app.use('/api/projects', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Routes
app.use('/api/projects', projectsRouter);

app.use('/api', notFound);

// Error handler
app.use(errorHandler);

// Export Express app for Vercel
export default app;

// Local development only
if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}
