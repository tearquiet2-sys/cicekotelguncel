import jwt from 'jsonwebtoken';

export function signToken(payload) {
	const secret = process.env.JWT_SECRET || 'change_me';
	return jwt.sign(payload, secret, { expiresIn: '7d' });
}

export function verifyToken(token) {
	const secret = process.env.JWT_SECRET || 'change_me';
	return jwt.verify(token, secret);
}

export function authRequired(req, res, next) {
	const header = req.headers.authorization || '';
	const token = header.startsWith('Bearer ') ? header.slice(7) : null;
	if (!token) return res.status(401).json({ message: 'Unauthorized' });
	try {
		const payload = verifyToken(token);
		req.user = payload;
		next();
	} catch (err) {
		return res.status(401).json({ message: 'Invalid token' });
	}
}
