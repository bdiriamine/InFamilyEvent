'use client';
import { useQuery } from 'react-query';
import { reservationsApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { Package, Calendar, TrendingUp } from 'lucide-react';
import { format, isFuture } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function JuiceOrdersPage() {
  const { data, isLoading } = useQuery(
    'juice-orders',
    () => reservationsApi.getAll({ limit: 100 }).then(r => r.data)
  );

  const reservations = (data?.reservations || []) as any[];
  const juiceOrders = reservations
    .filter((r: any) =>
      ['confirmed', 'completed'].includes(r.status) &&
      r.items?.some((i: any) => i.service?.category === 'juice')
    )
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Compute popular juices
  const juiceCounts: Record<string, number> = {};
  juiceOrders.forEach((r: any) => {
    r.items?.filter((i: any) => i.service?.category === 'juice').forEach((i: any) => {
      const name = i.service?.name || 'Jus';
      juiceCounts[name] = (juiceCounts[name] || 0) + (i.quantity || 1);
    });
  });
  const topJuices = Object.entries(juiceCounts).sort(([,a],[,b]) => b - a).slice(0, 5);

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Package className="w-6 h-6 text-amber-500" />
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Commandes de Jus</h1>
          <p className="text-gray-500 text-sm">Historique et statistiques des commandes confirmées</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Stats */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          {[
            { label: 'Commandes totales', value: juiceOrders.length, color: 'bg-amber-500' },
            { label: 'À venir', value: juiceOrders.filter((r: any) => r.eventDate && isFuture(new Date(r.eventDate))).length, color: 'bg-green-500' },
          ].map(s => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-amber-100 p-5 flex items-center gap-3">
              <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-display font-bold text-2xl text-amber-900">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Top juices */}
        {topJuices.length > 0 && (
          <div className="bg-white rounded-2xl border border-amber-100 p-5">
            <h3 className="font-semibold text-amber-900 text-sm mb-3">🏆 Jus les plus commandés</h3>
            <div className="space-y-2">
              {topJuices.map(([name, count]) => (
                <div key={name} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 truncate flex-1">{name}</span>
                  <span className="badge-gold ml-2">{count}×</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <h2 className="font-display font-semibold text-amber-900 mb-4">Historique des commandes</h2>

      {isLoading ? (
        <div className="space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="h-24 shimmer rounded-2xl" />)}</div>
      ) : juiceOrders.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border border-amber-100">
          <div className="text-5xl mb-3">🧃</div>
          <p className="font-semibold text-amber-900">Aucune commande confirmée</p>
          <p className="text-gray-500 text-sm mt-1">Les commandes validées apparaîtront ici.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {juiceOrders.map((r: any) => {
            const juiceItems = r.items?.filter((i: any) => i.service?.category === 'juice') || [];
            return (
              <motion.div key={r._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-white rounded-2xl border border-amber-100 p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0 text-xl">🧃</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-amber-900 text-sm">{r.eventType}</h3>
                    <span className={r.status === 'completed' ? 'badge-blue' : 'badge-green'}>
                      {r.status === 'completed' ? 'Terminé' : 'Confirmé'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    {r.eventDate ? format(new Date(r.eventDate), 'dd MMM yyyy', { locale: fr }) : '—'}
                    <span className="mx-1">·</span> Client: {r.client?.name}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {juiceItems.map((item: any, i: number) => (
                      <span key={i} className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                        {item.service?.name} ×{item.quantity}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
