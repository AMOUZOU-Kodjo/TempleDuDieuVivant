import React, { memo } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Quote, Heart, Users, Target, Clock, Globe, Church, Sparkles } from "lucide-react";
import SectionHeader from '../../components/SectionHeader';
import { useSiteData } from './useSiteData';
import { MetricsGrid } from './shared';

// ================= CONFIGURATION =================
const SECTIONS_CONFIG = [
  {
    id: "histoire",
    title: "Notre Histoire",
    icon: Clock,
    color: "border-yellow-500",
    gradient: "from-yellow-500/10",
    bgGradient: "from-yellow-500/5",
  },
  {
    id: "mission",
    title: "Notre Mission",
    icon: Target,
    color: "border-blue-500",
    gradient: "from-blue-500/10",
    bgGradient: "from-blue-500/5",
  },
  {
    id: "engagement",
    title: "Notre Engagement",
    icon: Heart,
    color: "border-green-500",
    gradient: "from-green-500/10",
    bgGradient: "from-green-500/5",
  },
  {
    id: "impact",
    title: "Notre Impact",
    icon: Globe,
    color: "border-purple-500",
    gradient: "from-purple-500/10",
    bgGradient: "from-purple-500/5",
  },
];

// ================= FONCTIONS UTILITAIRES DE DÉDOUBLONNAGE =================

/**
 * Supprime les doublons d'un tableau basé sur une clé unique
 */
const removeDuplicatesByKey = (array, key) => {
  if (!array || !Array.isArray(array)) return [];
  return Array.from(new Map(array.map(item => [item[key], item])).values());
};

/**
 * Dédoublonne les témoignages (par ID puis par contenu)
 */
const getUniqueTestimonials = (testimonials) => {
  if (!testimonials || testimonials.length === 0) return [];
  
  // 1. Dédoublonner par ID
  const uniqueById = removeDuplicatesByKey(testimonials, 'id');
  
  // 2. Dédoublonner par contenu (auteur + message)
  const uniqueByContent = Array.from(
    new Map(uniqueById.map(item => [`${item.author_name}-${item.content}`, item])).values()
  );
  
  return uniqueByContent;
};

/**
 * Dédoublonne les statistiques (par label)
 */
const getUniqueStats = (stats) => {
  if (!stats || stats.length === 0) return [];
  
  // Dédoublonner par label (car les statistiques sont uniques par leur nom)
  const uniqueByLabel = removeDuplicatesByKey(stats, 'label');
  
  // Supprimer aussi les doublons potentiels par valeur
  const uniqueByValue = Array.from(
    new Map(uniqueByLabel.map(item => [`${item.label}-${item.value}`, item])).values()
  );
  
  return uniqueByValue;
};

// ================= COMPOSANTS =================

const SectionCard = memo(({ section, content, index }) => {
  const Icon = section.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className={`group relative bg-base-200 text-accent border-l-4 ${section.color}
        rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${section.gradient} 
          opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
      />

      <div className="relative z-10 space-y-4">
        <div className="flex items-center justify-between">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${section.bgGradient} 
            flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
            <Icon className={`w-6 h-6 ${section.color.replace('border-', 'text-')}`} />
          </div>
          <div className={`text-4xl opacity-20 group-hover:opacity-40 transition-opacity`}>
            {index + 1}
          </div>
        </div>

        <h3 className="text-xl font-bold group-hover:text-accent transition-colors">
          {section.title}
        </h3>

        <p className="text-base-content/70 leading-relaxed">
          {content}
        </p>

        <div className={`w-12 h-0.5 bg-gradient-to-r ${section.color.replace('border-', 'from-')} 
          to-transparent group-hover:w-full transition-all duration-500`} />
      </div>
    </motion.article>
  );
});

SectionCard.propTypes = {
  section: PropTypes.object.isRequired,
  content: PropTypes.string,
  index: PropTypes.number,
};

const TestimonialCard = memo(({ testimonial, index }) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="group relative bg-base-100 rounded-2xl p-6 shadow-md hover:shadow-xl 
        transition-all duration-300 overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-24 h-24 opacity-5 group-hover:opacity-10 transition-opacity">
        <Quote className="w-full h-full" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
            <Quote className="w-4 h-4 text-accent" />
          </div>
          <span className="text-xs font-medium text-accent">Témoignage</span>
        </div>

        <p className="text-sm leading-relaxed text-base-content/80 italic mb-6">
          "{testimonial.content}"
        </p>

        <div className="border-t border-base-300 pt-4">
          <p className="font-bold text-base-content group-hover:text-accent transition-colors">
            {testimonial.author_name}
          </p>
          <p className="text-xs text-base-content/50 mt-1">
            {testimonial.role || 'Membre de la communauté'}
          </p>
        </div>
      </div>
    </motion.article>
  );
});

TestimonialCard.propTypes = {
  testimonial: PropTypes.object.isRequired,
  index: PropTypes.number,
};

// ✅ COMPOSANT STATISTIQUES CORRIGÉ (sans doublons)
const StatsPreview = memo(({ stats }) => {
  // Statistiques par défaut (utilisées si aucune donnée backend)
  const defaultStats = [
    { id: "years", label: "Années d'existence", value: "24+", icon: Clock },
    { id: "members", label: "Membres actifs", value: "500+", icon: Users },
    { id: "projects", label: "Projets réalisés", value: "50+", icon: Heart },
    { id: "services", label: "Cultes hebdomadaires", value: "3", icon: Church },
  ];

  // Si on a des stats du backend, les dédoublonner
  let displayStats = defaultStats;
  
  if (stats && stats.length > 0) {
    // Appliquer le dédoublonnage
    const uniqueStats = getUniqueStats(stats);
    
    if (uniqueStats.length > 0) {
      displayStats = uniqueStats.map(stat => ({
        id: stat.id || stat.label,
        label: stat.label,
        value: stat.value,
        // Assigner une icône basée sur le label
        icon: stat.label?.includes('Membres') ? Users :
              stat.label?.includes('Programmes') ? Clock :
              stat.label?.includes('Groupes') ? Heart :
              stat.label?.includes('Actions') ? Globe : Sparkles
      }));
    }
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {displayStats.map((stat, index) => {
        const Icon = stat.icon;
        
        return (
          <motion.div
            key={`${stat.id}-${index}`} // Clé unique garantie
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05, y: -5 }}
            className="group relative bg-base-200 rounded-2xl p-6 text-center 
              shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
          >
            <div className="relative mb-4">
              <div className="absolute inset-0 bg-accent/10 rounded-full blur-xl opacity-0 
                group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative w-16 h-16 mx-auto rounded-full bg-gradient-to-br 
                from-accent/20 to-accent/5 flex items-center justify-center
                group-hover:scale-110 transition-transform duration-300">
                <Icon className="w-8 h-8 text-accent" />
              </div>
            </div>

            <p className="text-3xl font-bold text-accent mb-2">
              {stat.value}
            </p>

            <p className="text-sm font-medium text-base-content/70">
              {stat.label}
            </p>

            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r 
              from-transparent via-accent/50 to-transparent scale-x-0 
              group-hover:scale-x-100 transition-transform duration-500" />
          </motion.div>
        );
      })}
    </div>
  );
});

StatsPreview.propTypes = {
  stats: PropTypes.array,
};

// ================= COMPOSANT PRINCIPAL =================
export function AboutPage() {
  const { settings, stats, testimonials } = useSiteData();

  // Appliquer le dédoublonnage sur TOUTES les données
  const uniqueStats = getUniqueStats(stats);
  const uniqueTestimonials = getUniqueTestimonials(testimonials);

  // Sections dynamiques basées sur les données du backend
  const sections = [
    { ...SECTIONS_CONFIG[0], content: settings?.about_history || "Notre église a été fondée avec pour mission de servir notre communauté chrétienne. Depuis notre création, nous nous engageons à partager l'amour de Dieu et à grandir ensemble dans la foi." },
    { ...SECTIONS_CONFIG[1], content: settings?.about_mission || "Aimer Dieu, servir notre prochain et faire grandir la foi en Jésus-Christ. Nous nous engageons à être une lumière dans notre communauté et à partager l'évangile avec amour et compassion." },
    { ...SECTIONS_CONFIG[2], content: settings?.about_commitment || "Nous servons notre communauté avec amour et dévouement. Notre engagement est de vivre notre foi au quotidien et d'accompagner chacun dans son cheminement spirituel." },
    { ...SECTIONS_CONFIG[3], content: settings?.about_impact || "Notre impact se mesure à travers les vies transformées, les familles soutenues et la communauté édifiée. Chaque jour, nous voyons la main de Dieu à l'œuvre." },
  ];

  return (
    <main className="min-h-screen ">
      
      {/* Hero Section */}
      <section className="relative bg-slate-200 py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(circle at 2px 2px, currentColor 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="inline-block px-4 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
              À propos
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
              Une église tournée vers{" "}
              <span className="bg-gradient-to-r from-accent to-accent/70 bg-clip-text text-transparent">
                la foi, l'amour et le service
              </span>
            </h1>
            <p className="text-lg md:text-xl text-base-content/70">
              Découvrez l'histoire, la mission et l'impact de la communauté chrétienne.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Sections Histoire, Mission, Engagement, Impact */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-2">
          {sections.map((section, index) => (
            <SectionCard
              key={section.id}
              section={section}
              content={section.content}
              index={index}
            />
          ))}
        </div>
      </section>

      {/* Section Statistiques - VERSION CORRIGÉE SANS DOUBLONS */}
      <section className="bg-slate-500 py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-accent/10 text-accent mb-3">
              Communauté
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Statistiques de la communauté
            </h2>
            <p className="text-base-content/60 max-w-2xl mx-auto">
              Quelques indicateurs qui témoignent de la croissance et de l'engagement de l'église.
            </p>
          </motion.div>

          {/* Passage des statistiques dédoublonnées */}
          <StatsPreview stats={uniqueStats} />
        </div>
      </section>

      {/* Section Témoignages - VERSION CORRIGÉE SANS DOUBLONS */}
      <section className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-accent/10 text-accent mb-3">
            Témoignages
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ce que disent les fidèles
          </h2>
          <p className="text-base-content/60 max-w-2xl mx-auto">
            Des voix authentiques qui racontent l'impact spirituel de la communauté.
          </p>
        </motion.div>

        {uniqueTestimonials.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-3">
            {uniqueTestimonials.map((testimonial, index) => (
              <TestimonialCard 
                key={testimonial.id} 
                testimonial={testimonial} 
                index={index} 
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Quote className="w-16 h-16 mx-auto text-base-content/20 mb-4" />
            <p className="text-base-content/60">Aucun témoignage pour le moment.</p>
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-accent to-accent/80 py-16 text-center text-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="container mx-auto px-4"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Rejoignez-nous
          </h2>
          <p className="text-lg mb-6 opacity-90 max-w-2xl mx-auto">
            Venez vivre la foi avec nous et faire partie de cette grande famille.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/visite"
              className="btn btn-outline border-white text-white hover:bg-white hover:text-accent transition-all duration-300"
            >
              Nous rendre visite
            </Link>
            <Link
              to="/contact"
              className="btn bg-white text-accent hover:bg-white/90 transition-all duration-300"
            >
              Nous contacter
            </Link>
          </div>
        </motion.div>
      </section>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: hsl(var(--b2));
        }
        ::-webkit-scrollbar-thumb {
          background: hsl(var(--a) / 0.3);
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: hsl(var(--a) / 0.5);
        }
      `}</style>
    </main>
  );
}

export default AboutPage;