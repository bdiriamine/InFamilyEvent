'use client';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Star, Quote } from 'lucide-react';

const TESTIMONIALS = [
  { name: 'Fatma Ben Salah', city: 'Tunis', event: 'Mariage', rating: 5, text: 'Eventify m\'a permis d\'organiser mon mariage de rêve sans stress. La salle, le DJ, la décoration — tout était parfait et la facture PDF est arrivée immédiatement !' },
  { name: 'Ahmed Mzoughi', city: 'Sousse', event: 'Fiançailles', rating: 5, text: 'Service exceptionnel ! J\'ai trouvé un chanteur et une décoratrice en moins de 10 minutes. Le système de confirmation par rôle est vraiment pratique.' },
  { name: 'Leila Gharbi', city: 'Sfax', event: 'Mariage', rating: 5, text: 'Les robes traditionnelles de Mahdia disponibles sur la plateforme sont magnifiques. Livraison confirmée, paiement sécurisé, je recommande vivement !' },
  { name: 'Mohamed Trabelsi', city: 'Monastir', event: 'Anniversaire', rating: 4, text: 'Très bonne expérience globale. Le pack caméra était professionnel et le jus de fruits vraiment délicieux. Je reviendrai pour mon prochain événement.' },
  { name: 'Sonia Baccouche', city: 'Nabeul', event: 'Henné', rating: 5, text: 'La plateforme est intuitive et belle. On voit tout clairement, les prix, les disponibilités. Un vrai gain de temps pour l\'organisation de notre henné.' },
  { name: 'Karim Jebali', city: 'Gabès', event: 'Mariage', rating: 5, text: 'Eventify Tunisia est vraiment LA référence. Tout le monde dans ma famille est passé par eux pour leurs mariages. Toujours au top !' },
];

export default function Testimonials() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section ref={ref} className="py-20 bg-eventify-cream pattern-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} className="text-center mb-12">
          <span className="badge-gold mb-3">Témoignages</span>
          <h2 className="section-title mb-4">Ce que disent nos clients</h2>
          <p className="text-gray-600 max-w-xl mx-auto">Plus de 2 000 familles tunisiennes nous font confiance pour leurs plus beaux moments.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-amber-100 hover:shadow-md transition-shadow relative"
            >
              <Quote className="absolute top-4 right-4 w-8 h-8 text-amber-100" />
              <div className="flex items-center gap-1 mb-3">
                {Array(t.rating).fill(0).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-4 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {t.name[0]}
                </div>
                <div>
                  <p className="font-semibold text-amber-900 text-sm">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.city} · {t.event}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
