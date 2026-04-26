import { motion } from 'framer-motion';

export function SocialIcon({ Icon, url, label, color }) {
  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`
        group relative rounded-full border-2 border-brand-600 p-3 text-xl
        text-brand-600 transition-all duration-300 hover:text-white
        hover:shadow-lg hover:-translate-y-1 ${color}
      `}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
      
      {/* Tooltip */}
      <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 
                       whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs 
                       text-white opacity-0 transition-opacity duration-300 
                       group-hover:opacity-100">
        {label}
      </span>
    </motion.a>
  );
}
