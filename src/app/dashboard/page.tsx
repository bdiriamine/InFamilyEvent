'use client';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuthStore } from '@/store';
import { reservationsApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock, Calendar, Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { clsx } from 'clsx';

const RESPONSIBLE_ROLES = ['dj', 'singer', 'hall_manager', 'juice_manager', 'server_manager'];

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login');
    if (user && !RESPONSIBLE_ROLES.includes(user.role)) router.push('/');
  }, [isAuthenticated, user]);

  const { data, isLoading } = useQuery('my-pending', () => reservationsApi.getAll({ limit: 50 }).then(r => r.data));

  const approveMutation = useMutation(
    ({ id, approved, note }: any) => reservationsApi.approve(id, approved, note),
    {
      onSuccess: (_, vars) => {
        toast.success(vars.approved ? 'Réservation approuvée ✅' : 'Réservation refusée');
        qc.invalidateQueries('my-pending');
      },
      onError: () => toast.error('Erreur'),
    }
  );

  const ROLE_LABELS: Record<string, string> = {
    dj: 'DJ', singer: 'Chanteur', hall_manager: 'Gérant de Salle',
    juice_manager: 'Gérant Jus', server_manager: 'Gérant Serveurs',
  };

  const reservations = data?.reservations || [];
  const pending = reservations.filter((r: any) =>
    r.approvals?.some((a: any) => a.userId === user?._id && a.status === 'pending') ||
    r.status === 'pending'
  );

  return (
    <div className="min-h-screen bg-amber-50">
      {/* Header */}
      <header className="bg-white border-b border-amber-100 px-6 py-4 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-display font-bold text-amber-900">Mon Dashboard</span>
              <span className="text-xs text-gray-400 block">{ROLE_LABELS[user?.role || ''] || user?.role}</span>
            </div>
          </div>
          <Link href="/" className="flex items-center gap-1 text-sm text-gray-500 hover:text-amber-600 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Site public
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'En attente', value: pending.length, icon: Clock, color: 'bg-amber-500' },
            { label: 'Total reçues', value: reservations.length, icon: Calendar, color: 'bg-blue-500' },
            { label: 'Approuvées', value: reservations.filter((r: any) => r.status === 'confirmed').length, icon: CheckCircle, color: 'bg-green-500' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-amber-100 p-5 flex items-center gap-4">
              <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-display font-bold text-2xl text-amber-900">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 className="font-display font-semibold text-amber-900 text-lg mb-4">Réservations à traiter</h2>

        {isLoading ? (
          <div className="space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="h-28 shimmer rounded-2xl" />)}</div>
        ) : pending.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-amber-100">
            <div className="text-5xl mb-3">✅</div>
            <p className="font-semibold text-amber-900">Tout est à jour !</p>
            <p className="text-gray-500 text-sm mt-1">Aucune réservation en attente de votre validation.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pending.map((r: any) => (
              <motion.div key={r._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-amber-100 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="badge-gold">En attente</span>
                      <span className="text-xs text-gray-400">#{r._id.slice(-6).toUpperCase()}</span>
                    </div>
                    <h3 className="font-semibold text-amber-900">{r.eventType}</h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      {r.eventDate && format(new Date(r.eventDate), 'dd MMMM yyyy', { locale: fr })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display font-bold text-amber-600">{(r.totalAmount * 1.19).toFixed(0)} TND</p>
                    <p className="text-xs text-gray-400">Client: {r.client?.name}</p>
                  </div>
                </div>

                {r.notes && (
                  <p className="text-xs text-gray-500 bg-amber-50 rounded-lg px-3 py-2 mb-3 italic">"{r.notes}"</p>
                )}

                <div className="flex gap-3 pt-3 border-t border-amber-100">
                  <button
                    onClick={() => approveMutation.mutate({ id: r._id, approved: true })}
                    disabled={approveMutation.isLoading}
                    className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-medium text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60"
                  >
                    <CheckCircle className="w-4 h-4" /> Approuver
                  </button>
                  <button
                    onClick={() => approveMutation.mutate({ id: r._id, approved: false })}
                    disabled={approveMutation.isLoading}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-100 hover:bg-red-200 text-red-600 font-medium text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60"
                  >
                    <XCircle className="w-4 h-4" /> Refuser
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
