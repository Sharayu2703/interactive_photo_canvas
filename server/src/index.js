import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import projectsRouter from './routes/projects.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
const port = Number(process.env.PORT || 5000);
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(x => x.trim());
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(cors({ origin(origin, callback) { if (!origin || allowedOrigins.includes(origin)) return callback(null, true); callback(new Error('Origin not allowed by CORS')); }, methods: ['GET', 'POST', 'DELETE'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: `${Math.ceil(Number(process.env.MAX_IMAGE_BYTES || 12582912) / 1024 / 1024) + 2}mb` }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('combined'));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false }));
app.get('/api/health', (req, res) => res.json({ success: true, service: 'interactive-photo-canvas-api', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use('/api/projects', projectsRouter);
app.use('/api', notFound);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientDist, { maxAge: process.env.NODE_ENV === 'production' ? '1y' : 0, etag: true }));
app.get('*', (req, res, next) => { if (req.method !== 'GET') return next(); res.sendFile(path.join(clientDist, 'index.html'), err => { if (err) next(); }); });
app.use(errorHandler);

if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI).then(() => console.log('MongoDB connected')).catch(err => console.error('MongoDB connection failed:', err.message));
} else console.warn('MONGODB_URI is not set; cloud project saving will be unavailable.');

app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
