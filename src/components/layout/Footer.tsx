'use client';
import Link from 'next/link';
import { Sparkles, MapPin, Phone, Mail, Facebook, Instagram, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-amber-900 text-white">
      {/* Top wave */}
      <div className="relative h-12 bg-eventify-cream overflow-hidden">
        <svg viewBox="0 0 1440 48" className="absolute bottom-0 w-full" preserveAspectRatio="none">
          <path d="M0,48L1440,0L1440,48L0,48Z" fill="#78350f" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="font-display font-bold text-xl">Eventify</span>
                <span className="block text-xs font-arabic text-amber-300">تونس</span>
              </div>
            </div>
            <p className="text-amber-200 text-sm leading-relaxed mb-4">
              Plateforme #1 en Tunisie pour l'organisation de vos fêtes et événements. Mariages, fiançailles, hennés et plus.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Facebook, href: '#', label: 'Facebook' },
                { icon: Instagram, href: '#', label: 'Instagram' },
                { icon: Youtube, href: '#', label: 'YouTube' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-amber-800 flex items-center justify-center hover:bg-amber-500 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-display font-semibold text-lg mb-4 text-amber-300">Services</h3>
            <ul className="space-y-2">
              {[
                { label: 'Robes & Tenues', href: '/services/robes' },
                { label: 'Vêtements Traditionnels', href: '/services/traditional' },
                { label: 'Décoration', href: '/services/decoration' },
                { label: 'Packs Caméra', href: '/services/camera' },
                { label: 'Jus & Boissons', href: '/services/juice' },
                { label: 'Salées Tunisiennes', href: '/services/salee' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-amber-200 text-sm hover:text-amber-400 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* More Services */}
          <div>
            <h3 className="font-display font-semibold text-lg mb-4 text-amber-300">Prestataires</h3>
            <ul className="space-y-2">
              {[
                { label: 'Salles des Fêtes', href: '/services/halls' },
                { label: 'Serveurs', href: '/services/servers' },
                { label: 'DJs', href: '/services/djs' },
                { label: 'Chanteurs', href: '/services/singers' },
                { label: 'Réserver maintenant', href: '/services' },
                { label: 'Mon panier', href: '/cart' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-amber-200 text-sm hover:text-amber-400 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display font-semibold text-lg mb-4 text-amber-300">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-amber-200 text-sm">
                <MapPin className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                Avenue Habib Bourguiba, Tunis 1001, Tunisie
              </li>
              <li>
                <a href="tel:+21612345678" className="flex items-center gap-3 text-amber-200 text-sm hover:text-amber-400 transition-colors">
                  <Phone className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  +216 12 345 678
                </a>
              </li>
              <li>
                <a href="mailto:contact@eventify.tn" className="flex items-center gap-3 text-amber-200 text-sm hover:text-amber-400 transition-colors">
                  <Mail className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  contact@eventify.tn
                </a>
              </li>
            </ul>

            {/* Newsletter */}
            <div className="mt-6">
              <p className="text-amber-300 text-xs font-semibold uppercase tracking-wide mb-2">Newsletter</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="votre@email.com"
                  className="flex-1 px-3 py-2 rounded-lg bg-amber-800 text-white text-sm placeholder-amber-400 border border-amber-700 focus:outline-none focus:border-amber-500"
                />
                <button className="px-3 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-400 transition-colors text-sm font-medium">
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-amber-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-amber-400 text-sm">
          <p>© 2024 Eventify Tunisia. Tous droits réservés.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-amber-300 transition-colors">Confidentialité</Link>
            <Link href="/terms" className="hover:text-amber-300 transition-colors">CGU</Link>
            <Link href="/contact" className="hover:text-amber-300 transition-colors">Aide</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
