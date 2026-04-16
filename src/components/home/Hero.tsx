'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Star, CheckCircle, Sparkles } from 'lucide-react';

const FLOATING_BADGES = [
  { icon: '💍', label: 'Mariages', delay: 0 },
  { icon: '💫', label: 'Fiançailles', delay: 0.5 },
  { icon: '🌺', label: 'Henné', delay: 1 },
  { icon: '🎉', label: 'Fêtes', delay: 1.5 },
];

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background layers */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-900 via-amber-800 to-yellow-900" />
      <div className="absolute inset-0 pattern-bg opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-t from-amber-900/80 via-transparent to-transparent" />

      {/* Decorative circles */}
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-amber-500/10 blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-yellow-400/10 blur-3xl" />

      {/* Geometric ornaments */}
      <div className="absolute top-20 right-10 w-32 h-32 border-2 border-amber-400/20 rounded-full" />
      <div className="absolute top-24 right-14 w-24 h-24 border border-amber-300/20 rounded-full" />
      <div className="absolute bottom-32 left-10 w-20 h-20 border-2 border-amber-400/20 rotate-45" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div>
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/30 backdrop-blur-sm px-4 py-2 rounded-full mb-6"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="text-amber-200 text-sm font-medium">Plateforme #1 en Tunisie</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span className="text-amber-300 text-xs">Nouveau</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6"
            >
              Organisez votre{' '}
              <span className="relative">
                <span className="text-gold-gradient">événement</span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 8" preserveAspectRatio="none">
                  <path d="M0,7 Q100,0 200,7" stroke="#f59e0b" strokeWidth="2" fill="none" />
                </svg>
              </span>
              {' '}parfait en Tunisie
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-amber-100/80 text-lg leading-relaxed mb-8 max-w-lg"
            >
              Robes, salles, DJs, chanteurs, décoration, traiteur — tout ce qu'il vous faut pour un mariage ou une fête inoubliable, en un seul endroit.
            </motion.p>

            {/* CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 mb-10"
            >
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-white font-semibold px-8 py-4 rounded-2xl shadow-xl shadow-amber-900/30 hover:shadow-amber-900/40 transition-all duration-200 group"
              >
                Explorer les services
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center gap-2 border-2 border-amber-400/50 text-amber-200 hover:text-white hover:border-amber-400 font-semibold px-8 py-4 rounded-2xl transition-all duration-200 backdrop-blur-sm"
              >
                Créer un compte gratuit
              </Link>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-wrap gap-x-6 gap-y-3"
            >
              {[
                { label: '2 000+ événements organisés' },
                { label: 'Paiement sécurisé' },
                { label: 'Facture électronique PDF' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-amber-200 text-sm">
                  <CheckCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  {item.label}
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Visual card stack */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden lg:block relative"
          >
            {/* Main card */}
            <div className="relative z-10 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 shadow-2xl">
              <div className="bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl p-6 mb-4">
                <div className="text-6xl text-center mb-2">🎊</div>
                <h3 className="font-display text-center text-amber-900 font-bold text-lg">Mariage de Rêve</h3>
                <p className="text-center text-amber-700 text-sm mt-1">Tunis, Tunisie</p>
              </div>

              {/* Services list */}
              <div className="space-y-3">
                {[
                  { icon: '🏛️', label: 'Salle Royale Carthage', status: 'Confirmé', color: 'green' },
                  { icon: '👗', label: 'Robe Princesse Brodée', status: 'Confirmé', color: 'green' },
                  { icon: '🎧', label: 'DJ Karim — Set 6h', status: 'En attente', color: 'amber' },
                  { icon: '🎨', label: 'Décoration Florale Premium', status: 'Confirmé', color: 'green' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3 bg-white/80 rounded-xl p-3">
                    <span className="text-xl">{item.icon}</span>
                    <span className="flex-1 text-sm font-medium text-gray-800">{item.label}</span>
                    <span className={`badge text-xs ${item.color === 'green' ? 'badge-green' : 'badge-gold'}`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Total estimé</p>
                  <p className="font-display font-bold text-amber-900 text-xl">4 850 TND</p>
                </div>
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
            </div>

            {/* Floating badges */}
            {FLOATING_BADGES.map((badge, i) => (
              <motion.div
                key={badge.label}
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, delay: badge.delay, repeat: Infinity }}
                className="absolute bg-white rounded-2xl shadow-lg px-4 py-2 flex items-center gap-2"
                style={{
                  top: `${10 + i * 22}%`,
                  right: i % 2 === 0 ? '-60px' : 'auto',
                  left: i % 2 !== 0 ? '-60px' : 'auto',
                }}
              >
                <span className="text-xl">{badge.icon}</span>
                <span className="text-sm font-semibold text-amber-900">{badge.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-amber-300/60"
      >
        <span className="text-xs tracking-widest uppercase">Découvrir</span>
        <div className="w-5 h-8 border-2 border-amber-400/40 rounded-full flex items-start justify-center pt-1">
          <div className="w-1 h-2 bg-amber-400 rounded-full" />
        </div>
      </motion.div>
    </section>
  );
}
