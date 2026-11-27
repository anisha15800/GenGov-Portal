import 'dotenv/config';
import os from 'node:os';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/authRoutes.js';
import queryRoutes from './routes/queryRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import audioRoutes from './routes/audioRoutes.js';
import municipalRoutes from './routes/municipalRoutes.js';

const app = express();
const port = process.env.PORT || 5050;

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(morgan('tiny'));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'GenGov AI V2',
    database: 'Supabase PostgreSQL',
    aiEngine: 'Google Gemini & Grounded Civic Intelligence',
  });
});

// Application Routes
app.use('/api/auth', authRoutes);
app.use('/api/queries', queryRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/audio', audioRoutes);
app.use('/api/municipal', municipalRoutes);

// Error Handler
app.use((error, _req, res, _next) => {
  console.error('API Error:', error.message || error);
  res.status(500).json({ message: error.message || 'Something went wrong' });
});

const host = process.env.HOST || '0.0.0.0';

function getLocalIpv4Urls(portNum) {
  const urls = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push(`http://${net.address}:${portNum}`);
      }
    }
  }
  return urls;
}

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(port, host, () => {
    console.log(`GenGov AI V3 API listening on http://127.0.0.1:${port} (host: ${host})`);
    const lanUrls = getLocalIpv4Urls(port);
    if (lanUrls.length > 0) {
      console.log(`Mobile LAN API URL(s): ${lanUrls.join(', ')}`);
    }
    console.log(`Database: Supabase (users_new, queries_new)`);
  });
}

export default app;
