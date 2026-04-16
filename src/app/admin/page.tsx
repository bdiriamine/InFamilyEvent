'use client';
import { useQuery } from 'react-query';
import { dashboardApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { ShoppingBag, Users, Clock, TrendingUp, BarChart3, Star, Calendar, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const COLORS = ['#f59e0b', '#d97706', '#92400e', '#fbbf24', '#fcd34d'];
const MONTH_NAMES = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  pending:   { label: 'En attente',  cls: 'badge-gold' },
  confirmed: { label: 'Confirmé',    cls: 'badge-green' },
  rejected:  { label: 'Refusé',      cls: 'badge-red' },
  cancelled: { label: 'Annulé',      cls: 'badge-gray' },
  completed: { label: 'Terminé',     cls: 'badge-blue' },
};

function StatCard({ icon: Icon, label, value, sub, color, trend }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${trend >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="font-display font-bold text-3xl text-amber-900 mb-0.5">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="text-xs text-amber-500 font-medium mt-1">{sub}</p>}
    </motion.div>
  );
}

const QUICK_ACTIONS = [
  { label: 'Gérer les services', href: '/admin/services', icon: ShoppingBag, color: 'bg-amber-500', desc: 'Ajouter/modifier/supprimer' },
  { label: 'Gérer les utilisateurs', href: '/admin/users', icon: Users, color: 'bg-blue-500', desc: 'Créer DJ, chanteur, gérant...' },
  { label: 'Toutes les réservations', href: '/admin/reservations', icon: Calendar, color: 'bg-green-500', desc: 'Valider et suivre' },
];

export default function AdminDashboardPage() {
  const { data: stats } = useQuery('dashboard-stats', () => dashboardApi.getStats().then(r => r.data));
  const { data: monthly } = useQuery('monthly-revenue', () => dashboardApi.getMonthlyRevenue().then(r => r.data));
  const { data: popularity } = useQuery('service-popularity', () => dashboardApi.getServicePopularity().then(r => r.data));
  const { data: recentRes } = useQuery('recent-reservations', () => dashboardApi.getRecentReservations().then(r => r.data));

  const monthlyFormatted = (monthly || []).map((m: any) => ({
    name: MONTH_NAMES[m.month - 1],
    Revenus: Math.round(m.revenue),
    Réservations: m.count,
  }));
  const pieData = (popularity || []).slice(0, 5).map((s: any) => ({ name: s.name, value: s.count }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-amber-900">Tableau de bord</h1>
        <p className="text-gray-500 text-sm">Vue d'ensemble de la plateforme Eventify Tunisia</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ShoppingBag} label="Total réservations" value={stats?.totalReservations ?? '—'} color="bg-amber-500" trend={12} />
        <StatCard icon={Clock} label="En attente" value={stats?.pendingReservations ?? '—'} color="bg-orange-400" sub="À traiter" />
        <StatCard icon={Users} label="Clients inscrits" value={stats?.totalClients ?? '—'} color="bg-blue-500" trend={8} />
        <StatCard icon={TrendingUp} label="Revenu total" value={`${((stats?.totalRevenue ?? 0) / 1000).toFixed(1)}k TND`} color="bg-green-500" trend={22} />
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="font-semibold text-amber-900 mb-3">Actions rapides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map(action => (
            <Link key={action.href} href={action.href}
              className="bg-white rounded-2xl border border-amber-100 p-5 flex items-center gap-4 hover:shadow-md transition-shadow group">
              <div className={`w-12 h-12 ${action.color} rounded-xl flex items-center justify-center shadow flex-shrink-0 group-hover:scale-110 transition-transform`}>
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 text-sm">{action.label}</p>
                <p className="text-xs text-gray-500">{action.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
            </Link>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-amber-900 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-amber-500" /> Revenus mensuels</h2>
            <span className="text-xs text-gray-400">6 derniers mois</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyFormatted} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#fef3c7" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#92400e' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#92400e' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #fde68a' }}
                formatter={(v: any) => [`${v.toLocaleString()} TND`, 'Revenus']} />
              <Bar dataKey="Revenus" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={50} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
          <h2 className="font-semibold text-amber-900 mb-4 flex items-center gap-2"><Star className="w-4 h-4 text-amber-500" /> Services populaires</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={3}>
                  {pieData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                <Tooltip formatter={(v: any) => [`${v} réservations`]} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex flex-col items-center justify-center text-gray-300">
              <BarChart3 className="w-10 h-10 mb-2" /><p className="text-sm">Pas encore de données</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent reservations table */}
      <div className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-100">
          <h2 className="font-semibold text-amber-900 flex items-center gap-2"><Clock className="w-4 h-4 text-amber-500" /> Réservations récentes</h2>
          <Link href="/admin/reservations" className="text-sm text-amber-600 hover:text-amber-700 flex items-center gap-1 font-medium">
            Tout voir <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-amber-50/50">
              <tr>
                {['ID', 'Client', 'Événement', 'Date', 'Montant', 'Statut'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-amber-700 font-semibold text-xs uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-50">
              {(recentRes || []).map((r: any) => {
                const s = STATUS_MAP[r.status] || STATUS_MAP.pending;
                return (
                  <tr key={r._id} className="hover:bg-amber-50/30 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs text-amber-500">#{r._id.slice(-6).toUpperCase()}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-amber-200 flex items-center justify-center text-amber-700 font-bold text-xs flex-shrink-0">
                          {r.client?.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-800 text-xs">{r.client?.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{r.eventType}</td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs">
                      {r.eventDate ? format(new Date(r.eventDate), 'dd MMM yyyy', { locale: fr }) : '—'}
                    </td>
                    <td className="px-5 py-3.5"><span className="font-semibold text-amber-700">{(r.totalAmount * 1.19).toFixed(0)} TND</span></td>
                    <td className="px-5 py-3.5"><span className={s.cls}>{s.label}</span></td>
                  </tr>
                );
              })}
              {(!recentRes || recentRes.length === 0) && (
                <tr><td colSpan={6} className="py-12 text-center text-gray-400 text-sm">Aucune réservation récente</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
