import { motion } from 'framer-motion';

export function MetricsGrid({ stats }) {
  if (!stats?.length) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((item, index) => (
        <motion.div
          key={item.id || item.label}
          className="data-card text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
        >
          <p className="text-3xl font-black text-brand-700">{item.value}</p>
          <p className="mt-2 text-sm font-semibold text-slate-900">{item.label}</p>
          <p className="mt-1 text-sm text-slate-500">{item.description}</p>
        </motion.div>
      ))}
    </div>
  );
}