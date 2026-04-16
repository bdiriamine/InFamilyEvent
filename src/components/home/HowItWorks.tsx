'use client';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { UserPlus, Search, ShoppingCart, FileText } from 'lucide-react';

const STEPS = [
  { icon: UserPlus,    num: '01', title: 'Créez votre compte', desc: 'Inscription gratuite en 30 secondes. Aucune carte requise.', color: 'bg-amber-500' },
  { icon: Search,      num: '02', title: 'Explorez les services', desc: 'Parcourez salles, DJs, robes, décoration et bien plus.', color: 'bg-amber-600' },
  { icon: ShoppingCart,num: '03', title: 'Réservez & payez', desc: 'Ajoutez au panier, choisissez la date et payez en toute sécurité.', color: 'bg-amber-700' },
  { icon: FileText,    num: '04', title: 'Recevez votre facture', desc: 'Facture électronique PDF envoyée instantanément par email.', color: 'bg-amber-800' },
];

export default function HowItWorks() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 });

  return (
    <section ref={ref} className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} className="text-center mb-14">
          <span className="badge-gold mb-3">Comment ça marche</span>
          <h2 className="section-title mb-4">Réservez en 4 étapes simples</h2>
          <p className="text-gray-600 max-w-xl mx-auto">Organisez votre événement en quelques minutes depuis votre téléphone ou ordinateur.</p>
        </motion.div>

        <div className="grid md:grid-cols-4 gap-8 relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-10 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600" />

          {STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 28 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="relative text-center"
            >
              {/* Circle */}
              <div className={`w-20 h-20 ${step.color} rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg relative z-10`}>
                <step.icon className="w-9 h-9 text-white" />
                <span className="absolute -top-2 -right-2 w-7 h-7 bg-white border-2 border-amber-300 rounded-full text-amber-700 text-xs font-bold flex items-center justify-center">
                  {step.num}
                </span>
              </div>
              <h3 className="font-display font-semibold text-amber-900 text-lg mb-2">{step.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
