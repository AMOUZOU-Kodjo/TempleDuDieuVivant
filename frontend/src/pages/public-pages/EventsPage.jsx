import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import {
  Search,
  Filter,
  Calendar,
  Download,
  Share2,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Loader,
  MessageCircle,
  Newspaper,
  BookOpen,
  Heart,
  DownloadCloud,
  Printer,
} from "lucide-react";
import { api } from '../../lib/api';
import { downloadPublicFile } from '../../utils/media';

// ==================== CONFIGURATION ====================
const EVENTS_CONFIG = {
  postsPerPage: 6,
  animationVariants: {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  }
};

// ==================== COMPOSANT EVENT CARD ====================
const EventCard = ({ post, onView, onExport, index, isLiked, onLike }) => {
  // Déterminer le type du post (avec fallback)
  const getPostType = () => {
    if (post.type) return post.type;
    if (post.category) return post.category;
    if (post.post_type) return post.post_type;
    return 'news'; // valeur par défaut
  };

  const postType = getPostType();
  
  const getTypeIcon = () => {
    switch(postType) {
      case 'message': return MessageCircle;
      case 'verse': return BookOpen;
      default: return Newspaper;
    }
  };

  const TypeIcon = getTypeIcon();
  
  const getTypeColor = () => {
    switch(postType) {
      case 'message': return 'from-blue-500 to-cyan-500';
      case 'verse': return 'from-purple-500 to-pink-500';
      default: return 'from-green-500 to-emerald-500';
    }
  };

  const getTypeLabel = () => {
    switch(postType) {
      case 'message': return 'Message';
      case 'verse': return 'Verset';
      default: return 'Nouvelle';
    }
  };

  return (
    <motion.div
      variants={EVENTS_CONFIG.animationVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -5 }}
      className="group relative bg-base-200 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
      onClick={() => onView(post)}
    >
      <div className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${getTypeColor()}`} />

      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 rounded-xl bg-gradient-to-r ${getTypeColor()} bg-opacity-10`}>
            <TypeIcon className="w-6 h-6" style={{
              color: postType === 'message' ? '#3b82f6' : postType === 'verse' ? '#a855f7' : '#10b981'
            }} />
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 text-xs font-semibold rounded-full capitalize
              ${postType === 'message' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                postType === 'verse' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' :
                'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'}`}>
              {getTypeLabel()}
            </span>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                onLike?.(post);
              }}
              className={`${isLiked ? "text-red-500" : "text-base-content/30 hover:text-red-500"}`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
            </motion.button>
          </div>
        </div>

        <h3 className="text-xl font-bold mb-3 line-clamp-2 group-hover:text-accent transition-colors">
          {post.title || post.titre || 'Sans titre'}
        </h3>

        <p className="text-base-content/70 text-sm leading-relaxed mb-4 line-clamp-3">
          {post.content || post.description || post.excerpt || 'Aucun contenu disponible'}
        </p>

        <div className="flex items-center gap-4 text-xs text-base-content/50 mb-4">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{post.date ? new Date(post.date).toLocaleDateString('fr-FR') : 
                    post.created_at ? new Date(post.created_at).toLocaleDateString('fr-FR') :
                    'Date inconnue'}</span>
          </div>
          {post.author && (
            <div className="flex items-center gap-1">
              <MessageCircle className="w-3 h-3" />
              <span>{post.author}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-base-300">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onView(post);
            }}
            className="flex items-center gap-2 text-accent hover:gap-3 transition-all"
          >
            <Eye className="w-4 h-4" />
            <span className="text-sm font-medium">Lire plus</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onExport(post);
            }}
            className="flex items-center gap-2 text-base-content/50 hover:text-accent transition-colors"
            title="Télécharger PDF"
          >
            <DownloadCloud className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none">
        <div className="absolute top-0 -inset-full h-full w-1/2 transform -skew-x-12 bg-gradient-to-r from-transparent to-white/5 animate-shine" />
      </div>
    </motion.div>
  );
};

// ==================== COMPOSANT MODAL ====================
const EventModal = ({ post, isOpen, onClose, onExport }) => {
  if (!post) return null;

  const getPostType = () => {
    if (post.type) return post.type;
    if (post.category) return post.category;
    return 'news';
  };

  const postType = getPostType();

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: post.title || post.titre,
          text: post.content || post.description,
          url: window.location.href
        });
        toast.success('Partagé avec succès !');
      } else {
        await navigator.clipboard.writeText(`${post.title || post.titre}\n\n${post.content || post.description}`);
        toast.success('Copié dans le presse-papiers !');
      }
    } catch (error) {
      toast.error('Erreur lors du partage');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 20 }}
            className="fixed inset-4 md:inset-10 z-50 overflow-y-auto"
          >
            <div className="min-h-full flex items-center justify-center p-4">
              <div className="bg-base-100 rounded-2xl shadow-2xl w-full max-w-2xl relative">
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-2 rounded-full bg-base-200 hover:bg-base-300 transition-colors z-10"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className={`p-3 rounded-xl bg-gradient-to-r 
                      ${postType === 'message' ? 'from-blue-500 to-cyan-500' :
                        postType === 'verse' ? 'from-purple-500 to-pink-500' :
                        'from-green-500 to-emerald-500'} bg-opacity-10`}>
                      {postType === 'message' ? <MessageCircle className="w-6 h-6 text-blue-500" /> :
                       postType === 'verse' ? <BookOpen className="w-6 h-6 text-purple-500" /> :
                       <Newspaper className="w-6 h-6 text-green-500" />}
                    </div>
                    <div>
                      <span className={`text-sm font-medium px-3 py-1 rounded-full capitalize
                        ${postType === 'message' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                          postType === 'verse' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' :
                          'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'}`}>
                        {postType === 'message' ? 'Message' : postType === 'verse' ? 'Verset' : 'Nouvelle'}
                      </span>
                    </div>
                  </div>

                  <h2 className="text-3xl font-bold mb-4">{post.title || post.titre}</h2>

                  <div className="flex flex-wrap gap-4 mb-6 text-sm text-base-content/60">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{post.date ? new Date(post.date).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : post.created_at ? new Date(post.created_at).toLocaleDateString('fr-FR') : 'Date inconnue'}</span>
                    </div>
                    {post.author && (
                      <div className="flex items-center gap-2">
                        <MessageCircle className="w-4 h-4" />
                        <span>{post.author}</span>
                      </div>
                    )}
                  </div>

                  <div className="prose prose-lg max-w-none mb-8">
                    <p className="text-base-content/80 leading-relaxed whitespace-pre-line">
                      {post.content || post.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-6 border-t border-base-200">
                    <button
                      onClick={() => onExport(post)}
                      className="btn btn-accent flex-1 gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Télécharger PDF
                    </button>
                    <button
                      onClick={handleShare}
                      className="btn btn-outline btn-accent flex-1 gap-2"
                    >
                      <Share2 className="w-4 h-4" />
                      Partager
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="btn btn-outline btn-accent"
                      title="Imprimer"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// ==================== COMPOSANT PAGINATION ====================
const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const pages = useMemo(() => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];
    let l;

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i);
      }
    }

    range.forEach((i) => {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      l = i;
    });

    return rangeWithDots;
  }, [currentPage, totalPages]);

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-12">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2 rounded-lg bg-base-200 hover:bg-base-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {pages.map((page, index) => (
        <button
          key={index}
          onClick={() => typeof page === 'number' && onPageChange(page)}
          className={`min-w-[40px] h-10 rounded-lg font-medium transition-all
            ${page === currentPage 
              ? 'bg-accent text-white shadow-lg scale-105' 
              : typeof page === 'number' 
                ? 'bg-base-200 hover:bg-base-300' 
                : 'cursor-default'
            }`}
          disabled={typeof page !== 'number'}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2 rounded-lg bg-base-200 hover:bg-base-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};

// ==================== FILTERS BAR ====================
const FiltersBar = ({ search, onSearchChange, activeFilter, onFilterChange, itemsCount }) => {
  const filters = [
    { label: 'Tous', value: 'all', icon: Filter },
    { label: 'Messages', value: 'message', icon: MessageCircle },
    { label: 'Nouvelles', value: 'news', icon: Newspaper },
    { label: 'Versets', value: 'verse', icon: BookOpen },
  ];

  return (
    <div className="bg-base-200 rounded-xl p-4 mb-8">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-base-content/40" />
          <input
            type="text"
            placeholder="Rechercher un événement par titre, contenu ou auteur..."
            className="input input-bordered w-full pl-10"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => {
            const Icon = filter.icon;
            const isActive = activeFilter === filter.value;
            
            return (
              <button
                key={filter.value}
                onClick={() => onFilterChange(filter.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2
                  ${isActive
                    ? `bg-gradient-to-r ${
                        filter.value === "message"
                          ? "from-blue-500 to-cyan-500"
                          : filter.value === "news"
                          ? "from-green-500 to-emerald-500"
                          : filter.value === "verse"
                          ? "from-purple-500 to-pink-500"
                          : "from-accent to-accent/80"
                      } text-white shadow-lg`
                    : "bg-base-300 hover:bg-base-400 text-base-content/70"
                  }`}
              >
                {Icon && <Icon className="w-4 h-4" />}
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ==================== COMPOSANT PRINCIPAL ====================
export function EventsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedPost, setSelectedPost] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [likedItems, setLikedItems] = useState(() => {
    const saved = localStorage.getItem('eventsLikedItems');
    return saved ? JSON.parse(saved) : {};
  });

  // Sauvegarder les likes
  useEffect(() => {
    localStorage.setItem('eventsLikedItems', JSON.stringify(likedItems));
  }, [likedItems]);

  // Chargement des événements
  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (category !== 'all') params.category = category;
        
        const { data } = await api.get('/public/events', { params });
        
        // La réponse peut être dans data.items ou directement data
        const eventsData = data.items || data || [];
        setItems(eventsData);
        setCurrentPage(1);
      } catch (error) {
        console.error('Erreur de chargement:', error);
        toast.error('Impossible de charger les événements.');
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadEvents, 300);
    return () => clearTimeout(timer);
  }, [search, category]);

  // Filtrer les items (en cas de filtrage supplémentaire)
  const filteredItems = useMemo(() => {
    let filtered = [...items];
    
    // Filtre par catégorie (si l'API ne l'a pas déjà fait)
    if (category !== 'all') {
      filtered = filtered.filter(item => {
        const itemType = item.type || item.category || item.post_type;
        return itemType === category;
      });
    }
    
    // Filtre par recherche (si l'API ne l'a pas déjà fait)
    if (search.trim()) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(item =>
        (item.title || item.titre || '').toLowerCase().includes(searchLower) ||
        (item.content || item.description || '').toLowerCase().includes(searchLower) ||
        (item.author || '').toLowerCase().includes(searchLower)
      );
    }
    
    // Trier par date (plus récent d'abord)
    return filtered.sort((a, b) => {
      const dateA = new Date(a.date || a.created_at || 0);
      const dateB = new Date(b.date || b.created_at || 0);
      return dateB - dateA;
    });
  }, [items, category, search]);

  // Pagination
  const totalPages = Math.ceil(filteredItems.length / EVENTS_CONFIG.postsPerPage);
  const currentItems = useMemo(() => {
    const indexOfLast = currentPage * EVENTS_CONFIG.postsPerPage;
    const indexOfFirst = indexOfLast - EVENTS_CONFIG.postsPerPage;
    return filteredItems.slice(indexOfFirst, indexOfLast);
  }, [filteredItems, currentPage]);

  // Réinitialiser la page quand les filtres changent
  useEffect(() => {
    setCurrentPage(1);
  }, [category, search]);

  // Gestionnaire de like
  const handleLike = useCallback((post) => {
    setLikedItems(prev => ({
      ...prev,
      [post.id]: !prev[post.id]
    }));
    
    toast.success(
      likedItems[post.id] ? 'Retiré des favoris' : 'Ajouté aux favoris',
      { icon: likedItems[post.id] ? '🤍' : '❤️', duration: 1500 }
    );
  }, [likedItems]);

  // Export PDF via l'API
  const exportPDF = useCallback((post) => {
    const postId = post.id || post._id;
    if (postId) {
      downloadPublicFile(
        `${api.defaults.baseURL}/public/events/${postId}/pdf`, 
        `${(post.title || post.titre || 'document').replace(/\s+/g, '_')}.pdf`
      );
      toast.success('Téléchargement du PDF démarré !', {
        icon: '📄',
        duration: 3000
      });
    } else {
      toast.error('Impossible de télécharger ce document');
    }
  }, []);

  const handleViewPost = useCallback((post) => {
    setSelectedPost(post);
    setIsModalOpen(true);
  }, []);

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "hsl(var(--b1))",
            color: "hsl(var(--bc))",
            border: "1px solid hsl(var(--b3))",
          },
        }}
      />

      <main className="min-h-screen bg-base-100">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-base-200 via-base-100 to-base-200 py-20 overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 1px)',
              backgroundSize: '40px 40px'
            }} />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-3xl mx-auto"
            >
              <span className="inline-block px-4 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
                Événements
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
                Actualités, messages et{" "}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  versets à suivre
                </span>
              </h1>
              <p className="text-lg md:text-xl text-base-content/70">
                Consultez, recherchez et téléchargez chaque événement au format PDF.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Section principale */}
        <section className="container mx-auto px-4 py-12">
          <FiltersBar
            search={search}
            onSearchChange={setSearch}
            activeFilter={category}
            onFilterChange={setCategory}
            itemsCount={filteredItems.length}
          />

          {loading && (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader className="w-12 h-12 text-accent animate-spin mb-4" />
              <p className="text-lg text-base-content/50">Chargement des événements...</p>
            </div>
          )}

          {!loading && (
            <>
              <div className="flex justify-between items-center mb-6">
                <p className="text-base-content/60">
                  {filteredItems.length} événement{filteredItems.length > 1 ? 's' : ''} trouvé{filteredItems.length > 1 ? 's' : ''}
                </p>
                {(search !== '' || category !== 'all') && (
                  <button
                    onClick={() => {
                      setSearch('');
                      setCategory('all');
                    }}
                    className="text-sm text-accent hover:underline"
                  >
                    Effacer les filtres
                  </button>
                )}
              </div>

              <AnimatePresence mode="wait">
                {currentItems.length > 0 ? (
                  <motion.div
                    key={category + search + currentPage}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={{
                      hidden: { opacity: 0 },
                      visible: {
                        opacity: 1,
                        transition: { staggerChildren: 0.1 }
                      },
                      exit: {
                        opacity: 0,
                        transition: { staggerChildren: 0.05, staggerDirection: -1 }
                      }
                    }}
                    className="grid md:grid-cols-1 lg:grid-cols-2 gap-6"
                  >
                    {currentItems.map((post, index) => (
                      <EventCard
                        key={post.id || post._id || index}
                        post={post}
                        index={index}
                        onView={handleViewPost}
                        onExport={exportPDF}
                        isLiked={likedItems[post.id || post._id]}
                        onLike={handleLike}
                      />
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-20"
                  >
                    <div className="text-6xl mb-4">📭</div>
                    <h3 className="text-2xl font-bold mb-2">Aucun événement trouvé</h3>
                    <p className="text-base-content/50 mb-6">
                      Essayez de modifier vos filtres ou votre recherche
                    </p>
                    <button
                      onClick={() => {
                        setCategory('all');
                        setSearch('');
                      }}
                      className="btn btn-accent"
                    >
                      Voir tous les événements
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              )}
            </>
          )}
        </section>
      </main>

      <EventModal
        post={selectedPost}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPost(null);
        }}
        onExport={exportPDF}
      />

      <style>{`
        @keyframes shine {
          100% {
            left: 200%;
          }
        }
        .animate-shine {
          animation: shine 0.8s ease-out;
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
    </>
  );
}

export default EventsPage;