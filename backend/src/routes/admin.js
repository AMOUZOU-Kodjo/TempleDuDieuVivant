import path from 'path';
import { Router } from 'express';
import multer from 'multer';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, audit, slugify } from '../utils/helpers.js';

const router = Router();
router.use(requireAuth);

const upload = multer({
  storage: multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${unique}${path.extname(file.originalname)}`);
    },
  }),
  limits: { fileSize: 15 * 1024 * 1024 },
});

const buildUpdateQuery = (table, id, payload, fields) => {
  const sets = [];
  const values = [];

  fields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      values.push(payload[field]);
      sets.push(`${field} = $${values.length}`);
    }
  });

  values.push(id);
  return {
    sql: `UPDATE ${table} SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${values.length} RETURNING *`,
    values,
  };
};

const listTable = (table, orderBy = 'id DESC') =>
  asyncHandler(async (req, res) => {
    const result = await query(`SELECT * FROM ${table} ORDER BY ${orderBy}`);
    res.json({ items: result.rows });
  });

router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const [events, programs, media, messages, subscribers, testimonials, stats, socials] = await Promise.all([
      query('SELECT COUNT(*)::int AS count FROM events'),
      query('SELECT COUNT(*)::int AS count FROM programs'),
      query('SELECT COUNT(*)::int AS count FROM media_items'),
      query('SELECT COUNT(*)::int AS count FROM contact_messages'),
      query('SELECT COUNT(*)::int AS count FROM subscribers'),
      query('SELECT COUNT(*)::int AS count FROM testimonials'),
      query('SELECT COUNT(*)::int AS count FROM community_stats'),
      query('SELECT COUNT(*)::int AS count FROM social_links'),
    ]);

    res.json({
      events: events.rows[0].count,
      programs: programs.rows[0].count,
      media: media.rows[0].count,
      messages: messages.rows[0].count,
      subscribers: subscribers.rows[0].count,
      testimonials: testimonials.rows[0].count,
      stats: stats.rows[0].count,
      socials: socials.rows[0].count,
    });
  })
);

router.get('/settings', asyncHandler(async (req, res) => {
  const result = await query('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
  res.json({ item: result.rows[0] || null });
}));

router.put('/settings', asyncHandler(async (req, res) => {
  const allowed = ['church_name', 'logo_url', 'welcome_message', 'verse_text', 'verse_reference', 'about_history', 'about_commitment', 'about_mission', 'about_impact', 'contact_email', 'contact_phone', 'contact_address', 'map_link', 'map_embed_url'];
  const payload = {};
  allowed.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) payload[field] = req.body[field];
  });

  const existing = await query('SELECT id FROM site_settings WHERE id = 1 LIMIT 1');
  let result;

  if (!existing.rows.length) {
    const fields = Object.keys(payload);
    const values = Object.values(payload);
    result = await query(
      `INSERT INTO site_settings (id, ${fields.join(', ')}) VALUES (1, ${fields.map((_, index) => `$${index + 1}`).join(', ')}) RETURNING *`,
      values
    );
  } else {
    const update = buildUpdateQuery('site_settings', 1, payload, allowed);
    result = await query(update.sql, update.values);
  }

  await audit(req.admin.id, 'update', 'site_settings', 1, payload);
  res.json({ item: result.rows[0] });
}));

router.get('/events', listTable('events', 'event_date DESC NULLS LAST, created_at DESC'));
router.post('/events', asyncHandler(async (req, res) => {
  const payload = req.body;
  const result = await query(
    `INSERT INTO events (title, slug, summary, description, category, event_date, location, image_url, is_published)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [payload.title, slugify(payload.title), payload.summary, payload.description, payload.category, payload.event_date || null, payload.location || null, payload.image_url || null, Boolean(payload.is_published)]
  );
  await audit(req.admin.id, 'create', 'events', result.rows[0].id, payload);
  res.status(201).json({ item: result.rows[0] });
}));
router.put('/events/:id', asyncHandler(async (req, res) => {
  const payload = { ...req.body, slug: slugify(req.body.title || '') };
  const update = buildUpdateQuery('events', req.params.id, payload, ['title', 'slug', 'summary', 'description', 'category', 'event_date', 'location', 'image_url', 'is_published']);
  const result = await query(update.sql, update.values);
  await audit(req.admin.id, 'update', 'events', req.params.id, payload);
  res.json({ item: result.rows[0] });
}));
router.delete('/events/:id', asyncHandler(async (req, res) => {
  await query('DELETE FROM events WHERE id = $1', [req.params.id]);
  await audit(req.admin.id, 'delete', 'events', req.params.id);
  res.json({ message: 'Événement supprimé.' });
}));

router.get('/programs', listTable('programs', 'start_date DESC NULLS LAST, created_at DESC'));
router.post('/programs', asyncHandler(async (req, res) => {
  const payload = req.body;
  const result = await query(
    `INSERT INTO programs (title, slug, description, frequency, start_date, schedule_time, location, is_published)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [payload.title, slugify(payload.title), payload.description, payload.frequency, payload.start_date || null, payload.schedule_time || null, payload.location || null, Boolean(payload.is_published)]
  );
  await audit(req.admin.id, 'create', 'programs', result.rows[0].id, payload);
  res.status(201).json({ item: result.rows[0] });
}));
router.put('/programs/:id', asyncHandler(async (req, res) => {
  const payload = { ...req.body, slug: slugify(req.body.title || '') };
  const update = buildUpdateQuery('programs', req.params.id, payload, ['title', 'slug', 'description', 'frequency', 'start_date', 'schedule_time', 'location', 'is_published']);
  const result = await query(update.sql, update.values);
  await audit(req.admin.id, 'update', 'programs', req.params.id, payload);
  res.json({ item: result.rows[0] });
}));
router.delete('/programs/:id', asyncHandler(async (req, res) => {
  await query('DELETE FROM programs WHERE id = $1', [req.params.id]);
  await audit(req.admin.id, 'delete', 'programs', req.params.id);
  res.json({ message: 'Programme supprimé.' });
}));

router.get('/media', listTable('media_items', 'created_at DESC'));
router.post('/media', asyncHandler(async (req, res) => {
  const payload = req.body;
  const result = await query(
    `INSERT INTO media_items (title, description, type, file_url, thumbnail_url, is_published)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [payload.title, payload.description, payload.type, payload.file_url, payload.thumbnail_url || null, Boolean(payload.is_published)]
  );
  await audit(req.admin.id, 'create', 'media_items', result.rows[0].id, payload);
  res.status(201).json({ item: result.rows[0] });
}));
router.put('/media/:id', asyncHandler(async (req, res) => {
  const update = buildUpdateQuery('media_items', req.params.id, req.body, ['title', 'description', 'type', 'file_url', 'thumbnail_url', 'is_published', 'download_count']);
  const result = await query(update.sql, update.values);
  await audit(req.admin.id, 'update', 'media_items', req.params.id, req.body);
  res.json({ item: result.rows[0] });
}));
router.delete('/media/:id', asyncHandler(async (req, res) => {
  await query('DELETE FROM media_items WHERE id = $1', [req.params.id]);
  await audit(req.admin.id, 'delete', 'media_items', req.params.id);
  res.json({ message: 'Média supprimé.' });
}));

router.post('/uploads', upload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Fichier requis.' });
  res.status(201).json({ url: `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}` });
}));

router.get('/socials', listTable('social_links', 'sort_order ASC, id ASC'));
router.post('/socials', asyncHandler(async (req, res) => {
  const payload = req.body;
  const result = await query(
    `INSERT INTO social_links (platform, label, url, sort_order)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [payload.platform, payload.label, payload.url, payload.sort_order || 0]
  );
  res.status(201).json({ item: result.rows[0] });
}));
router.put('/socials/:id', asyncHandler(async (req, res) => {
  const update = buildUpdateQuery('social_links', req.params.id, req.body, ['platform', 'label', 'url', 'sort_order']);
  const result = await query(update.sql, update.values);
  res.json({ item: result.rows[0] });
}));
router.delete('/socials/:id', asyncHandler(async (req, res) => {
  await query('DELETE FROM social_links WHERE id = $1', [req.params.id]);
  res.json({ message: 'Lien supprimé.' });
}));

router.get('/stats', listTable('community_stats', 'sort_order ASC, id ASC'));
router.post('/stats', asyncHandler(async (req, res) => {
  const payload = req.body;
  const result = await query(
    `INSERT INTO community_stats (label, value, description, sort_order)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [payload.label, payload.value, payload.description, payload.sort_order || 0]
  );
  res.status(201).json({ item: result.rows[0] });
}));
router.put('/stats/:id', asyncHandler(async (req, res) => {
  const update = buildUpdateQuery('community_stats', req.params.id, req.body, ['label', 'value', 'description', 'sort_order']);
  const result = await query(update.sql, update.values);
  res.json({ item: result.rows[0] });
}));
router.delete('/stats/:id', asyncHandler(async (req, res) => {
  await query('DELETE FROM community_stats WHERE id = $1', [req.params.id]);
  res.json({ message: 'Statistique supprimée.' });
}));

router.get('/testimonials', listTable('testimonials', 'id DESC'));
router.post('/testimonials', asyncHandler(async (req, res) => {
  const payload = req.body;
  const result = await query(
    `INSERT INTO testimonials (author_name, role, content, is_published)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [payload.author_name, payload.role || null, payload.content, Boolean(payload.is_published)]
  );
  res.status(201).json({ item: result.rows[0] });
}));
router.put('/testimonials/:id', asyncHandler(async (req, res) => {
  const update = buildUpdateQuery('testimonials', req.params.id, req.body, ['author_name', 'role', 'content', 'is_published']);
  const result = await query(update.sql, update.values);
  res.json({ item: result.rows[0] });
}));
router.delete('/testimonials/:id', asyncHandler(async (req, res) => {
  await query('DELETE FROM testimonials WHERE id = $1', [req.params.id]);
  res.json({ message: 'Témoignage supprimé.' });
}));

router.get('/messages', listTable('contact_messages', 'created_at DESC'));
router.patch('/messages/:id/read', asyncHandler(async (req, res) => {
  const result = await query('UPDATE contact_messages SET is_read = TRUE WHERE id = $1 RETURNING *', [req.params.id]);
  res.json({ item: result.rows[0] });
}));
router.delete('/messages/:id', asyncHandler(async (req, res) => {
  await query('DELETE FROM contact_messages WHERE id = $1', [req.params.id]);
  res.json({ message: 'Message supprimé.' });
}));

router.get('/subscribers', listTable('subscribers', 'created_at DESC'));
router.delete('/subscribers/:id', asyncHandler(async (req, res) => {
  await query('DELETE FROM subscribers WHERE id = $1', [req.params.id]);
  res.json({ message: 'Abonné supprimé.' });
}));

export default router;
