'use client';
import { useQuery } from 'react-query';
import { dashboardApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, PieChart as PieIcon, Calendar } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
  AreaChart, Area,
} from 'recharts';

const COLORS = ['#f59e0b', '#d97706', '#92400e', '#fbbf24', '#fcd34d', '#fb923c', '#a3e635'];
const MONTH_NAMES = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const MONTH_SHORT = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

const CAT_LABELS: Record<string, string> = {
  robe: '👗 Robes', traditional_clothing: '🧵 Traditionnel', decoration: '🎨 Décoration',
  camera: '🎥 Caméra', juice: '🧃 Jus', salee: '🥨 Salée',
  hall: '🏛️ Salle', server: '🧑‍🍳 Serveurs', dj: '🎧 DJ', singer: '🎤 Chanteur',
};

export default function AdminAnalyticsPage() {
  const { data: stats } = useQuery('dashboard-stats', () => dashboardApi.getStats().then(r => r.data));
  const { data: monthly } = useQuery('monthly-revenue', () => dashboardApi.getMonthlyRevenue().then(r => r.data));
  const { data: popularity } = useQuery('service-popularity', () => dashboardApi.getServicePopularity().then(r => r.data));

  const monthlyFormatted = (monthly || []).map((m: any) => ({
    name: MONTH_SHORT[m.month - 1],
    fullName: MONTH_NAMES[m.month - 1],
    Revenus: Math.round(m.revenue),
    Réservations: m.count,
  }));

  const pieData = (popularity || []).slice(0, 7).map((s: any) => ({
    name: CAT_LABELS[s.category] || s.name,
    value: s.count,
    revenue: s.revenue,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-amber-200 rounded-xl shadow-lg px-4 py-3">
          <p className="font-semibold text-amber-900 text-sm mb-1">{payload[0]?.payload?.fullName || label}</p>
          {payload.map((p: any, i: number) => (
            <p key={i} className="text-xs text-gray-600">
              <span style={{ color: p.color }}>●</span> {p.name}: <strong>{p.value.toLocaleString()}{p.name === 'Revenus' ? ' TND' : ''}</strong>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-amber-900">Analytique</h1>
        <p className="text-gray-500 text-sm">Statistiques détaillées de la plateforme</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Taux de confirmation', value: stats ? `${Math.round((stats.confirmedReservations / Math.max(stats.totalReservations, 1)) * 100)}%` : '—', color: 'bg-green-500', icon: TrendingUp },
          { label: 'Réservations confirmées', value: stats?.confirmedReservations ?? '—', color: 'bg-amber-500', icon: Calendar },
          { label: 'Total services', value: stats?.totalServices ?? '—', color: 'bg-blue-500', icon: BarChart3 },
          { label: 'Revenu moyen/mois', value: monthlyFormatted.length ? `${Math.round(monthlyFormatted.reduce((s: number, m: any) => s + m.Revenus, 0) / monthlyFormatted.length).toLocaleString()} TND` : '—', color: 'bg-purple-500', icon: PieIcon },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-amber-100 p-5">
            <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center mb-3`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <p className="font-display font-bold text-2xl text-amber-900">{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Revenue Area Chart */}
      <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
        <h2 className="font-semibold text-amber-900 mb-5 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-amber-500" /> Évolution des revenus
        </h2>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={monthlyFormatted} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#fef3c7" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#92400e' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#92400e' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="Revenus" stroke="#f59e0b" strokeWidth={2.5} fill="url(#goldGrad)" dot={{ fill: '#f59e0b', r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Reservations Line + Pie */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
          <h2 className="font-semibold text-amber-900 mb-5 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-500" /> Réservations par mois
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyFormatted} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#fef3c7" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#92400e' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#92400e' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Réservations" fill="#d97706" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
          <h2 className="font-semibold text-amber-900 mb-5 flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-amber-500" /> Répartition par catégorie
          </h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" paddingAngle={2} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {pieData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
                <Tooltip formatter={(v: any, name: string) => [`${v} réservations`, name]} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-gray-300">
              <PieIcon className="w-10 h-10 mb-2" />
              <p className="text-sm">Pas encore de données</p>
            </div>
          )}
        </div>
      </div>

      {/* Popularity table */}
      {(popularity || []).length > 0 && (
        <div className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-amber-100">
            <h2 className="font-semibold text-amber-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-amber-500" /> Classement des services
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-amber-50">
                <tr>
                  <th className="text-left px-5 py-3 text-amber-700 font-semibold text-xs uppercase tracking-wide">#</th>
                  <th className="text-left px-5 py-3 text-amber-700 font-semibold text-xs uppercase tracking-wide">Service</th>
                  <th className="text-left px-5 py-3 text-amber-700 font-semibold text-xs uppercase tracking-wide">Catégorie</th>
                  <th className="text-left px-5 py-3 text-amber-700 font-semibold text-xs uppercase tracking-wide">Réservations</th>
                  <th className="text-left px-5 py-3 text-amber-700 font-semibold text-xs uppercase tracking-wide">Revenu généré</th>
                  <th className="text-left px-5 py-3 text-amber-700 font-semibold text-xs uppercase tracking-wide">Part</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-50">
                {(popularity || []).map((s: any, i: number) => {
                  const total = (popularity || []).reduce((sum: number, x: any) => sum + x.count, 0);
                  const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
                  return (
                    <tr key={i} className="hover:bg-amber-50/30 transition-colors">
                      <td className="px-5 py-3 font-display font-bold text-amber-300 text-lg">#{i + 1}</td>
                      <td className="px-5 py-3 font-medium text-gray-800">{s.name}</td>
                      <td className="px-5 py-3"><span className="badge-gold">{CAT_LABELS[s.category] || s.category}</span></td>
                      <td className="px-5 py-3 font-semibold text-amber-700">{s.count}</td>
                      <td className="px-5 py-3 font-semibold text-green-700">{s.revenue?.toLocaleString()} TND</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-amber-100 rounded-full h-1.5">
                            <div className="bg-amber-500 rounded-full h-1.5" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-gray-500 w-8">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
