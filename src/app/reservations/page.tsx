'use client';
import { useQuery } from 'react-query';
import PublicLayout from '@/components/layout/PublicLayout';
import { reservationsApi, invoicesApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { Calendar, Download, ChevronRight, Clock, CheckCircle, XCircle, Shield, Users, Percent } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useState } from 'react';

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any; desc: string }> = {
  pending_providers: { label: 'Attente prestataires', color: 'badge-gold',  icon: Users,       desc: 'Les prestataires confirment leur disponibilité' },
  pending_admin:     { label: 'Attente validation',   color: 'badge-blue',  icon: Shield,      desc: 'Validation finale en cours par l\'administrateur' },
  confirmed:         { label: 'Confirmée',            color: 'badge-green', icon: CheckCircle, desc: 'Votre réservation est validée !' },
  rejected:          { label: 'Refusée',              color: 'badge-red',   icon: XCircle,     desc: 'La réservation a été refusée' },
  cancelled:         { label: 'Annulée',              color: 'badge-gray',  icon: XCircle,     desc: 'Réservation annulée' },
  completed:         { label: 'Terminée',             color: 'badge-blue',  icon: CheckCircle, desc: 'Événement terminé' },
  pending:           { label: 'En attente',           color: 'badge-gold',  icon: Clock,       desc: 'En cours de traitement' },
};

// Composant pour les images Cloudinary
const CloudinaryImage = ({ src, alt, className }: { src?: string; alt: string; className?: string }) => {
  const [error, setError] = useState(false);
  
  if (!src || error) {
    return (
      <div className={`bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center ${className}`}>
        <span className="text-amber-400 text-4xl">🎵</span>
      </div>
    );
  }
  
  // S'assurer que l'URL est complète
  let imageUrl = src;
  if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('https')) {
    if (imageUrl.includes('cloudinary')) {
      imageUrl = `https://${imageUrl}`;
    } else {
      imageUrl = `https://res.cloudinary.com/driuaazwg/image/upload/${imageUrl}`;
    }
  }
  
  return (
    <img 
      src={imageUrl}
      alt={alt}
      className={className}
      onError={() => setError(true)}
      loading="lazy"
    />
  );
};

function ReservationCard({ reservation }: { reservation: any }) {
  const status = STATUS_CONFIG[reservation.status] || STATUS_CONFIG.pending;
  const StatusIcon = status.icon;
  const approvals = reservation.approvals || [];
  const approvedCount = approvals.filter((a: any) => a.status === 'approved').length;

  // Récupère la première image du premier service
  const firstService = reservation.items?.[0]?.service;
  const firstImage = firstService?.images?.[0];

  const handleDownloadInvoice = async () => {
    if (!reservation.invoice) { 
      toast.error('Facture non disponible'); 
      return; 
    }
    try {
      const res = await invoicesApi.downloadPDF(reservation.invoice._id || reservation.invoice);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); 
      a.href = url;
      a.download = `facture-${reservation._id.slice(-6)}.pdf`; 
      a.click();
      window.URL.revokeObjectURL(url);
    } catch { 
      toast.error('Erreur de téléchargement'); 
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 16 }} 
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-amber-100 shadow-sm hover:shadow-md transition-shadow p-5"
    >
      {/* Image principale du service */}
      <CloudinaryImage 
        src={firstImage}
        alt={firstService?.name || 'Service'}
        className="w-full h-48 object-cover rounded-xl mb-4"
      />

      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={status.color}>
              <StatusIcon className="w-3 h-3 inline mr-1" />{status.label}
            </span>
            <span className="text-xs text-gray-400">#{reservation._id.slice(-6).toUpperCase()}</span>
          </div>
          <h3 className="font-semibold text-amber-900">{reservation.eventType}</h3>
          <div className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
            <Calendar className="w-3.5 h-3.5" />
            {reservation.eventDate && format(new Date(reservation.eventDate), 'dd MMMM yyyy', { locale: fr })}
          </div>
          <p className="text-xs text-gray-400 mt-1">{status.desc}</p>
        </div>
        <div className="text-right flex-shrink-0 ml-3">
          <p className="font-display font-bold text-amber-600 text-xl">{reservation.totalAmount?.toFixed(2)} TND</p>
          {(reservation.totalCommission ?? 0) > 0 && (
            <p className="text-xs text-orange-500 flex items-center justify-end gap-0.5">
              <Percent className="w-3 h-3" />dont {reservation.totalCommission?.toFixed(2)} TND commission
            </p>
          )}
          <p className="text-xs text-gray-400">Sans TVA</p>
        </div>
      </div>

      {/* Provider approval progress */}
      {approvals.length > 0 && (
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span className="flex items-center gap-1"><Users className="w-3 h-3" /> Confirmations prestataires</span>
            <span>{approvedCount}/{approvals.length}</span>
          </div>
          <div className="h-1.5 bg-amber-100 rounded-full overflow-hidden">
            <div className={clsx('h-1.5 rounded-full transition-all',
              reservation.status === 'rejected' ? 'bg-red-400' : 'bg-amber-500')}
              style={{ width: `${approvals.length > 0 ? (approvedCount / approvals.length) * 100 : 0}%` }} />
          </div>
        </div>
      )}

      {/* Services avec miniatures */}
      <div className="space-y-2 mb-4">
        {reservation.items?.slice(0, 3).map((item: any, i: number) => (
          <div key={i} className="flex items-center gap-3 text-sm text-gray-600">
            {item.service?.images?.[0] ? (
              <CloudinaryImage 
                src={item.service.images[0]} 
                alt=""
                className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
              />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
            )}
            <span className="flex-1">{item.service?.name || 'Service'} × {item.quantity}</span>
            {(item.commissionRate ?? 0) > 0 && (
              <span className="text-xs text-orange-400">(+{item.commissionRate}%)</span>
            )}
          </div>
        ))}
        {reservation.items?.length > 3 && (
          <p className="text-xs text-amber-500 pl-11">+{reservation.items.length - 3} autres services</p>
        )}
      </div>

      <div className="flex gap-2 pt-3 border-t border-amber-100">
        <Link href={`/reservations/${reservation._id}`}
          className="flex-1 btn-gold-outline text-sm py-2 flex items-center justify-center gap-1">
          Détails <ChevronRight className="w-3.5 h-3.5" />
        </Link>
        {reservation.invoice && (
          <button onClick={handleDownloadInvoice}
            className="flex items-center gap-1 px-4 py-2 bg-amber-50 text-amber-700 rounded-xl text-sm font-medium hover:bg-amber-100 transition-colors">
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function ReservationsPage() {
  const { data, isLoading } = useQuery(
    'my-reservations',
    () => reservationsApi.getMyReservations().then(r => r.data)
  );

  const reservations = data?.reservations || [];

  /* Summary counts */
  const summary = {
    active: reservations.filter((r: any) => ['pending_providers', 'pending_admin', 'confirmed'].includes(r.status)).length,
    needsAttention: reservations.filter((r: any) => r.status === 'pending_admin').length,
  };

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-amber-900">Mes Réservations</h1>
            <p className="text-gray-500 text-sm mt-1">Suivez l'avancement de vos demandes</p>
          </div>
          {summary.active > 0 && (
            <div className="bg-amber-100 rounded-xl px-4 py-2 text-center">
              <p className="font-display font-bold text-amber-900 text-xl">{summary.active}</p>
              <p className="text-xs text-amber-700">en cours</p>
            </div>
          )}
        </div>

        {/* Workflow explanation */}
        <div className="bg-white rounded-2xl border border-amber-100 p-4 mb-6">
          <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-3">Processus de réservation</p>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { icon: Users,        label: '1. Prestataires confirment',  color: 'bg-amber-400' },
              { icon: Shield,       label: '2. Admin valide',             color: 'bg-blue-400' },
              { icon: CheckCircle,  label: '3. Réservation confirmée',   color: 'bg-green-500' },
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-2 flex-shrink-0">
                <div className={`w-7 h-7 ${step.color} rounded-lg flex items-center justify-center`}>
                  <step.icon className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs text-gray-600">{step.label}</span>
                {i < 2 && <ChevronRight className="w-3 h-3 text-gray-300 flex-shrink-0" />}
              </div>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-52 shimmer rounded-2xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="font-display text-xl text-amber-900 font-semibold mb-2">Aucune réservation</h3>
            <p className="text-gray-500 mb-6">Vous n'avez pas encore effectué de réservation.</p>
            <Link href="/services" className="inline-flex items-center gap-2 bg-amber-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-amber-600 transition-colors">
              Explorer les services
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {reservations.map((r: any) => <ReservationCard key={r._id} reservation={r} />)}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}