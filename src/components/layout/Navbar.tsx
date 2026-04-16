'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, X, ShoppingCart, User, LogOut, ChevronDown,
  Sparkles, Home, Grid, Star, Phone,
} from 'lucide-react';
import { useAuthStore, useCartStore, useUIStore } from '@/store';
import { clsx } from 'clsx';

const NAV_LINKS = [
  { label: 'Accueil', href: '/', icon: Home },
  {
    label: 'Services', href: '/services', icon: Grid,
    children: [
      { label: '👗 Robes', href: '/services/robes' },
      { label: '🧵 Vêtements Traditionnels', href: '/services/traditional' },
      { label: '🎨 Décoration', href: '/services/decoration' },
      { label: '🎥 Packs Caméra', href: '/services/camera' },
      { label: '🧃 Jus', href: '/services/juice' },
      { label: '🥨 Salée', href: '/services/salee' },
      { label: '🏛️ Salles', href: '/services/halls' },
      { label: '🧑‍🍳 Serveurs', href: '/services/servers' },
      { label: '🎧 DJs', href: '/services/djs' },
      { label: '🎤 Chanteurs', href: '/services/singers' },
    ],
  },
  { label: 'Contact', href: '/contact', icon: Phone },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const cartCount = useCartStore((s) => s.count());
  const { mobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useUIStore();
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => { closeMobileMenu(); }, [pathname]);

  const isHome = pathname === '/';

  return (
    <>
      <header
        className={clsx(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled || !isHome
            ? 'bg-white/95 backdrop-blur-md shadow-md shadow-amber-100/50'
            : 'bg-transparent',
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-200 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-display font-bold text-xl text-amber-900 leading-none block">
                  Eventify
                </span>
                <span className="text-[10px] font-arabic text-amber-500 leading-none">تونس</span>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <div key={link.href} className="relative group">
                  {link.children ? (
                    <button
                      className={clsx(
                        'flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                        scrolled || !isHome ? 'text-gray-700 hover:text-amber-600 hover:bg-amber-50' : 'text-white/90 hover:text-white hover:bg-white/10',
                      )}
                      onMouseEnter={() => setActiveDropdown(link.label)}
                      onMouseLeave={() => setActiveDropdown(null)}
                    >
                      {link.label}
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  ) : (
                    <Link
                      href={link.href}
                      className={clsx(
                        'flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                        pathname === link.href
                          ? 'text-amber-600 bg-amber-50'
                          : scrolled || !isHome
                          ? 'text-gray-700 hover:text-amber-600 hover:bg-amber-50'
                          : 'text-white/90 hover:text-white hover:bg-white/10',
                      )}
                    >
                      {link.label}
                    </Link>
                  )}

                  {/* Dropdown */}
                  {link.children && (
                    <div
                      className="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200"
                      onMouseEnter={() => setActiveDropdown(link.label)}
                      onMouseLeave={() => setActiveDropdown(null)}
                    >
                      <div className="bg-white rounded-2xl shadow-xl border border-amber-100 p-2 min-w-[220px] grid grid-cols-1 gap-0.5">
                        {link.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="flex items-center px-3 py-2 rounded-xl text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-700 transition-colors"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              {/* Cart */}
              <Link href="/cart" className="relative p-2 rounded-xl hover:bg-amber-50 transition-colors group">
                <ShoppingCart className={clsx('w-5 h-5', scrolled || !isHome ? 'text-gray-700' : 'text-white', 'group-hover:text-amber-600')} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-pulse-gold">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* User menu */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen((v) => !v)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-amber-50 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white text-sm font-bold shadow">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <span className={clsx('text-sm font-medium hidden sm:block', scrolled || !isHome ? 'text-gray-700' : 'text-white')}>
                      {user?.name?.split(' ')[0]}
                    </span>
                    <ChevronDown className={clsx('w-3 h-3', scrolled || !isHome ? 'text-gray-500' : 'text-white/80')} />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-amber-100 py-2 z-50"
                      >
                        <div className="px-4 py-2 border-b border-amber-100">
                          <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                          <p className="text-xs text-gray-500">{user?.email}</p>
                          <span className="badge-gold mt-1">{user?.role}</span>
                        </div>
                        <Link href="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-amber-50 transition-colors" onClick={() => setUserMenuOpen(false)}>
                          <User className="w-4 h-4 text-amber-500" /> Mon profil
                        </Link>
                        <Link href="/reservations" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-amber-50 transition-colors" onClick={() => setUserMenuOpen(false)}>
                          <Star className="w-4 h-4 text-amber-500" /> Mes réservations
                        </Link>
                        {(user?.role === 'admin') && (
                          <Link href="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-amber-700 font-semibold hover:bg-amber-50 transition-colors" onClick={() => setUserMenuOpen(false)}>
                            <Sparkles className="w-4 h-4 text-amber-500" /> Administration
                          </Link>
                        )}
                        {['dj', 'singer', 'hall_manager', 'juice_manager', 'server_manager'].includes(user?.role || '') && (
                          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-2.5 text-sm text-amber-700 font-semibold hover:bg-amber-50 transition-colors" onClick={() => setUserMenuOpen(false)}>
                            <Grid className="w-4 h-4 text-amber-500" /> Mon tableau de bord
                          </Link>
                        )}
                        <hr className="my-1 border-amber-100" />
                        <button
                          onClick={() => { logout(); setUserMenuOpen(false); }}
                          className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Déconnexion
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link href="/auth/login" className={clsx('px-4 py-2 text-sm font-medium rounded-xl transition-colors', scrolled || !isHome ? 'text-gray-700 hover:text-amber-600' : 'text-white hover:text-amber-200')}>
                    Connexion
                  </Link>
                  <Link href="/auth/register" className="btn-gold text-sm px-4 py-2">
                    Inscription
                  </Link>
                </div>
              )}

              {/* Mobile menu button */}
              <button
                onClick={toggleMobileMenu}
                className={clsx('lg:hidden p-2 rounded-xl transition-colors', scrolled || !isHome ? 'hover:bg-amber-50 text-gray-700' : 'hover:bg-white/10 text-white')}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mobile-overlay"
              onClick={closeMobileMenu}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-white z-50 shadow-2xl overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-8">
                  <Link href="/" className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-display font-bold text-lg text-amber-900">Eventify Tunisia</span>
                  </Link>
                  <button onClick={closeMobileMenu} className="p-2 rounded-xl hover:bg-amber-50">
                    <X className="w-5 h-5 text-gray-700" />
                  </button>
                </div>

                {isAuthenticated && (
                  <div className="glass-card rounded-2xl p-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold">
                        {user?.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{user?.name}</p>
                        <span className="badge-gold">{user?.role}</span>
                      </div>
                    </div>
                  </div>
                )}

                <nav className="space-y-1">
                  {NAV_LINKS.map((link) => (
                    <div key={link.href}>
                      <Link
                        href={link.href}
                        className={clsx('flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors', pathname === link.href ? 'bg-amber-500 text-white' : 'text-gray-700 hover:bg-amber-50')}
                      >
                        <link.icon className="w-4 h-4" />
                        {link.label}
                      </Link>
                      {link.children && (
                        <div className="ml-4 mt-1 space-y-0.5">
                          {link.children.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              className="block px-3 py-2 rounded-lg text-sm text-gray-600 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </nav>

                <div className="mt-8 space-y-2">
                  {isAuthenticated ? (
                    <button
                      onClick={() => { logout(); closeMobileMenu(); }}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> Déconnexion
                    </button>
                  ) : (
                    <>
                      <Link href="/auth/login" onClick={closeMobileMenu} className="block w-full text-center px-4 py-3 rounded-xl border-2 border-amber-500 text-amber-600 text-sm font-semibold hover:bg-amber-50 transition-colors">
                        Connexion
                      </Link>
                      <Link href="/auth/register" onClick={closeMobileMenu} className="block w-full text-center btn-gold">
                        Inscription gratuite
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
