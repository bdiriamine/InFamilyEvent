'use client';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const SERVICES = [
  { emoji: '👗', title: 'Robes & Tenues', desc: 'Robes de mariée, tenues traditionnelles de Mahdia', href: '/services/robes', color: 'from-pink-100 to-rose-50' },
  { emoji: '🏛️', title: 'Salles des Fêtes', desc: 'Grandes salles avec calendrier de disponibilité', href: '/services/halls', color: 'from-amber-100 to-yellow-50' },
  { emoji: '🎧', title: 'DJs', desc: 'DJs professionnels pour animer vos soirées', href: '/services/djs', color: 'from-purple-100 to-indigo-50' },
  { emoji: '🎤', title: 'Chanteurs', desc: 'Artistes de musique tunisienne et moderne', href: '/services/singers', color: 'from-blue-100 to-sky-50' },
  { emoji: '🎨', title: 'Décoration', desc: 'Packs de décoration mariage, fiançailles, henné', href: '/services/decoration', color: 'from-green-100 to-emerald-50' },
  { emoji: '🎥', title: 'Packs Caméra', desc: 'Photographes et vidéastes professionnels', href: '/services/camera', color: 'from-orange-100 to-amber-50' },
  { emoji: '🧃', title: 'Jus & Boissons', desc: 'Cocktails frais, jus de fruits, buffet boissons', href: '/services/juice', color: 'from-lime-100 to-green-50' },
  { emoji: '🥨', title: 'Salées Tunisiennes', desc: 'Kaak warka, pâtisseries salées traditionnelles', href: '/services/salee', color: 'from-yellow-100 to-amber-50' },
  { emoji: '🧵', title: 'Vêtements Traditionnels', desc: 'Takchita, Keswa, tenues de Mahdia', href: '/services/traditional', color: 'from-red-100 to-rose-50' },
  { emoji: '🧑‍🍳', title: 'Serveurs', desc: 'Packs de 2 à 5 serveurs professionnels', href: '/services/servers', color: 'from-teal-100 to-cyan-50' },
];

export default function ServicesOverview() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section ref={ref} className="py-20 bg-eventify-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-12"
        >
          <span className="badge-gold mb-3">Nos Services</span>
          <h2 className="section-title mb-4">Tout pour votre événement parfait</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            De la tenue au DJ, en passant par la salle et la décoration — réservez tout en une seule plateforme.
          </p>
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {SERVICES.map((service, i) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.06 }}
            >
              <Link
                href={service.href}
                className={`block p-5 rounded-2xl bg-gradient-to-br ${service.color} border border-amber-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group text-center`}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-200">{service.emoji}</div>
                <h3 className="font-semibold text-amber-900 text-sm leading-snug mb-1">{service.title}</h3>
                <p className="text-gray-500 text-xs line-clamp-2">{service.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.6 }}
          className="text-center mt-10"
        >
          <Link href="/services" className="btn-gold inline-flex items-center gap-2">
            Voir tous les services <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
