import { BookOpen, ChevronRight, Cross, Facebook, Heart, Instagram, Send, Youtube } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SectionHeader from '../../components/SectionHeader';
import { useSiteData } from './useSiteData';
import { FeatureCard, MetricsGrid, SocialIcon } from './shared';
import { useMemo } from 'react';
import { FaFacebook, FaInstagram, FaYoutube, FaWhatsapp } from 'react-icons/fa';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const socialIconMap = {
  facebook: FaFacebook,
  instagram: FaInstagram,
  youtube: FaYoutube,
  whatsapp: FaWhatsapp,
};

function getSocialColor(platform) {
  const colors = {
    facebook: 'hover:bg-blue-600',
    instagram: 'hover:bg-pink-600',
    youtube: 'hover:bg-red-600',
    whatsapp: 'hover:bg-green-600',
    twitter: 'hover:bg-sky-500',
  };

  return colors[platform?.toLowerCase()] || 'hover:bg-brand-600';
}

export function HomePage() {
  // const { settings, socials, stats } = useSiteData();

  const { settings, socials: rawSocials, stats } = useSiteData();

// On filtre pour ne garder qu'une seule icône par plateforme
const socials = useMemo(() => {
  if (!rawSocials) return [];
  const seen = new Set();
  return rawSocials.filter(item => {
    const platform = item.platform?.toLowerCase();
    if (seen.has(platform)) return false;
    seen.add(platform);
    return true;
  });
}, [rawSocials]);

  const features = [
    { icon: Heart, text: 'Amour et Compassion' },
    { icon: Cross, text: 'Foi et Espérance' },
    { icon: BookOpen, text: 'Enseignement Biblique' },
  ];

  return (
    <main>
      <section className="relative overflow-hidden from-base-200 to-base-300">
        <div className="absolute inset-0 opacity-5">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        <motion.div
          className="absolute -left-20 top-20 h-64 w-64 rounded-full bg-brand-200/20 blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute -right-20 bottom-20 h-80 w-80 rounded-full bg-amber-200/20 blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        <div className="container-shell relative z-10 py-16 lg:py-24">
          <motion.div
            initial={{ rotate: -10, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
            className="mb-6 flex justify-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-semibold text-brand-700">
              <span>🙏</span>
              <span>Béni soit Dieu</span>
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="text-center text-3xl font-bold uppercase text-slate-900 md:text-5xl lg:text-6xl"
          >
            Bienvenue Au {settings.church_name || 'Temple du Dieu Vivant'}
          </motion.h1>

          <div className="mt-12 flex flex-col-reverse gap-12 lg:flex-row lg:items-center lg:gap-16">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="flex-1"
            >
              <motion.div
                variants={itemVariants}
                className="rounded-3xl border-l-4 border-brand-600 bg-white/90 p-6 shadow-soft backdrop-blur-sm transition-all hover:shadow-lg lg:p-8"
                whileHover={{ scale: 1.02, x: 5 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <motion.p
                  variants={itemVariants}
                  className="text-base leading-8 text-slate-600 md:text-lg"
                >
                  {settings.welcome_message}
                </motion.p>

                <motion.div
                  className="my-8 rounded-xl bg-gradient-to-r from-brand-50 to-transparent p-6"
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <blockquote className="text-center">
                    <p className="mb-3 text-xl font-bold text-slate-800 md:text-2xl">
                      &quot;{settings.verse_text}&quot;
                    </p>
                    <footer className="font-semibold text-brand-600">
                      — {settings.verse_reference}
                    </footer>
                  </blockquote>
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
                >
                  {features.map((feature, index) => (
                    <FeatureCard
                      key={feature.text}
                      Icon={feature.icon}
                      text={feature.text}
                      index={index}
                    />
                  ))}
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="mt-8 flex flex-wrap items-center justify-center gap-4"
                >
                  <Link to="/contact" className="btn-primary group">
                    Nous contacter
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link to="/galerie" className="btn-secondary group">
                    Découvrir la galerie
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="mt-8 flex flex-wrap items-center justify-center gap-3"
                >
                  {socials.map((social) => {
                    const Icon = socialIconMap[social.platform?.toLowerCase()] || Send;
                    return (
                      <SocialIcon
                        key={social.id}
                        Icon={Icon}
                        url={social.url}
                        label={social.platform || 'Réseau social'}
                        color={getSocialColor(social.platform)}
                      />
                    );
                  })}
                </motion.div>
              </motion.div>
            </motion.div>

            <motion.div
              className="flex-1"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="relative flex justify-center">
                <div className="absolute inset-0 rounded-full bg-brand-200/20 blur-3xl transition-all duration-500 group-hover:bg-brand-200/30" />

                <motion.div
                  className="relative z-10"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <img
                    src={settings.logo_url || '/logo-etdv.svg'}
                    alt={`Logo ${settings.church_name || 'ETDV'}`}
                    className="h-64 w-64 rounded-full border-4 border-brand-600 object-cover shadow-2xl transition-all duration-300 md:h-80 md:w-80 lg:h-96 lg:w-96"
                    loading="lazy"
                  />
                </motion.div>

                <motion.div
                  className="absolute -bottom-4 -right-4 z-20 rounded-full bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-2 text-sm font-bold text-white shadow-lg"
                  animate={{
                    y: [0, -8, 0],
                    rotate: [0, -5, 0, 5, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  ⭐ Depuis 2000
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {stats && stats.length > 0 && (
        <section className="bg-gradient-to-b from-white to-slate-50 py-20">
          <div className="container-shell">
            <SectionHeader
              badge="Impact"
              title="Quelques chiffres de la communauté"
              subtitle="Des indicateurs visibles et administrables pour valoriser la vie de l'église."
            />
            <MetricsGrid stats={stats} />
          </div>
        </section>
      )}
    </main>
  );
}
