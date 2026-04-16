'use client';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function CTASection() {
  const { ref, inView } = useInView({ triggerOnce: true });
  return (
    <section ref={ref} className="py-20 bg-gradient-to-br from-amber-900 via-amber-800 to-yellow-900 relative overflow-hidden">
      <div className="absolute inset-0 pattern-bg opacity-20" />
      <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-yellow-400/10 blur-3xl" />
      <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/30 px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="text-amber-200 text-sm">Commencez gratuitement</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            Votre événement parfait commence ici
          </h2>
          <p className="text-amber-200 text-lg mb-8 max-w-xl mx-auto">
            Rejoignez des milliers de familles tunisiennes qui organisent leurs plus beaux moments avec Eventify Tunisia.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register" className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-white font-semibold px-8 py-4 rounded-2xl shadow-xl transition-all duration-200 group">
              Créer mon compte gratuit <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/services" className="inline-flex items-center justify-center gap-2 border-2 border-amber-400/50 text-amber-200 hover:border-amber-400 hover:text-white font-semibold px-8 py-4 rounded-2xl transition-all duration-200">
              Explorer les services
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
