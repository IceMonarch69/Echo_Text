import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import transcriptionRoutes from './routes/transcriptionRoutes.js';

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const NODE_ENV = process.env.NODE_ENV || 'development';

if (!process.env.MONGO_URI) {
  console.warn('[EchoText] Warning: MONGO_URI is not set in .env');
}
if (!process.env.DEEPGRAM_API_KEY) {
  console.warn('[EchoText] Warning: DEEPGRAM_API_KEY is not set in .env');
}

connectDB();

app.use(cors({ origin: CLIENT_URL, credentials: true }));

app.use(express.json());
app.use(morgan(NODE_ENV === 'development' ? 'dev' : 'combined'));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/transcriptions', transcriptionRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'EchoText API', time: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Server error' });
});

app.listen(PORT, () => {
  console.log(`EchoText backend running on port ${PORT} in ${NODE_ENV} mode`);
});
