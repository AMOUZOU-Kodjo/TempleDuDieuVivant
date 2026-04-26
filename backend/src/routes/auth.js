import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, cookieOptions, signToken } from '../utils/helpers.js';

const router = Router();

// ================= AUTHENTIFICATION =================

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis.' });
    }

    const result = await query('SELECT * FROM admins WHERE email = $1 LIMIT 1', [email]);
    const admin = result.rows[0];

    if (!admin) {
      return res.status(401).json({ message: 'Identifiants invalides.' });
    }

    const isValid = await bcrypt.compare(password, admin.password_hash);
    if (!isValid) {
      return res.status(401).json({ message: 'Identifiants invalides.' });
    }

    await query('UPDATE admins SET last_login = NOW() WHERE id = $1', [admin.id]);
    const token = signToken({ adminId: admin.id });
    res.cookie('etdv_token', token, cookieOptions);

    res.json({
      message: 'Connexion réussie.',
      admin: {
        id: admin.id,
        full_name: admin.full_name,
        email: admin.email,
        role: admin.role,
      },
    });
  })
);

// router.post('/logout', (req, res) => {
//   res.clearCookie('etdv_token', cookieOptions);
//   res.json({ message: 'Déconnexion réussie.' });
// });

// ❌ Ancienne version (avec avertissement)
router.post('/logout', (req, res) => {
  res.clearCookie('etdv_token', cookieOptions);
  res.json({ message: 'Déconnexion réussie.' });
});

// ✅ Version corrigée (sans avertissement)
router.post('/logout', (req, res) => {
  // Supprimer maxAge des options si présent
  const { maxAge, ...clearOptions } = cookieOptions;
  res.clearCookie('etdv_token', clearOptions);
  res.json({ message: 'Déconnexion réussie.' });
});
router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ admin: req.admin });
  })
);

// ================= DASHBOARD =================

router.get(
  '/dashboard',
  requireAuth,
  asyncHandler(async (req, res) => {
    const [
      eventsResult,
      programsResult,
      mediaResult,
      messagesResult,
      subscribersResult,
      testimonialsResult,
      statsResult,
      socialsResult,
    ] = await Promise.all([
      query('SELECT COUNT(*) FROM events WHERE is_published = TRUE'),
      query('SELECT COUNT(*) FROM programs WHERE is_published = TRUE'),
      query('SELECT COUNT(*) FROM media_items WHERE is_published = TRUE'),
      query('SELECT COUNT(*) FROM contact_messages'),
      query('SELECT COUNT(*) FROM subscribers'),
      query('SELECT COUNT(*) FROM testimonials WHERE is_published = TRUE'),
      query('SELECT COUNT(*) FROM community_stats'),
      query('SELECT COUNT(*) FROM social_links'),
    ]);

    res.json({
      events: parseInt(eventsResult.rows[0].count),
      programs: parseInt(programsResult.rows[0].count),
      media: parseInt(mediaResult.rows[0].count),
      messages: parseInt(messagesResult.rows[0].count),
      subscribers: parseInt(subscribersResult.rows[0].count),
      testimonials: parseInt(testimonialsResult.rows[0].count),
      stats: parseInt(statsResult.rows[0].count),
      socials: parseInt(socialsResult.rows[0].count),
    });
  })
);

// ================= GESTION DES ÉVÉNEMENTS =================

router.get(
  '/events',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query(`
      SELECT * FROM events 
      ORDER BY created_at DESC
    `);
    res.json({ items: result.rows });
  })
);

router.post(
  '/events',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { title, slug, summary, description, category, event_date, location, image_url, is_published } = req.body;
    
    if (!title || !slug) {
      return res.status(400).json({ message: 'Titre et slug requis.' });
    }
    
    // ✅ Vérifier si le slug existe déjà
    const existing = await query('SELECT id FROM events WHERE slug = $1', [slug]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Un événement avec ce slug existe déjà.' });
    }
    
    const result = await query(
      `INSERT INTO events (title, slug, summary, description, category, event_date, location, image_url, is_published)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [title, slug, summary, description, category, event_date, location, image_url, is_published ?? true]
    );
    
    res.status(201).json({ item: result.rows[0] });
  })
);

router.put(
  '/events/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, slug, summary, description, category, event_date, location, image_url, is_published } = req.body;
    
    // ✅ Vérifier si le slug existe pour un autre événement
    const existing = await query('SELECT id FROM events WHERE slug = $1 AND id != $2', [slug, id]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Un autre événement avec ce slug existe déjà.' });
    }
    
    const result = await query(
      `UPDATE events 
       SET title = $1, slug = $2, summary = $3, description = $4, category = $5, 
           event_date = $6, location = $7, image_url = $8, is_published = $9, updated_at = NOW()
       WHERE id = $10
       RETURNING *`,
      [title, slug, summary, description, category, event_date, location, image_url, is_published, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Événement non trouvé.' });
    }
    
    res.json({ item: result.rows[0] });
  })
);

router.delete(
  '/events/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query('DELETE FROM events WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Événement non trouvé.' });
    }
    
    res.json({ message: 'Événement supprimé.' });
  })
);

// ================= GESTION DES PROGRAMMES =================

router.get(
  '/programs',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query(`
      SELECT * FROM programs 
      ORDER BY created_at DESC
    `);
    res.json({ items: result.rows });
  })
);

router.post(
  '/programs',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { title, slug, description, frequency, start_date, schedule_time, location, is_published } = req.body;
    
    if (!title || !slug) {
      return res.status(400).json({ message: 'Titre et slug requis.' });
    }
    
    // ✅ Vérifier si le slug existe déjà
    const existing = await query('SELECT id FROM programs WHERE slug = $1', [slug]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Un programme avec ce slug existe déjà.' });
    }
    
    const result = await query(
      `INSERT INTO programs (title, slug, description, frequency, start_date, schedule_time, location, is_published)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [title, slug, description, frequency, start_date, schedule_time, location, is_published ?? true]
    );
    
    res.status(201).json({ item: result.rows[0] });
  })
);

router.put(
  '/programs/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, slug, description, frequency, start_date, schedule_time, location, is_published } = req.body;
    
    // ✅ Vérifier si le slug existe pour un autre programme
    const existing = await query('SELECT id FROM programs WHERE slug = $1 AND id != $2', [slug, id]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Un autre programme avec ce slug existe déjà.' });
    }
    
    const result = await query(
      `UPDATE programs 
       SET title = $1, slug = $2, description = $3, frequency = $4, start_date = $5, 
           schedule_time = $6, location = $7, is_published = $8, updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [title, slug, description, frequency, start_date, schedule_time, location, is_published, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Programme non trouvé.' });
    }
    
    res.json({ item: result.rows[0] });
  })
);

router.delete(
  '/programs/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query('DELETE FROM programs WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Programme non trouvé.' });
    }
    
    res.json({ message: 'Programme supprimé.' });
  })
);

// ================= GESTION DES MÉDIAS =================

router.get(
  '/media',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query(`
      SELECT * FROM media_items 
      ORDER BY created_at DESC
    `);
    res.json({ items: result.rows });
  })
);

router.post(
  '/media',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { title, description, type, file_url, thumbnail_url, is_published } = req.body;
    
    if (!title || !type || !file_url) {
      return res.status(400).json({ message: 'Titre, type et URL du fichier requis.' });
    }
    
    // ✅ Vérifier les doublons (titre + type + URL)
    const existing = await query(
      'SELECT id FROM media_items WHERE title = $1 AND type = $2 AND file_url = $3',
      [title, type, file_url]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Ce média existe déjà.' });
    }
    
    const result = await query(
      `INSERT INTO media_items (title, description, type, file_url, thumbnail_url, is_published)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, description, type, file_url, thumbnail_url, is_published ?? true]
    );
    
    res.status(201).json({ item: result.rows[0] });
  })
);

router.put(
  '/media/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, description, type, file_url, thumbnail_url, is_published } = req.body;
    
    // ✅ Vérifier les doublons pour un autre média
    const existing = await query(
      'SELECT id FROM media_items WHERE title = $1 AND type = $2 AND file_url = $3 AND id != $4',
      [title, type, file_url, id]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Un autre média avec ces informations existe déjà.' });
    }
    
    const result = await query(
      `UPDATE media_items 
       SET title = $1, description = $2, type = $3, file_url = $4, thumbnail_url = $5, 
           is_published = $6, updated_at = NOW()
       WHERE id = $7
       RETURNING *`,
      [title, description, type, file_url, thumbnail_url, is_published, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Média non trouvé.' });
    }
    
    res.json({ item: result.rows[0] });
  })
);

router.delete(
  '/media/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query('DELETE FROM media_items WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Média non trouvé.' });
    }
    
    res.json({ message: 'Média supprimé.' });
  })
);

// ================= GESTION DES MESSAGES =================

router.get(
  '/messages',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query(`
      SELECT * FROM contact_messages 
      ORDER BY created_at DESC
    `);
    res.json({ items: result.rows });
  })
);

router.patch(
  '/messages/:id/read',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query(
      'UPDATE contact_messages SET is_read = TRUE WHERE id = $1 RETURNING id',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Message non trouvé.' });
    }
    
    res.json({ message: 'Message marqué comme lu.' });
  })
);

router.delete(
  '/messages/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query('DELETE FROM contact_messages WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Message non trouvé.' });
    }
    
    res.json({ message: 'Message supprimé.' });
  })
);

// ================= GESTION DES ABONNÉS =================

router.get(
  '/subscribers',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query(`
      SELECT * FROM subscribers 
      ORDER BY created_at DESC
    `);
    res.json({ items: result.rows });
  })
);

router.delete(
  '/subscribers/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query('DELETE FROM subscribers WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Abonné non trouvé.' });
    }
    
    res.json({ message: 'Abonné supprimé.' });
  })
);

// ================= PARAMÈTRES GÉNÉRAUX =================

router.get(
  '/settings',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query('SELECT * FROM site_settings WHERE id = 1');
    
    if (result.rows.length === 0) {
      // Créer les paramètres par défaut s'ils n'existent pas
      await query(`
        INSERT INTO site_settings (id) VALUES (1)
        ON CONFLICT (id) DO NOTHING
      `);
      const newResult = await query('SELECT * FROM site_settings WHERE id = 1');
      return res.json({ item: newResult.rows[0] });
    }
    
    res.json({ item: result.rows[0] });
  })
);

router.put(
  '/settings',
  requireAuth,
  asyncHandler(async (req, res) => {
    const {
      church_name, logo_url, welcome_message, verse_text, verse_reference,
      about_history, about_commitment, about_mission, about_impact,
      contact_email, contact_phone, contact_address, map_link, map_embed_url
    } = req.body;
    
    const result = await query(
      `UPDATE site_settings 
       SET church_name = $1, logo_url = $2, welcome_message = $3, verse_text = $4, verse_reference = $5,
           about_history = $6, about_commitment = $7, about_mission = $8, about_impact = $9,
           contact_email = $10, contact_phone = $11, contact_address = $12, map_link = $13, map_embed_url = $14,
           updated_at = NOW()
       WHERE id = 1
       RETURNING *`,
      [church_name, logo_url, welcome_message, verse_text, verse_reference,
       about_history, about_commitment, about_mission, about_impact,
       contact_email, contact_phone, contact_address, map_link, map_embed_url]
    );
    
    res.json({ item: result.rows[0] });
  })
);

// ================= GESTION DES RÉSEAUX SOCIAUX =================

router.get(
  '/socials',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query(`
      SELECT * FROM social_links 
      ORDER BY sort_order ASC, id ASC
    `);
    res.json({ items: result.rows });
  })
);

router.post(
  '/socials',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { platform, label, url, sort_order } = req.body;
    
    if (!platform || !url) {
      return res.status(400).json({ message: 'Plateforme et URL requis.' });
    }
    
    // ✅ Vérifier si la plateforme existe déjà
    const existing = await query('SELECT id FROM social_links WHERE platform = $1', [platform]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: `Un lien pour "${platform}" existe déjà.` });
    }
    
    const result = await query(
      `INSERT INTO social_links (platform, label, url, sort_order)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [platform, label || platform, url, sort_order || 0]
    );
    
    res.status(201).json({ item: result.rows[0] });
  })
);

router.put(
  '/socials/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { platform, label, url, sort_order } = req.body;
    
    // ✅ Vérifier si la plateforme existe pour un autre lien
    const existing = await query('SELECT id FROM social_links WHERE platform = $1 AND id != $2', [platform, id]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: `Un autre lien avec la plateforme "${platform}" existe déjà.` });
    }
    
    const result = await query(
      `UPDATE social_links 
       SET platform = $1, label = $2, url = $3, sort_order = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [platform, label, url, sort_order, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Lien social non trouvé.' });
    }
    
    res.json({ item: result.rows[0] });
  })
);

router.delete(
  '/socials/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query('DELETE FROM social_links WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Lien social non trouvé.' });
    }
    
    res.json({ message: 'Lien social supprimé.' });
  })
);

// ================= GESTION DES STATISTIQUES =================

router.get(
  '/stats',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query(`
      SELECT * FROM community_stats 
      ORDER BY sort_order ASC, id ASC
    `);
    res.json({ items: result.rows });
  })
);

router.post(
  '/stats',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { label, value, description, sort_order } = req.body;
    
    if (!label || !value) {
      return res.status(400).json({ message: 'Libellé et valeur requis.' });
    }
    
    // ✅ Vérifier si le libellé existe déjà
    const existing = await query('SELECT id FROM community_stats WHERE label = $1', [label]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: `Une statistique avec le libellé "${label}" existe déjà.` });
    }
    
    const result = await query(
      `INSERT INTO community_stats (label, value, description, sort_order)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [label, value, description, sort_order || 0]
    );
    
    res.status(201).json({ item: result.rows[0] });
  })
);

router.put(
  '/stats/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { label, value, description, sort_order } = req.body;
    
    // ✅ Vérifier si le libellé existe pour une autre statistique
    const existing = await query('SELECT id FROM community_stats WHERE label = $1 AND id != $2', [label, id]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: `Une autre statistique avec le libellé "${label}" existe déjà.` });
    }
    
    const result = await query(
      `UPDATE community_stats 
       SET label = $1, value = $2, description = $3, sort_order = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [label, value, description, sort_order, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Statistique non trouvée.' });
    }
    
    res.json({ item: result.rows[0] });
  })
);

router.delete(
  '/stats/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query('DELETE FROM community_stats WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Statistique non trouvée.' });
    }
    
    res.json({ message: 'Statistique supprimée.' });
  })
);

// ================= GESTION DES TÉMOIGNAGES =================

router.get(
  '/testimonials',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query(`
      SELECT * FROM testimonials 
      ORDER BY created_at DESC
    `);
    res.json({ items: result.rows });
  })
);

router.post(
  '/testimonials',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { author_name, role, content, is_published } = req.body;
    
    if (!author_name || !content) {
      return res.status(400).json({ message: 'Auteur et contenu requis.' });
    }
    
    // ✅ Vérifier si le même témoignage existe déjà
    const existing = await query(
      'SELECT id FROM testimonials WHERE author_name = $1 AND content = $2',
      [author_name, content]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Ce témoignage existe déjà.' });
    }
    
    const result = await query(
      `INSERT INTO testimonials (author_name, role, content, is_published)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [author_name, role, content, is_published ?? true]
    );
    
    res.status(201).json({ item: result.rows[0] });
  })
);

router.put(
  '/testimonials/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { author_name, role, content, is_published } = req.body;
    
    // ✅ Vérifier si le témoignage existe pour un autre ID
    const existing = await query(
      'SELECT id FROM testimonials WHERE author_name = $1 AND content = $2 AND id != $3',
      [author_name, content, id]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Un autre témoignage identique existe déjà.' });
    }
    
    const result = await query(
      `UPDATE testimonials 
       SET author_name = $1, role = $2, content = $3, is_published = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [author_name, role, content, is_published, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Témoignage non trouvé.' });
    }
    
    res.json({ item: result.rows[0] });
  })
);

router.delete(
  '/testimonials/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query('DELETE FROM testimonials WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Témoignage non trouvé.' });
    }
    
    res.json({ message: 'Témoignage supprimé.' });
  })
);

// ================= CRÉATION DU PREMIER ADMIN (route de secours) =================
// À désactiver en production après utilisation

router.post(
  '/setup/first-admin',
  asyncHandler(async (req, res) => {
    // Vérifier s'il y a déjà des admins
    const check = await query('SELECT COUNT(*) FROM admins');
    if (parseInt(check.rows[0].count) > 0) {
      return res.status(403).json({ message: 'Des administrateurs existent déjà.' });
    }
    
    const { full_name, email, password } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ message: 'Nom, email et mot de passe requis.' });
    }
    
    const password_hash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO admins (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, 'super_admin')
       RETURNING id, full_name, email, role`,
      [full_name, email, password_hash]
    );
    
    res.status(201).json({
      message: 'Administrateur créé avec succès.',
      admin: result.rows[0]
    });
  })
);

export default router;