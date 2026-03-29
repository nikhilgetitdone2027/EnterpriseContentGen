import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import ragRoutes from './routes/rag.routes.js';
import graphRoutes from './routes/graph.routes.js';
import db from './db/index.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure DB is initialized
db.initialize();

// Routes
app.use('/api/rag', ragRoutes);
app.use('/api/graph', graphRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Enterprise Content Gen API is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
