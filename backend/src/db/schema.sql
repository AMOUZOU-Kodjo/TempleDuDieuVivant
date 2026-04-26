-- ============================================
-- TABLE site_settings (pas de changement)
-- ============================================
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY,
  church_name VARCHAR(150) DEFAULT 'Eglise ETDV',
  logo_url TEXT DEFAULT '/logo-etdv.svg',
  welcome_message TEXT DEFAULT 'Nous sommes heureux de vous accueillir sur le site officiel de notre communauté chrétienne. Ici, chaque âme est précieuse, chaque cœur est une promesse, et chaque visite est une bénédiction.',
  verse_text TEXT DEFAULT 'Venez à moi, vous tous qui êtes fatigués et chargés, et je vous donnerai du repos.',
  verse_reference VARCHAR(120) DEFAULT 'Matthieu 11:28',
  about_history TEXT DEFAULT 'Notre histoire est celle d’une communauté engagée dans la foi et le service.',
  about_commitment TEXT DEFAULT 'Notre engagement est de servir Dieu et les hommes avec excellence.',
  about_mission TEXT DEFAULT 'Notre mission est d’annoncer l’Évangile et de former des disciples.',
  about_impact TEXT DEFAULT 'Notre impact se traduit par des vies transformées et des familles restaurées.',
  contact_email VARCHAR(180) DEFAULT 'phypsipy@gmail.com',
  contact_phone VARCHAR(80) DEFAULT '+229 00 00 00 00',
  contact_address TEXT DEFAULT 'Adresse de l’église',
  map_link TEXT DEFAULT 'https://maps.google.com',
  map_embed_url TEXT DEFAULT 'https://www.google.com/maps?q=Porto-Novo&output=embed',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE social_links AVEC contrainte UNIQUE
-- ============================================
CREATE TABLE IF NOT EXISTS social_links (
  id SERIAL PRIMARY KEY,
  platform VARCHAR(80) NOT NULL,
  label VARCHAR(120),
  url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT unique_platform_url UNIQUE (platform, url)
);

-- ============================================
-- TABLE community_stats AVEC contrainte UNIQUE
-- ============================================
CREATE TABLE IF NOT EXISTS community_stats (
  id SERIAL PRIMARY KEY,
  label VARCHAR(120) NOT NULL,
  value VARCHAR(120) NOT NULL,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT unique_stats_label UNIQUE (label)
);

-- ============================================
-- TABLE testimonials AVEC contrainte UNIQUE
-- ============================================
CREATE TABLE IF NOT EXISTS testimonials (
  id SERIAL PRIMARY KEY,
  author_name VARCHAR(160) NOT NULL,
  role VARCHAR(160),
  content TEXT NOT NULL,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT unique_testimonial_content UNIQUE (author_name, content)
);

-- ============================================
-- TABLE events (déjà bonne avec slug UNIQUE)
-- ============================================
CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(200) UNIQUE NOT NULL,
  summary TEXT,
  description TEXT,
  category VARCHAR(40) NOT NULL CHECK (category IN ('news', 'message', 'verse')),
  event_date DATE,
  location TEXT,
  image_url TEXT,
  views INTEGER DEFAULT 0,
  download_count INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE programs (déjà bonne avec slug UNIQUE)
-- ============================================
CREATE TABLE IF NOT EXISTS programs (
  id SERIAL PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(200) UNIQUE NOT NULL,
  description TEXT,
  frequency VARCHAR(40) NOT NULL CHECK (frequency IN ('weekly', 'monthly', 'yearly')),
  start_date DATE,
  schedule_time VARCHAR(80),
  location TEXT,
  download_count INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE media_items AVEC contrainte UNIQUE
-- ============================================
CREATE TABLE IF NOT EXISTS media_items (
  id SERIAL PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  description TEXT,
  type VARCHAR(40) NOT NULL CHECK (type IN ('photo', 'video', 'audio')),
  file_url TEXT NOT NULL,
  thumbnail_url TEXT,
  download_count INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT unique_media_title_type_url UNIQUE (title, type, file_url)
);

-- ============================================
-- TABLE contact_messages (pas de changement)
-- ============================================
CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(180) NOT NULL,
  email VARCHAR(180) NOT NULL,
  phone VARCHAR(60),
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE subscribers (déjà bonne avec email UNIQUE)
-- ============================================
CREATE TABLE IF NOT EXISTS subscribers (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(180) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE admins (déjà bonne avec email UNIQUE)
-- ============================================
CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(180) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(60) DEFAULT 'super_admin',
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE audit_logs (pas de changement)
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  admin_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(120) NOT NULL,
  entity_id INTEGER,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- INSERTIONS CORRIGÉES avec ON CONFLICT sur les bonnes colonnes
-- ============================================

INSERT INTO site_settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- ✅ Correction: ON CONFLICT sur la contrainte unique_platform_url
INSERT INTO social_links (platform, label, url, sort_order)
VALUES
  ('facebook', 'Facebook', 'https://facebook.com', 1),
  ('instagram', 'Instagram', 'https://instagram.com', 2),
  ('youtube', 'YouTube', 'https://youtube.com', 3)
ON CONFLICT (platform, url) DO NOTHING;

-- ✅ Correction: ON CONFLICT sur la contrainte unique_stats_label
INSERT INTO community_stats (label, value, description, sort_order)
VALUES
  ('Membres actifs', '+850', 'Personnes engagées dans la vie communautaire.', 1),
  ('Programmes annuels', '52', 'Rencontres régulières et rendez-vous spirituels.', 2),
  ('Groupes de prière', '18', 'Petits groupes et cellules de maison.', 3),
  ('Actions sociales', '24', 'Initiatives solidaires réalisées chaque année.', 4)
ON CONFLICT (label) DO NOTHING;

-- ✅ Correction: ON CONFLICT sur la contrainte unique_testimonial_content
INSERT INTO testimonials (author_name, role, content, is_published)
VALUES
  ('Marie K.', 'Fidèle', 'Cette communauté m’a aidée à retrouver la paix et une nouvelle espérance.', TRUE),
  ('Samuel T.', 'Jeune engagé', 'Les programmes hebdomadaires m’ont permis de grandir spirituellement.', TRUE)
ON CONFLICT (author_name, content) DO NOTHING;

-- ✅ Déjà correcte avec ON CONFLICT (slug)
INSERT INTO events (title, slug, summary, description, category, event_date, location, is_published)
VALUES
  ('Message dominical', 'message-dominical', 'Un message d’espérance pour la communauté.', 'Retrouvez le message dominical complet et partagez-le avec votre entourage.', 'message', CURRENT_DATE + INTERVAL '2 day', 'Temple principal', TRUE),
  ('Verset de la semaine', 'verset-semaine', 'Une méditation courte et inspirante.', 'Un verset à méditer chaque semaine pour fortifier la foi.', 'verse', CURRENT_DATE, 'En ligne', TRUE),
  ('Annonce spéciale', 'annonce-speciale', 'Informations importantes pour la communauté.', 'Toutes les nouvelles importantes de l’église regroupées ici.', 'news', CURRENT_DATE + INTERVAL '7 day', 'Eglise ETDV', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- ✅ Déjà correcte avec ON CONFLICT (slug)
INSERT INTO programs (title, slug, description, frequency, start_date, schedule_time, location, is_published)
VALUES
  ('Culte du dimanche', 'culte-dimanche', 'Temps de célébration, de prière et d’enseignement.', 'weekly', CURRENT_DATE + INTERVAL '1 day', '09:00', 'Temple principal', TRUE),
  ('Veillée mensuelle', 'veillee-mensuelle', 'Un temps prolongé de prière et de louange.', 'monthly', CURRENT_DATE + INTERVAL '10 day', '20:00', 'Temple principal', TRUE),
  ('Convention annuelle', 'convention-annuelle', 'Grand rassemblement annuel de la communauté.', 'yearly', CURRENT_DATE + INTERVAL '90 day', '08:00', 'Campus ETDV', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- ✅ Correction: ON CONFLICT sur la contrainte unique_media_title_type_url
INSERT INTO media_items (title, description, type, file_url, thumbnail_url, is_published)
VALUES
  ('Culte du dimanche', 'Photo de culte en assemblée.', 'photo', 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1200&auto=format&fit=crop', 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=600&auto=format&fit=crop', TRUE),
  ('Louange communautaire', 'Vidéo de louange.', 'video', 'https://www.youtube.com/watch?v=YnCuqwnhS0k', 'https://img.youtube.com/vi/YnCuqwnhS0k/hqdefault.jpg', TRUE),
  ('Enseignement audio', 'Audio d’enseignement.', 'audio', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', NULL, TRUE)
ON CONFLICT (title, type, file_url) DO NOTHING;