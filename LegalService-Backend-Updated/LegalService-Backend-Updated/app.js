import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './src/routes/auth.routes.js';
import userRoutes from './src/routes/user.routes.js';
import caseRoutes from './src/routes/case.routes.js';
import internRoutes from './src/routes/intern.routes.js';
import serviceRoutes from './src/routes/service.routes.js';
import blogRoutes from './src/routes/blog.routes.js';

import logRoutes from './src/routes/log.routes.js'
import courseRoutes from './src/routes/course.routes.js'
import subjectRoutes from './src/routes/subject.routes.js'
import materialRoutes from './src/routes/material.routes.js'

const app = express();


const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json());

// ─── ROUTES ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use("/api/logs", logRoutes);
app.use('/api', caseRoutes);
app.use('/api/intern', internRoutes);
app.use('/api', serviceRoutes);
app.use('/api/blog', blogRoutes);

app.use('/api/courses', courseRoutes)
app.use("/api/subjects", subjectRoutes);
app.use("/api/materials", materialRoutes);


app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }));

export default app;
