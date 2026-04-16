'use client';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const STATS = [
  { value: '2 000+', label: 'Événements organisés', icon: '🎉' },
  { value: '500+', label: 'Prestataires partenaires', icon: '🤝' },
  { value: '98%', label: 'Clients satisfaits', icon: '⭐' },
  { value: '10+', label: 'Gouvernorats couverts', icon: '🗺️' },
];

export default function StatsSection() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 });

  return (
    <section ref={ref} className="bg-gradient-to-r from-amber-500 to-amber-600 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-4xl mb-2">{stat.icon}</div>
              <div className="font-display font-bold text-white text-3xl md:text-4xl mb-1">{stat.value}</div>
              <div className="text-amber-100 text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
