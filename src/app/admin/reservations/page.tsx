'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { reservationsApi, invoicesApi } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Eye, CheckCircle, XCircle, Calendar, Download,
  Clock, User, ShoppingBag, X, AlertCircle, CreditCard,
  Shield, Users, ChevronRight, Percent,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { clsx } from 'clsx';

/* ── Status config aligned with new backend statuses ─────────────────── */
const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any; desc: string }> = {
  pending_providers: { label: 'Attente prestataires', color: 'badge-gold',  icon: Users,        desc: 'En attente de confirmation des prestataires' },
  pending_admin:     { label: 'Attente admin',         color: 'badge-blue',  icon: Shield,       desc: 'Tous les prestataires ont confirmé — validation admin requise' },
  confirmed:         { label: 'Confirmé',              color: 'badge-green', icon: CheckCircle,  desc: 'Validée par l\'administrateur' },
  rejected:          { label: 'Refusé',                color: 'badge-red',   icon: XCircle,      desc: 'Refusée' },
  cancelled:         { label: 'Annulé',                color: 'badge-gray',  icon: XCircle,      desc: 'Annulée par le client' },
  completed:         { label: 'Terminé',               color: 'badge-blue',  icon: CheckCircle,  desc: 'Événement terminé' },
  // legacy fallback
  pending:           { label: 'En attente',            color: 'badge-gold',  icon: Clock,        desc: 'En attente' },
};

const APPROVAL_STATUS: Record<string, { label: string; cls: string }> = {
  pending:  { label: 'En attente', cls: 'badge-gold' },
  approved: { label: 'Confirmé',   cls: 'badge-green' },
  rejected: { label: 'Refusé',     cls: 'badge-red' },
};

const ROLE_LABELS: Record<string, string> = {
  manager: 'Manager', juice_manager: 'Gérant Jus', server_manager: 'Gérant Serveurs',
  hall_manager: 'Gérant Salle', dj: 'DJ', singer: 'Chanteur',
};

/* ── Detail modal ─────────────────────────────────────────────────────── */
function ReservationDetail({ reservation, onClose }: { reservation: any; onClose: () => void }) {
  const qc = useQueryClient();
  const [adminNote, setAdminNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const cfg = STATUS_CONFIG[reservation.status] || STATUS_CONFIG.pending;
  const StatusIcon = cfg.icon;

  /* Admin final validation */
  const handleValidate = async (approved: boolean) => {
    setUpdating(true);
    try {
      await reservationsApi.validate(reservation._id, approved, adminNote || undefined);
      toast.success(approved ? '✅ Réservation confirmée !' : '❌ Réservation refusée');
      qc.invalidateQueries('admin-reservations');
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erreur');
    } finally { setUpdating(false); }
  };

  /* Mark completed */
  const handleComplete = async () => {
    setUpdating(true);
    try {
      await reservationsApi.updateStatus(reservation._id, 'completed' as any);
      toast.success('Réservation marquée comme terminée');
      qc.invalidateQueries('admin-reservations');
      onClose();
    } catch { toast.error('Erreur'); } finally { setUpdating(false); }
  };

  const handleDownload = async () => {
    if (!reservation.invoice) { toast.error('Facture non disponible'); return; }
    try {
      const res = await invoicesApi.downloadPDF(reservation.invoice._id || reservation.invoice);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url; a.download = `facture-${reservation._id.slice(-6)}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch { toast.error('Erreur téléchargement'); }
  };

  /* Approval progress */
  const approvals = reservation.approvals || [];
  const approvedCount = approvals.filter((a: any) => a.status === 'approved').length;
  const rejectedCount = approvals.filter((a: any) => a.status === 'rejected').length;
  const progress = approvals.length > 0 ? Math.round((approvedCount / approvals.length) * 100) : 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-100 bg-amber-50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="font-display font-bold text-amber-900 text-lg">
              Réservation #{reservation._id.slice(-6).toUpperCase()}
            </h2>
            <span className={cfg.color}>
              <StatusIcon className="w-3 h-3 inline mr-1" />{cfg.label}
            </span>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-amber-100 text-gray-500"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Client + Event */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-amber-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2 flex items-center gap-1">
                <User className="w-3 h-3" /> Client
              </p>
              <p className="font-semibold text-gray-800">{reservation.client?.name}</p>
              <p className="text-sm text-gray-500">{reservation.client?.email}</p>
              {reservation.client?.phone && <p className="text-sm text-gray-500">{reservation.client.phone}</p>}
            </div>
            <div className="bg-amber-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Événement
              </p>
              <p className="font-semibold text-gray-800">{reservation.eventType}</p>
              {reservation.eventDate && (
                <p className="text-sm text-gray-500">{format(new Date(reservation.eventDate), 'dd MMMM yyyy', { locale: fr })}</p>
              )}
              <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                <CreditCard className="w-3 h-3" />
                {reservation.paymentMethod === 'cash' ? 'Espèces' : 'Carte bancaire'}
              </p>
            </div>
          </div>

          {/* Services + commission */}
          <div>
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2 flex items-center gap-1">
              <ShoppingBag className="w-3 h-3" /> Services réservés
            </p>
            <div className="space-y-2">
              {reservation.items?.map((item: any, i: number) => {
                const commRate = item.commissionRate ?? 0;
                const basePrice = item.basePrice ?? item.price ?? 0;
                const commAmt = item.commissionAmount ?? 0;
                const unitPrice = item.price ?? basePrice;
                return (
                  <div key={i} className="bg-white border border-amber-100 rounded-xl px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 text-sm">{item.service?.name || 'Service'}</p>
                        <p className="text-xs text-gray-400">{item.service?.category} · Qté: {item.quantity}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-semibold text-amber-700 text-sm">
                          {(unitPrice * item.quantity).toLocaleString()} TND
                        </p>
                        {commRate > 0 && (
                          <p className="text-xs text-orange-500">
                            Base: {(basePrice * item.quantity).toFixed(2)} + comm. {commRate}%
                          </p>
                        )}
                        {item.service?.category === 'camera' && (
                          <p className="text-xs text-gray-400">Commission: 0% (exonéré)</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Provider approvals workflow */}
          {approvals.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2 flex items-center gap-1">
                <Users className="w-3 h-3" /> Étape 1 — Confirmations prestataires
              </p>
              {/* Progress bar */}
              <div className="mb-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>{approvedCount}/{approvals.length} confirmés</span>
                  {rejectedCount > 0 && <span className="text-red-500">{rejectedCount} refus</span>}
                </div>
                <div className="h-2 bg-amber-100 rounded-full overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all ${rejectedCount > 0 ? 'bg-red-400' : 'bg-green-500'}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                {approvals.map((a: any, i: number) => {
                  const s = APPROVAL_STATUS[a.status] || APPROVAL_STATUS.pending;
                  return (
                    <div key={i} className="flex items-center justify-between bg-white border border-amber-100 rounded-xl px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-xs">
                          {ROLE_LABELS[a.role]?.[0] || a.role?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">{ROLE_LABELS[a.role] || a.role}</p>
                          {a.note && <p className="text-xs text-gray-400 italic">"{a.note}"</p>}
                        </div>
                      </div>
                      <span className={s.cls}>{s.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Admin validation step */}
          {reservation.status === 'pending_admin' && (
            <div className="border-2 border-amber-300 bg-amber-50 rounded-xl p-4">
              <p className="text-sm font-semibold text-amber-900 mb-1 flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-600" />
                Étape 2 — Validation finale administrateur
              </p>
              <p className="text-xs text-amber-700 mb-3">
                Tous les prestataires ont confirmé leur disponibilité. Votre validation est requise.
              </p>
              <textarea value={adminNote} onChange={e => setAdminNote(e.target.value)}
                rows={2} placeholder="Note interne (optionnelle)..." className="input-gold resize-none mb-3 text-sm" />
              <div className="flex gap-3">
                <button onClick={() => handleValidate(true)} disabled={updating}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
                  <CheckCircle className="w-4 h-4" /> Confirmer la réservation
                </button>
                <button onClick={() => handleValidate(false)} disabled={updating}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-100 hover:bg-red-200 text-red-600 font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
                  <XCircle className="w-4 h-4" /> Refuser
                </button>
              </div>
            </div>
          )}
          {reservation.status === 'confirmed' && (
            <button onClick={handleComplete} disabled={updating}
              className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              <CheckCircle className="w-4 h-4" /> Marquer comme terminé
            </button>
          )}

          {/* Notes */}
          {reservation.notes && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
              <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1">Notes client</p>
              <p className="text-sm text-blue-800 italic">"{reservation.notes}"</p>
            </div>
          )}
          {reservation.adminNote && (
            <div className="bg-purple-50 border border-purple-200 rounded-xl px-4 py-3">
              <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1">Note admin</p>
              <p className="text-sm text-purple-800 italic">"{reservation.adminNote}"</p>
            </div>
          )}

          {/* Financial summary — NO TVA */}
          <div className="bg-amber-50 rounded-xl px-4 py-4">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-3 flex items-center gap-1">
              <Percent className="w-3 h-3" /> Récapitulatif financier
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Sous-total (hors commission)</span>
                <span className="font-medium">{((reservation.totalAmount - (reservation.totalCommission || 0))).toFixed(2)} TND</span>
              </div>
              {(reservation.totalCommission ?? 0) > 0 && (
                <div className="flex justify-between text-orange-600">
                  <span>Commission plateforme</span>
                  <span className="font-medium">+ {(reservation.totalCommission).toFixed(2)} TND</span>
                </div>
              )}
              <div className="flex justify-between text-gray-400 text-xs">
                <span>TVA</span>
                <span>Non applicable</span>
              </div>
              <div className="border-t border-amber-200 pt-2 flex justify-between font-bold text-amber-900">
                <span>Total à payer</span>
                <span className="font-display text-xl text-amber-600">{reservation.totalAmount?.toFixed(2)} TND</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-amber-100 flex gap-3 flex-shrink-0 bg-white">
          <button onClick={onClose} className="btn-gold-outline flex-1">Fermer</button>
          {reservation.invoice && (
            <button onClick={handleDownload} className="btn-gold flex items-center justify-center gap-2 flex-1">
              <Download className="w-4 h-4" /> Télécharger facture
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* ── Main page ────────────────────────────────────────────────────────── */
export default function AdminReservationsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<any>(null);

  const { data, isLoading } = useQuery(
    ['admin-reservations', statusFilter, page],
    () => reservationsApi.getAll({ page, limit: 15 }).then(r => r.data),
    { keepPreviousData: true }
  );

  const reservations = (data?.reservations || []) as any[];

  const filtered = reservations.filter((r: any) => {
    const matchStatus = !statusFilter || r.status === statusFilter;
    const matchSearch = !search
      || r.client?.name?.toLowerCase().includes(search.toLowerCase())
      || r.eventType?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = Object.keys(STATUS_CONFIG).reduce((acc, s) => {
    acc[s] = reservations.filter((r: any) => r.status === s).length;
    return acc;
  }, {} as Record<string, number>);

  /* Highlight statuses that need action */
  const needsAction = reservations.filter(
    (r: any) => r.status === 'pending_admin'
  ).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Réservations</h1>
          <p className="text-gray-500 text-sm">{data?.total || 0} réservations · {needsAction > 0 && (
            <span className="text-amber-600 font-semibold">{needsAction} en attente de votre validation</span>
          )}</p>
        </div>
      </div>

      {/* Admin action alert */}
      {needsAction > 0 && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 mb-5 flex items-center gap-3">
          <Shield className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-amber-900 text-sm">Action requise</p>
            <p className="text-amber-700 text-xs">
              {needsAction} réservation{needsAction > 1 ? 's' : ''} en statut "Attente admin" — tous les prestataires ont confirmé.
            </p>
          </div>
          <button onClick={() => setStatusFilter('pending_admin')}
            className="text-xs font-semibold text-amber-700 bg-amber-200 hover:bg-amber-300 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
            Voir <ChevronRight className="w-3 h-3" />
          </button>
        </motion.div>
      )}

      {/* Status filter cards */}
      <div className="grid grid-cols-3 sm:grid-cols-7 gap-2 mb-5">
        <button onClick={() => setStatusFilter('')}
          className={clsx('bg-white rounded-xl border p-2.5 text-center transition-all hover:shadow-sm text-xs',
            !statusFilter ? 'border-amber-400 bg-amber-50' : 'border-amber-100')}>
          <p className="font-display font-bold text-amber-900 text-lg">{reservations.length}</p>
          <p className="text-gray-500">Tous</p>
        </button>
        {Object.entries(STATUS_CONFIG)
          .filter(([k]) => !['pending'].includes(k)) // hide legacy
          .map(([key, cfg]) => (
            <button key={key} onClick={() => setStatusFilter(statusFilter === key ? '' : key)}
              className={clsx('bg-white rounded-xl border p-2.5 text-center transition-all hover:shadow-sm text-xs',
                statusFilter === key ? 'border-amber-400 bg-amber-50' : 'border-amber-100',
                key === 'pending_admin' && counts[key] > 0 && statusFilter !== key ? 'ring-2 ring-amber-400' : '')}>
              <p className="font-display font-bold text-amber-900 text-lg">{counts[key] || 0}</p>
              <p className="text-gray-500 truncate">{cfg.label.split(' ')[0]}</p>
            </button>
          ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-amber-100 p-4 mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher par client ou type d'événement..."
            className="input-gold pl-9 py-2" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-amber-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-amber-50 border-b border-amber-100">
              <tr>
                {['ID', 'Client', 'Événement', 'Date', 'Prestataires', 'Total', 'Commission', 'Statut', ''].map(h => (
                  <th key={h} className="text-left px-4 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-50">
              {isLoading ? Array(8).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={9} className="px-4 py-3"><div className="h-8 shimmer rounded" /></td></tr>
              )) : filtered.map((r: any) => {
                const cfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
                const StatusIcon = cfg.icon;
                const approvals = r.approvals || [];
                const approvedCount = approvals.filter((a: any) => a.status === 'approved').length;
                const needsAdminAction = r.status === 'pending_admin';
                return (
                  <motion.tr key={r._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className={clsx('transition-colors group cursor-pointer',
                      needsAdminAction ? 'bg-amber-50/70 hover:bg-amber-100/50' : 'hover:bg-amber-50/40')}
                    onClick={() => setSelected(r)}>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs text-amber-500 font-semibold">#{r._id.slice(-6).toUpperCase()}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-amber-200 flex items-center justify-center text-amber-700 font-bold text-xs flex-shrink-0">
                          {r.client?.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="text-xs font-medium text-gray-800 truncate max-w-[90px]">{r.client?.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 text-sm">{r.eventType}</td>
                    <td className="px-4 py-3.5 text-gray-500 text-xs">
                      {r.eventDate ? format(new Date(r.eventDate), 'dd MMM yy', { locale: fr }) : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      {approvals.length > 0 ? (
                        <div className="flex items-center gap-1">
                          <div className="w-16 h-1.5 bg-amber-100 rounded-full overflow-hidden">
                            <div className="h-1.5 bg-green-500 rounded-full"
                              style={{ width: `${(approvedCount / approvals.length) * 100}%` }} />
                          </div>
                          <span className="text-xs text-gray-500">{approvedCount}/{approvals.length}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-semibold text-amber-700">{r.totalAmount?.toFixed(2)} TND</span>
                    </td>
                    <td className="px-4 py-3.5">
                      {(r.totalCommission ?? 0) > 0
                        ? <span className="text-xs text-orange-600 font-medium">+{r.totalCommission?.toFixed(2)} TND</span>
                        : <span className="text-xs text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={cfg.color}><StatusIcon className="w-3 h-3 inline mr-1" />{cfg.label}</span>
                    </td>
                    <td className="px-4 py-3.5" onClick={e => e.stopPropagation()}>
                      <button onClick={() => setSelected(r)}
                        className="p-1.5 rounded-lg bg-amber-100 text-amber-600 hover:bg-amber-200 transition-colors opacity-0 group-hover:opacity-100">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
              {!isLoading && filtered.length === 0 && (
                <tr><td colSpan={9} className="py-14 text-center">
                  <div className="text-4xl mb-2">📋</div>
                  <p className="text-gray-400 text-sm">Aucune réservation trouvée</p>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        {data && data.totalPages > 1 && (
          <div className="px-5 py-4 border-t border-amber-100 flex items-center justify-between">
            <p className="text-sm text-gray-500">Page {page} sur {data.totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-amber-200 text-amber-700 text-sm disabled:opacity-40 hover:bg-amber-50">← Préc</button>
              <button onClick={() => setPage(p => Math.min(data.totalPages, p + 1))} disabled={page === data.totalPages}
                className="px-3 py-1.5 rounded-lg border border-amber-200 text-amber-700 text-sm disabled:opacity-40 hover:bg-amber-50">Suiv →</button>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && <ReservationDetail reservation={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  );
}
