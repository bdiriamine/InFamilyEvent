'use client';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { reservationsApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import { motion } from 'framer-motion';
import {
  CheckCircle, XCircle, Clock, Calendar, TrendingUp, Star,
  MessageSquare, User, Phone,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { clsx } from 'clsx';
import { useState } from 'react';

const STATUS_CFG: Record<string, { label: string; color: string }> = {
  pending:   { label: 'En attente',  color: 'badge-gold' },
  confirmed: { label: 'Confirmé',    color: 'badge-green' },
  rejected:  { label: 'Refusé',      color: 'badge-red' },
  cancelled: { label: 'Annulé',      color: 'badge-gray' },
  completed: { label: 'Terminé',     color: 'badge-blue' },
};

function StatCard({ icon: Icon, label, value, sub, color }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-amber-100 p-5 flex items-center gap-4">
      <div className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="font-display font-bold text-2xl text-amber-900">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
        {sub && <p className="text-xs text-amber-500 font-medium">{sub}</p>}
      </div>
    </motion.div>
  );
}

function ReservationCard({ reservation, onApprove, loading }: { reservation: any; onApprove: (id: string, approved: boolean, note?: string) => void; loading: boolean }) {
  const [note, setNote] = useState('');
  const [showNote, setShowNote] = useState(false);
  const cfg = STATUS_CFG[reservation.status] || STATUS_CFG.pending;
  const isPending = reservation.status === 'pending';

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-amber-100 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-amber-500">#{reservation._id.slice(-6).toUpperCase()}</span>
            <span className={cfg.color}>{cfg.label}</span>
          </div>
          <h3 className="font-semibold text-amber-900">{reservation.eventType}</h3>
          {reservation.eventDate && (
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
              <Calendar className="w-3 h-3" />
              {format(new Date(reservation.eventDate), 'EEEE dd MMMM yyyy', { locale: fr })}
            </p>
          )}
        </div>
        <div className="text-right flex-shrink-0 ml-3">
          <p className="font-display font-bold text-amber-600 text-lg">{(reservation.totalAmount * 1.19).toFixed(0)} TND</p>
          <p className="text-xs text-gray-400">TTC</p>
        </div>
      </div>

      {/* Client info */}
      <div className="flex items-center gap-2 bg-amber-50 rounded-xl px-3 py-2 mb-3">
        <div className="w-7 h-7 rounded-full bg-amber-300 flex items-center justify-center text-amber-800 font-bold text-xs flex-shrink-0">
          {reservation.client?.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-800">{reservation.client?.name}</p>
          <p className="text-xs text-gray-500">{reservation.client?.email}</p>
        </div>
        {reservation.client?.phone && (
          <a href={`tel:${reservation.client.phone}`} className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700">
            <Phone className="w-3 h-3" /> {reservation.client.phone}
          </a>
        )}
      </div>

      {/* Services */}
      <div className="space-y-1 mb-3">
        {reservation.items?.slice(0, 3).map((item: any, i: number) => (
          <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
            {item.service?.name || 'Service'} × {item.quantity}
          </div>
        ))}
      </div>

      {reservation.notes && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 mb-3">
          <p className="text-xs text-blue-700 italic">"{reservation.notes}"</p>
        </div>
      )}

      {/* Actions for pending */}
      {isPending && (
        <div className="pt-3 border-t border-amber-100">
          <button onClick={() => setShowNote(v => !v)} className="text-xs text-gray-500 hover:text-amber-600 mb-2 flex items-center gap-1">
            <MessageSquare className="w-3 h-3" /> Ajouter une note (optionnel)
          </button>
          {showNote && (
            <textarea value={note} onChange={e => setNote(e.target.value)}
              rows={2} placeholder="Note pour l'administrateur..." className="input-gold resize-none text-sm mb-2" />
          )}
          <div className="flex gap-2">
            <button onClick={() => onApprove(reservation._id, true, note || undefined)} disabled={loading}
              className="flex-1 flex items-center justify-center gap-1.5 bg-green-500 hover:bg-green-600 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60">
              <CheckCircle className="w-4 h-4" /> Accepter
            </button>
            <button onClick={() => onApprove(reservation._id, false, note || undefined)} disabled={loading}
              className="flex-1 flex items-center justify-center gap-1.5 bg-red-100 hover:bg-red-200 text-red-600 font-semibold text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60">
              <XCircle className="w-4 h-4" /> Décliner
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

interface ProviderDashboardProps {
  title: string;
  emoji: string;
  roleLabel: string;
}

export default function ProviderDashboard({ title, emoji, roleLabel }: ProviderDashboardProps) {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'pending' | 'all'>('pending');

  const { data, isLoading } = useQuery(
    ['provider-reservations'],
    () => reservationsApi.getAll({ limit: 100 }).then(r => r.data),
    { refetchInterval: 30_000 } // auto-refresh every 30s
  );

  const approveMutation = useMutation(
    ({ id, approved, note }: { id: string; approved: boolean; note?: string }) =>
      reservationsApi.approve(id, approved, note),
    {
      onSuccess: (_, vars) => {
        toast.success(vars.approved ? '✅ Réservation acceptée !' : '❌ Réservation déclinée');
        qc.invalidateQueries('provider-reservations');
      },
      onError: () => toast.error('Erreur lors de la mise à jour'),
    }
  );

  const reservations = (data?.reservations || []) as any[];
  const pending = reservations.filter((r: any) => r.status === 'pending_providers' || r.status === 'pending');
  const confirmed = reservations.filter((r: any) => r.status === 'confirmed' || r.status === 'pending_admin');
  const completed = reservations.filter((r: any) => r.status === 'completed');
  const totalRevenue = confirmed.reduce((sum: number, r: any) => sum + (r.totalAmount || 0), 0);

  const displayed = tab === 'pending' ? pending : reservations;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{emoji}</span>
          <div>
            <h1 className="font-display text-2xl font-bold text-amber-900">{title}</h1>
            <p className="text-gray-500 text-sm">{roleLabel} · {user?.name}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Clock} label="En attente" value={pending.length} color="bg-amber-500"
          sub={pending.length > 0 ? `${pending.length} à traiter` : 'Tout est à jour'} />
        <StatCard icon={CheckCircle} label="Confirmées" value={confirmed.length} color="bg-green-500" />
        <StatCard icon={Star} label="Terminées" value={completed.length} color="bg-blue-500" />
        <StatCard icon={TrendingUp} label="Revenu estimé" value={`${(totalRevenue * 1.19 / 1000).toFixed(1)}k`}
          sub="TND TTC" color="bg-purple-500" />
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2 mb-4">
        {[
          { key: 'pending', label: `En attente (${pending.length})` },
          { key: 'all', label: `Toutes (${reservations.length})` },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)}
            className={clsx('px-4 py-2 rounded-xl text-sm font-medium transition-colors',
              tab === t.key ? 'bg-amber-500 text-white shadow-md shadow-amber-200' : 'bg-white text-gray-600 border border-amber-200 hover:border-amber-400')}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Reservation list */}
      {isLoading ? (
        <div className="space-y-4">{Array(3).fill(0).map((_, i) => <div key={i} className="h-40 shimmer rounded-2xl" />)}</div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-amber-100">
          <div className="text-5xl mb-3">{tab === 'pending' ? '✅' : '📋'}</div>
          <p className="font-semibold text-amber-900">
            {tab === 'pending' ? 'Aucune réservation en attente' : 'Aucune réservation'}
          </p>
          <p className="text-gray-500 text-sm mt-1">
            {tab === 'pending' ? 'Toutes vos réservations sont traitées !' : 'Vous recevrez des demandes bientôt.'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {displayed.map((r: any) => (
            <ReservationCard key={r._id} reservation={r}
              onApprove={(id, approved, note) => approveMutation.mutate({ id, approved, note })}
              loading={approveMutation.isLoading} />
          ))}
        </div>
      )}
    </div>
  );
}
