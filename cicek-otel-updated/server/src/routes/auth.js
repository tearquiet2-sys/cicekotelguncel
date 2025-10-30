import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { createPool } from '../lib/db.js';
import { authRequired, signToken } from '../lib/auth.js';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
	try {
		const { username, email, password } = req.body || {};
		if (!username || !email || !password) {
			return res.status(400).json({ message: 'username, email, password required' });
		}
		const pool = await createPool();
		const [existing] = await pool.query('SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1', [username, email]);
		if (existing.length) return res.status(409).json({ message: 'User exists' });
		const passwordHash = await bcrypt.hash(password, 10);
		const [result] = await pool.query(
			'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
			[username, email, passwordHash]
		);
		const user = { id: result.insertId, username, email };
		const token = signToken({ id: user.id, username: user.username });
		return res.json({ success: true, token, user });
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
});

authRouter.post('/login', async (req, res) => {
	try {
		const { username, password } = req.body || {};
		if (!username || !password) return res.status(400).json({ message: 'username, password required' });
		const pool = await createPool();
		const [rows] = await pool.query('SELECT id, username, email, password_hash FROM users WHERE username = ? LIMIT 1', [username]);
		if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
		const u = rows[0];
		const ok = await bcrypt.compare(password, u.password_hash);
		if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
		const token = signToken({ id: u.id, username: u.username });
		return res.json({ success: true, token, user: { id: u.id, username: u.username, email: u.email } });
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
});

authRouter.get('/me', authRequired, async (req, res) => {
	try {
		const pool = await createPool();
		const [rows] = await pool.query('SELECT id, username, email FROM users WHERE id = ? LIMIT 1', [req.user.id]);
		if (!rows.length) return res.status(404).json({ message: 'Not found' });
		return res.json({ success: true, user: rows[0] });
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
});
