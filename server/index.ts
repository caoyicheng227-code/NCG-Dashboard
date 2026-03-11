import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import searchRouter from './routes/search.js';
import enrichRouter from './routes/enrich.js';
import streamRouter from './routes/stream.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/search', searchRouter);
app.use('/api/enrich', enrichRouter);
app.use('/api/stream', streamRouter);

app.listen({ port: Number(PORT), host: '0.0.0.0' }, () => {
    console.log(`🚀 Backend server running on http://127.0.0.1:${PORT}`);
    console.log(`   Apollo API: ${process.env.APOLLO_API_KEY ? '✅ configured' : '⚠️  not set (mock mode)'}`);
    console.log(`   Perplexity: ${process.env.PERPLEXITY_API_KEY ? '✅ configured' : '⚠️  not set (mock mode)'}`);
});

export default app;
