import { Router } from 'express';
import { query } from '../config/db.js';
import { asyncHandler, createA5Pdf, sendContactEmail, validateEmail } from '../utils/helpers.js';

const router = Router();

// ================= FONCTIONS UTILITAIRES DE DÉDOUBLONNAGE =================

/**
 * Supprime les doublons d'un tableau basé sur une clé unique
 */
const removeDuplicates = (array, key) => {
  if (!array || !Array.isArray(array)) return [];
  return Array.from(new Map(array.map(item => [item[key], item])).values());
};

/**
 * Dédoublonne les statistiques par label
 */
const getUniqueStats = (stats) => {
  if (!stats || stats.length === 0) return [];
  return removeDuplicates(stats, 'label');
};

/**
 * Dédoublonne les témoignages par ID et contenu
 */
const getUniqueTestimonials = (testimonials) => {
  if (!testimonials || testimonials.length === 0) return [];
  
  // 1. Dédoublonner par ID
  const uniqueById = removeDuplicates(testimonials, 'id');
  
  // 2. Dédoublonner par contenu (auteur + message)
  return Array.from(
    new Map(uniqueById.map(item => [`${item.author_name}-${item.content}`, item])).values()
  );
};

/**
 * Dédoublonne les médias par titre et URL
 */
const getUniqueMedia = (media) => {
  if (!media || media.length === 0) return [];
  
  // Dédoublonner par titre + type + URL
  return Array.from(
    new Map(media.map(item => [`${item.title}-${item.type}-${item.file_url}`, item])).values()
  );
};

/**
 * Dédoublonne les événements par slug
 */
const getUniqueEvents = (events) => {
  if (!events || events.length === 0) return [];
  return removeDuplicates(events, 'slug');
};

/**
 * Dédoublonne les programmes par slug
 */
const getUniquePrograms = (programs) => {
  if (!programs || programs.length === 0) return [];
  return removeDuplicates(programs, 'slug');
};

// ================= ROUTES CORRIGÉES =================

router.get(
  '/site-data',
  asyncHandler(async (req, res) => {
    const [settingsResult, socialsResult, statsResult, testimonialsResult] = await Promise.all([
      query('SELECT * FROM site_settings WHERE id = 1 LIMIT 1'),
      query('SELECT DISTINCT * FROM social_links ORDER BY sort_order ASC, id ASC'),
      query('SELECT * FROM community_stats ORDER BY sort_order ASC, id ASC'),
      query('SELECT * FROM testimonials WHERE is_published = TRUE ORDER BY id DESC'),
    ]);

    res.json({
      settings: settingsResult.rows[0] || null,
      socials: socialsResult.rows,
      stats: getUniqueStats(statsResult.rows),
      testimonials: getUniqueTestimonials(testimonialsResult.rows),
    });
  })
);

router.get(
  '/events',
  asyncHandler(async (req, res) => {
    const { search = '', category } = req.query;
    const params = [];
    const conditions = ['is_published = TRUE'];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(title ILIKE $${params.length} OR summary ILIKE $${params.length} OR description ILIKE $${params.length})`);
    }

    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    const result = await query(
      `SELECT DISTINCT ON (slug) * FROM events WHERE ${conditions.join(' AND ')} 
       ORDER BY slug, event_date DESC NULLS LAST, created_at DESC`,
      params
    );

    res.json({ items: getUniqueEvents(result.rows) });
  })
);

router.get(
  '/programs',
  asyncHandler(async (req, res) => {
    const { search = '', frequency } = req.query;
    const params = [];
    const conditions = ['is_published = TRUE'];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(title ILIKE $${params.length} OR description ILIKE $${params.length})`);
    }

    if (frequency) {
      params.push(frequency);
      conditions.push(`frequency = $${params.length}`);
    }

    const result = await query(
      `SELECT DISTINCT ON (slug) * FROM programs WHERE ${conditions.join(' AND ')} 
       ORDER BY slug, start_date DESC NULLS LAST, created_at DESC`,
      params
    );

    res.json({ items: getUniquePrograms(result.rows) });
  })
);

router.get(
  '/media',
  asyncHandler(async (req, res) => {
    const { search = '', type } = req.query;
    const params = [];
    const conditions = ['is_published = TRUE'];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(title ILIKE $${params.length} OR description ILIKE $${params.length})`);
    }

    if (type) {
      params.push(type);
      conditions.push(`type = $${params.length}`);
    }

    const result = await query(
      `SELECT DISTINCT ON (title, type, file_url) * FROM media_items 
       WHERE ${conditions.join(' AND ')} 
       ORDER BY title, type, file_url, created_at DESC`,
      params
    );

    res.json({ items: getUniqueMedia(result.rows) });
  })
);

router.get(
  '/media/:id/download',
  asyncHandler(async (req, res) => {
    const mediaResult = await query('SELECT * FROM media_items WHERE id = $1 LIMIT 1', [req.params.id]);
    const item = mediaResult.rows[0];
    if (!item) return res.status(404).json({ message: 'Média introuvable.' });

    await query('UPDATE media_items SET download_count = download_count + 1 WHERE id = $1', [item.id]);
    res.redirect(item.file_url);
  })
);

router.get(
  '/events/:id/pdf',
  asyncHandler(async (req, res) => {
    const result = await query('SELECT * FROM events WHERE id = $1 LIMIT 1', [req.params.id]);
    const item = result.rows[0];
    if (!item) return res.status(404).json({ message: 'Événement introuvable.' });

    await query('UPDATE events SET download_count = download_count + 1 WHERE id = $1', [item.id]);
    createA5Pdf(res, {
      title: item.title,
      subtitle: `Catégorie : ${item.category} • Date : ${item.event_date || '—'}`,
      body: `${item.summary || ''}\n\n${item.description || ''}\n\nLieu : ${item.location || 'Non renseigné'}`,
      footer: 'Événement exporté depuis le site Eglise ETDV.',
    });
  })
);

router.get(
  '/programs/:id/pdf',
  asyncHandler(async (req, res) => {
    const result = await query('SELECT * FROM programs WHERE id = $1 LIMIT 1', [req.params.id]);
    const item = result.rows[0];
    if (!item) return res.status(404).json({ message: 'Programme introuvable.' });

    await query('UPDATE programs SET download_count = download_count + 1 WHERE id = $1', [item.id]);
    createA5Pdf(res, {
      title: item.title,
      subtitle: `Fréquence : ${item.frequency} • Date : ${item.start_date || '—'}`,
      body: `${item.description || ''}\n\nHoraire : ${item.schedule_time || '—'}\nLieu : ${item.location || 'Non renseigné'}`,
      footer: 'Programme exporté depuis le site Eglise ETDV.',
    });
  })
);

router.post(
  '/contact',
  asyncHandler(async (req, res) => {
    const { fullName, email, phone, subject, message, website } = req.body;

    if (website) {
      return res.json({ message: 'Message enregistré.' });
    }

    if (!fullName || !email || !subject || !message) {
      return res.status(400).json({ message: 'Veuillez remplir les champs obligatoires.' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Adresse email invalide.' });
    }

    await query(
      `INSERT INTO contact_messages (full_name, email, phone, subject, message)
       VALUES ($1, $2, $3, $4, $5)`,
      [fullName, email, phone || null, subject, message]
    );

    await sendContactEmail({ fullName, email, phone, subject, message });

    res.status(201).json({ message: 'Votre message a été transmis.' });
  })
);

router.post(
  '/subscribe',
  asyncHandler(async (req, res) => {
    const { fullName, email } = req.body;

    if (!fullName || !email) {
      return res.status(400).json({ message: 'Nom complet et email requis.' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Adresse email invalide.' });
    }

    await query(
      `INSERT INTO subscribers (full_name, email)
       VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name`,
      [fullName, email]
    );

    res.status(201).json({ message: 'Abonnement enregistré.' });
  })
);

// ================= ROUTE POUR NETTOYER LES DOUBLONS EXISTANTS =================
// À EXÉCUTER UNE SEULE FOIS, PUIS SUPPRIMER OU DÉSACTIVER

router.post(
  '/admin/cleanup-duplicates',
  asyncHandler(async (req, res) => {
    const results = {};
    
    // 1. Nettoyer social_links
    const socialCleanup = await query(`
      DELETE FROM social_links 
      WHERE id NOT IN (
        SELECT MIN(id) 
        FROM social_links 
        GROUP BY platform, url
      )
      RETURNING id
    `);
    results.social_links_deleted = socialCleanup.rowCount;
    
    // 2. Nettoyer community_stats
    const statsCleanup = await query(`
      DELETE FROM community_stats 
      WHERE id NOT IN (
        SELECT MIN(id) 
        FROM community_stats 
        GROUP BY label
      )
      RETURNING id
    `);
    results.stats_deleted = statsCleanup.rowCount;
    
    // 3. Nettoyer testimonials
    const testimonialsCleanup = await query(`
      DELETE FROM testimonials 
      WHERE id NOT IN (
        SELECT MIN(id) 
        FROM testimonials 
        GROUP BY author_name, content
      )
      RETURNING id
    `);
    results.testimonials_deleted = testimonialsCleanup.rowCount;
    
    // 4. Nettoyer events (par slug)
    const eventsCleanup = await query(`
      DELETE FROM events 
      WHERE id NOT IN (
        SELECT MIN(id) 
        FROM events 
        GROUP BY slug
      )
      RETURNING id
    `);
    results.events_deleted = eventsCleanup.rowCount;
    
    // 5. Nettoyer programs (par slug)
    const programsCleanup = await query(`
      DELETE FROM programs 
      WHERE id NOT IN (
        SELECT MIN(id) 
        FROM programs 
        GROUP BY slug
      )
      RETURNING id
    `);
    results.programs_deleted = programsCleanup.rowCount;
    
    // 6. Nettoyer media_items (par titre + type + URL)
    const mediaCleanup = await query(`
      DELETE FROM media_items 
      WHERE id NOT IN (
        SELECT MIN(id) 
        FROM media_items 
        GROUP BY title, type, file_url
      )
      RETURNING id
    `);
    results.media_deleted = mediaCleanup.rowCount;
    
    res.json({
      success: true,
      message: 'Nettoyage des doublons terminé',
      deleted_counts: results,
      total_deleted: Object.values(results).reduce((a, b) => a + b, 0)
    });
  })
);

export default router;