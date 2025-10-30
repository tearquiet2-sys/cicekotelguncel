import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createPool } from './lib/db.js';
import { authRouter } from './routes/auth.js';
import { reservationsRouter } from './routes/reservations.js';

const app = express();

const allowedOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(helmet());
app.use(express.json());

// Health
app.get('/health', (_req, res) => {
	res.json({ ok: true, ts: Date.now() });
});

// DB ping
app.get('/health/db', async (_req, res) => {
	try {
		const pool = await createPool();
		await pool.query('SELECT 1');
		res.json({ ok: true });
	} catch (err) {
		res.status(500).json({ ok: false, error: err.message });
	}
});

// Routers
app.use('/auth', authRouter);
app.use('/reservations', reservationsRouter);

const port = Number(process.env.PORT || 8080);
app.listen(port, () => {
	console.log(`API listening on http://0.0.0.0:${port}`);
});
