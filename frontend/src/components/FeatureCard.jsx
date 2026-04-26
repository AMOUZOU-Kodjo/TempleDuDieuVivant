// src/components/FeatureCard.jsx
import { motion } from 'framer-motion';

const FeatureCard = ({ Icon, text, index }) => {
  return (
    <motion.div
      className="flex items-center gap-3 rounded-lg bg-white p-3 shadow-soft border border-slate-100"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
    >
      <div className="rounded-full bg-brand-100 p-2">
        <Icon className="text-xl text-brand-600" />
      </div>
      <span className="font-medium text-slate-700">{text}</span>
    </motion.div>
  );
};

export default FeatureCard;