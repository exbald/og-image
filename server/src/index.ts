import express from 'express';
import cors from 'cors';
import crawlRouter from './routes/crawl.js';
import generateRouter from './routes/generate.js';
import healthRouter from './routes/health.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api', healthRouter);
app.use('/api', crawlRouter);
app.use('/api', generateRouter);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  GET  /api/health');
  console.log('  POST /api/crawl');
  console.log('  POST /api/generate');
});
