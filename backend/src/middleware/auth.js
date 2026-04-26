import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { asyncHandler } from '../utils/helpers.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.etdv_token;
  if (!token) {
    return res.status(401).json({ message: 'Authentification requise.' });
  }

  const payload = jwt.verify(token, process.env.JWT_SECRET);
  const result = await query(
    'SELECT id, full_name, email, role, last_login, created_at FROM admins WHERE id = $1 LIMIT 1',
    [payload.adminId]
  );

  if (!result.rows.length) {
    return res.status(401).json({ message: 'Session invalide.' });
  }

  req.admin = result.rows[0];
  next();
});
