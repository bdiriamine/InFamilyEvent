'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store';
import { Sparkles, Home, Calendar, CheckCircle, Clock, Star, Settings, LogOut, User } from 'lucide-react';
import { clsx } from 'clsx';

const ROLE_LABELS: Record<string, string> = {
  dj: 'DJ', singer: 'Chanteur / Chanteuse',
  hall_manager: 'Gérant de Salle', juice_manager: 'Gérant Jus & Boissons',
  server_manager: 'Gérant Serveurs', manager: 'Manager',
};

const ROLE_NAVS: Record<string, { label: string; href: string; icon: any }[]> = {
  dj: [
    { label: 'Tableau de bord', href: '/dashboard/dj', icon: CheckCircle },
    { label: 'Mes disponibilités', href: '/dashboard/dj/availability', icon: Calendar },
    { label: 'Mon profil artiste', href: '/dashboard/dj/profile', icon: Star },
  ],
  singer: [
    { label: 'Tableau de bord', href: '/dashboard/singer', icon: CheckCircle },
    { label: 'Mes disponibilités', href: '/dashboard/singer/availability', icon: Calendar },
    { label: 'Mon profil artiste', href: '/dashboard/singer/profile', icon: Star },
  ],
  hall_manager: [
    { label: 'Tableau de bord', href: '/dashboard/hall-manager', icon: CheckCircle },
    { label: 'Disponibilités salle', href: '/dashboard/hall-manager/availability', icon: Calendar },
    { label: 'Ma salle', href: '/dashboard/hall-manager/profile', icon: Star },
  ],
  juice_manager: [
    { label: 'Tableau de bord', href: '/dashboard/juice-manager', icon: CheckCircle },
    { label: 'Commandes en cours', href: '/dashboard/juice-manager/orders', icon: Clock },
  ],
  server_manager: [
    { label: 'Tableau de bord', href: '/dashboard/server-manager', icon: CheckCircle },
    { label: 'Planning serveurs', href: '/dashboard/server-manager/planning', icon: Calendar },
  ],
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  const ALLOWED = ['dj', 'singer', 'hall_manager', 'juice_manager', 'server_manager', 'manager'];

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (user && !ALLOWED.includes(user.role)) {
      if (user.role === 'admin') router.push('/admin');
      else router.push('/');
    }
  }, [isAuthenticated, user]);

  const nav = ROLE_NAVS[user?.role || ''] || [];

  return (
    <div className="flex h-screen bg-amber-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-gradient-to-b from-amber-900 to-amber-950 flex-shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-6 border-b border-amber-800/30">
          <div className="w-9 h-9 bg-amber-400 rounded-xl flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-5 h-5 text-amber-900" />
          </div>
          <div>
            <span className="font-display font-bold text-white text-sm leading-none block">Eventify</span>
            <span className="text-amber-400 text-[10px] leading-none">{ROLE_LABELS[user?.role || ''] || 'Dashboard'}</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map(item => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}
                className={clsx('flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm',
                  active ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'text-amber-100/70 hover:bg-white/5 hover:text-amber-200')}>
                <item.icon className={clsx('w-4 h-4 flex-shrink-0', active ? 'text-amber-300' : 'text-amber-400/60')} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-amber-800/30">
          <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-amber-100/60 hover:text-amber-200 hover:bg-white/5 transition-colors text-sm mb-1">
            <Home className="w-4 h-4" /> Site public
          </Link>
          <Link href="/profile" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-amber-100/60 hover:text-amber-200 hover:bg-white/5 transition-colors text-sm mb-2">
            <User className="w-4 h-4" /> Mon compte
          </Link>
          <div className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-xl mb-1">
            <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-xs font-medium truncate">{user?.name}</p>
            </div>
          </div>
          <button onClick={logout} className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-red-400/70 hover:text-red-400 hover:bg-red-400/10 transition-colors text-sm">
            <LogOut className="w-4 h-4" /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-amber-900 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-amber-400 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-amber-900" />
          </div>
          <span className="font-display font-bold text-white text-sm">Dashboard</span>
        </div>
        <div className="flex gap-3">
          {nav.map(item => (
            <Link key={item.href} href={item.href}
              className={clsx('p-1.5 rounded-lg', pathname === item.href ? 'bg-amber-400/30 text-amber-300' : 'text-amber-200/60')}>
              <item.icon className="w-4 h-4" />
            </Link>
          ))}
        </div>
      </div>

      <main className="flex-1 overflow-y-auto p-4 md:p-6 pt-16 md:pt-6">
        {children}
      </main>
    </div>
  );
}
