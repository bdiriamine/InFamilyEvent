'use client';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { reservationsApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock, Package, TrendingUp, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { clsx } from 'clsx';

export default function JuiceManagerDashboardPage() {
  const { user } = useAuthStore();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery(
    'juice-reservations',
    () => reservationsApi.getAll({ limit: 100 }).then(r => r.data),
    { refetchInterval: 30_000 }
  );

  const approveMutation = useMutation(
    ({ id, approved }: { id: string; approved: boolean }) => reservationsApi.approve(id, approved),
    {
      onSuccess: (_, vars) => {
        toast.success(vars.approved ? '✅ Commande validée !' : '❌ Commande refusée');
        qc.invalidateQueries('juice-reservations');
      },
    }
  );

  const reservations = (data?.reservations || []) as any[];
  // Filter only juice-related reservations
  const juiceReservations = reservations.filter((r: any) =>
    r.items?.some((item: any) => item.service?.category === 'juice')
  );
  const pending = juiceReservations.filter((r: any) => r.status === 'pending');
  const confirmed = juiceReservations.filter((r: any) => r.status === 'confirmed');

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <span className="text-4xl">🧃</span>
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Dashboard Jus & Boissons</h1>
          <p className="text-gray-500 text-sm">Gérant · {user?.name}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { icon: Clock, label: 'En attente', value: pending.length, color: 'bg-amber-500' },
          { icon: CheckCircle, label: 'Validées', value: confirmed.length, color: 'bg-green-500' },
          { icon: Package, label: 'Total commandes', value: juiceReservations.length, color: 'bg-blue-500' },
          { icon: TrendingUp, label: 'Revenu estimé', value: `${(confirmed.reduce((s: number, r: any) => s + r.totalAmount, 0) / 1000).toFixed(1)}k TND`, color: 'bg-purple-500' },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-amber-100 p-5 flex items-center gap-4">
            <div className={`w-11 h-11 ${s.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-display font-bold text-2xl text-amber-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Pending orders */}
      <h2 className="font-display font-semibold text-amber-900 mb-4">Commandes en attente</h2>

      {isLoading ? (
        <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="h-36 shimmer rounded-2xl" />)}</div>
      ) : pending.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border border-amber-100">
          <div className="text-5xl mb-3">✅</div>
          <p className="font-semibold text-amber-900">Aucune commande en attente</p>
          <p className="text-gray-500 text-sm mt-1">Toutes vos commandes de jus sont traitées !</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {pending.map((r: any) => (
            <motion.div key={r._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-amber-100 p-5 shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className="font-mono text-xs text-amber-500">#{r._id.slice(-6).toUpperCase()}</span>
                  <h3 className="font-semibold text-amber-900">{r.eventType}</h3>
                  {r.eventDate && (
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(r.eventDate), 'dd MMM yyyy', { locale: fr })}
                    </p>
                  )}
                </div>
                <span className="font-display font-bold text-amber-600">{(r.totalAmount * 1.19).toFixed(0)} TND</span>
              </div>

              {/* Juice items only */}
              <div className="space-y-1.5 mb-4">
                {r.items?.filter((i: any) => i.service?.category === 'juice').map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-sm bg-amber-50 rounded-lg px-3 py-2">
                    <span className="text-gray-700">🧃 {item.service?.name || 'Jus'}</span>
                    <span className="font-medium text-amber-700">×{item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <button onClick={() => approveMutation.mutate({ id: r._id, approved: true })}
                  disabled={approveMutation.isLoading}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-green-500 hover:bg-green-600 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60">
                  <CheckCircle className="w-4 h-4" /> Valider
                </button>
                <button onClick={() => approveMutation.mutate({ id: r._id, approved: false })}
                  disabled={approveMutation.isLoading}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-red-100 hover:bg-red-200 text-red-600 font-semibold text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60">
                  <XCircle className="w-4 h-4" /> Refuser
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
