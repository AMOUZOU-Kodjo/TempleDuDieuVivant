import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import PDFDocument from 'pdfkit';
import { fileURLToPath } from 'url';
import { query } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

export const slugify = (value = '') =>
  value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

export const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const validateEmail = (email = '') => /\S+@\S+\.\S+/.test(email);

export const getTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendContactEmail = async ({ fullName, email, phone, subject, message }) => {
  const transporter = getTransporter();
  if (!transporter) return false;

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: process.env.ADMIN_RECEIVER_EMAIL || 'phypsipy@gmail.com',
    subject: `[Eglise ETDV] ${subject}`,
    html: `
      <h2>Nouveau message depuis le site Eglise ETDV</h2>
      <p><strong>Nom :</strong> ${fullName}</p>
      <p><strong>Email :</strong> ${email}</p>
      <p><strong>Téléphone :</strong> ${phone || 'Non renseigné'}</p>
      <p><strong>Sujet :</strong> ${subject}</p>
      <p><strong>Message :</strong></p>
      <p>${message.replace(/\n/g, '<br/>')}</p>
    `,
  });

  return true;
};

export const createA5Pdf = (res, { title, subtitle, body, footer }) => {
  const doc = new PDFDocument({ size: 'A5', margin: 36 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${slugify(title)}.pdf"`);
  doc.pipe(res);

  doc.fontSize(20).fillColor('#166534').text('Eglise ETDV', { align: 'center' });
  doc.moveDown(0.6);
  doc.fontSize(18).fillColor('#0f172a').text(title, { align: 'center' });
  if (subtitle) {
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#64748b').text(subtitle, { align: 'center' });
  }
  doc.moveDown();
  doc.fontSize(11).fillColor('#334155').text(body || '', {
    align: 'left',
    lineGap: 4,
  });
  doc.moveDown();
  doc.fontSize(10).fillColor('#64748b').text(footer || 'Document généré depuis le site officiel de l’Eglise ETDV.', {
    align: 'center',
  });
  doc.end();
};

export const bootstrapDatabase = async () => {
  const schemaPath = path.join(__dirname, '../db/schema.sql');
  const sql = await fs.readFile(schemaPath, 'utf-8');
  await query(sql);
};

export const ensureDefaultAdmin = async () => {
  const email = process.env.DEFAULT_ADMIN_EMAIL || 'phipsipy@gmail.com';
  const password = process.env.DEFAULT_ADMIN_PASSWORD || 'Phipsipy2001@';
  const fullName = process.env.DEFAULT_ADMIN_NAME || 'Administrateur ETDV';

  const existing = await query('SELECT id FROM admins WHERE email = $1 LIMIT 1', [email]);
  if (existing.rows.length > 0) return;

  const passwordHash = await bcrypt.hash(password, 10);
  await query(
    `INSERT INTO admins (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, 'super_admin')`,
    [fullName, email, passwordHash]
  );
};

export const audit = async (adminId, action, entityType, entityId = null, metadata = null) => {
  try {
    await query(
      `INSERT INTO audit_logs (admin_id, action, entity_type, entity_id, metadata)
       VALUES ($1, $2, $3, $4, $5)`,
      [adminId || null, action, entityType, entityId, metadata ? JSON.stringify(metadata) : null]
    );
  } catch {
    // silence
  }
};
