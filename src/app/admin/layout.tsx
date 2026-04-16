'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, ShoppingBag, Calendar, BarChart3,
  Settings, Sparkles, Menu, X, LogOut, ChevronRight, Home,
  FileText, Bell, Search, Percent,
} from 'lucide-react';
import { clsx } from 'clsx';

const NAV = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Services', href: '/admin/services', icon: ShoppingBag },
  { label: 'Utilisateurs', href: '/admin/users', icon: Users },
  { label: 'Réservations', href: '/admin/reservations', icon: Calendar },
  { label: 'Factures', href: '/admin/invoices', icon: FileText },
  { label: 'Analytique', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Commissions', href: '/admin/commission', icon: Percent },
  { label: 'Paramètres', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (user?.role !== 'admin') { router.push('/'); }
  }, [isAuthenticated, user]);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-amber-800/30">
        <div className="w-9 h-9 bg-amber-400 rounded-xl flex items-center justify-center shadow flex-shrink-0">
          <Sparkles className="w-5 h-5 text-amber-900" />
        </div>
        {sidebarOpen && (
          <div>
            <span className="font-display font-bold text-white text-base leading-none block">Eventify</span>
            <span className="text-amber-300 text-[10px]">Administration</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group',
                active
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                  : 'text-amber-100/70 hover:bg-white/5 hover:text-amber-200'
              )}
            >
              <item.icon className={clsx('w-5 h-5 flex-shrink-0', active ? 'text-amber-300' : 'text-amber-400/60 group-hover:text-amber-300')} />
              {sidebarOpen && (
                <span className="text-sm font-medium flex-1">{item.label}</span>
              )}
              {sidebarOpen && active && (
                <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User + logout */}
      <div className="px-3 py-4 border-t border-amber-800/30">
        <Link href="/" className={clsx('flex items-center gap-3 px-3 py-2.5 rounded-xl text-amber-100/60 hover:text-amber-200 hover:bg-white/5 transition-colors mb-1', !sidebarOpen && 'justify-center')}>
          <Home className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span className="text-sm">Site public</span>}
        </Link>
        <div className={clsx('flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5', !sidebarOpen && 'justify-center')}>
          <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-amber-400 text-xs">Administrateur</p>
            </div>
          )}
        </div>
        <button
          onClick={logout}
          className={clsx('flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/70 hover:text-red-400 hover:bg-red-400/10 transition-colors w-full mt-1', !sidebarOpen && 'justify-center')}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span className="text-sm">Déconnexion</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-amber-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className={clsx(
        'hidden lg:flex flex-col bg-gradient-to-b from-amber-900 to-amber-950 transition-all duration-300 flex-shrink-0',
        sidebarOpen ? 'w-60' : 'w-16'
      )}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30 }}
              className="fixed left-0 top-0 bottom-0 w-64 bg-gradient-to-b from-amber-900 to-amber-950 z-50 flex flex-col lg:hidden">
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-amber-100 px-4 lg:px-6 py-3.5 flex items-center gap-4 flex-shrink-0 shadow-sm">
          <button onClick={() => { setSidebarOpen(v => !v); setMobileOpen(v => !v); }}
            className="p-2 rounded-xl hover:bg-amber-50 text-gray-600 transition-colors">
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb */}
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500 flex-1">
            <span className="text-amber-600 font-medium">Admin</span>
            {pathname !== '/admin' && (
              <>
                <span>/</span>
                <span className="text-gray-700 font-medium capitalize">
                  {pathname.split('/').filter(Boolean).slice(1).join(' / ')}
                </span>
              </>
            )}
          </div>

          {/* Search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Rechercher..." className="pl-9 pr-4 py-2 text-sm border border-amber-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 bg-amber-50/50 w-52" />
          </div>

          {/* Notifications */}
          <button className="relative p-2 rounded-xl hover:bg-amber-50 text-gray-600 transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full" />
          </button>

          <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm">
            {user?.name?.[0]?.toUpperCase()}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
