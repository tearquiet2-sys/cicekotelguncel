import { Router } from 'express';
import { createPool } from '../lib/db.js';
import { authRequired } from '../lib/auth.js';

export const reservationsRouter = Router();

function generatePublicId() {
	return 'RES' + Date.now();
}

reservationsRouter.get('/user/:userId', authRequired, async (req, res) => {
	try {
		const { userId } = req.params;
		if (Number(userId) !== Number(req.user.id)) return res.status(403).json({ message: 'Forbidden' });
		const pool = await createPool();
		const [rows] = await pool.query(
			`SELECT id, public_id AS idPublic, user_id AS userId, name, email, check_in AS checkIn, check_out AS checkOut, guests, room_type AS roomType, special_requests AS specialRequests, total_price AS totalPrice, status, created_at AS createdAt
			 FROM reservations WHERE user_id = ? ORDER BY created_at DESC`,
			[userId]
		);
		return res.json({ success: true, reservations: rows });
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
});

reservationsRouter.post('/', authRequired, async (req, res) => {
	try {
		const { name, email, checkIn, checkOut, guests, roomType, specialRequests, totalPrice } = req.body || {};
		if (!checkIn || !checkOut || !guests || !roomType) return res.status(400).json({ message: 'Missing fields' });
		const pool = await createPool();
		const publicId = generatePublicId();
		const [result] = await pool.query(
			`INSERT INTO reservations (public_id, user_id, name, email, check_in, check_out, guests, room_type, special_requests, total_price, status)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
			[publicId, req.user.id, name || null, email || null, checkIn, checkOut, guests, roomType, specialRequests || null, totalPrice || 0]
		);
		const id = result.insertId;
		return res.json({ success: true, data: { id, publicId, userId: req.user.id } });
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
});

reservationsRouter.put('/:id', authRequired, async (req, res) => {
	try {
		const { id } = req.params;
		const pool = await createPool();
		const [ownRows] = await pool.query('SELECT user_id FROM reservations WHERE id = ? LIMIT 1', [id]);
		if (!ownRows.length) return res.status(404).json({ message: 'Not found' });
		if (Number(ownRows[0].user_id) !== Number(req.user.id)) return res.status(403).json({ message: 'Forbidden' });
		const allowed = ['name', 'email', 'checkIn', 'checkOut', 'guests', 'roomType', 'specialRequests', 'totalPrice', 'status'];
		const updates = [];
		const params = [];
		for (const key of allowed) {
			if (req.body[key] === undefined) continue;
			const col = key === 'checkIn' ? 'check_in' : key === 'checkOut' ? 'check_out' : key === 'roomType' ? 'room_type' : key === 'specialRequests' ? 'special_requests' : key === 'totalPrice' ? 'total_price' : key;
			updates.push(`${col} = ?`);
			params.push(req.body[key]);
		}
		if (!updates.length) return res.json({ success: true });
		params.push(id);
		await pool.query(`UPDATE reservations SET ${updates.join(', ')} WHERE id = ?`, params);
		return res.json({ success: true });
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
});

reservationsRouter.delete('/:id', authRequired, async (req, res) => {
	try {
		const { id } = req.params;
		const pool = await createPool();
		const [ownRows] = await pool.query('SELECT user_id FROM reservations WHERE id = ? LIMIT 1', [id]);
		if (!ownRows.length) return res.status(404).json({ message: 'Not found' });
		if (Number(ownRows[0].user_id) !== Number(req.user.id)) return res.status(403).json({ message: 'Forbidden' });
		await pool.query('DELETE FROM reservations WHERE id = ?', [id]);
		return res.json({ success: true });
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
});
