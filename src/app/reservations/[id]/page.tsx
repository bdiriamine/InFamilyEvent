'use client';

import { useQuery } from 'react-query';
import { useParams, useRouter } from 'next/navigation';
import PublicLayout from '@/components/layout/PublicLayout';
import { reservationsApi, invoicesApi } from '@/lib/api';
import { motion } from 'framer-motion';
import {
  Calendar, Download, ChevronLeft, Clock, CheckCircle, XCircle,
  User, ShoppingBag, CreditCard, MapPin, Phone, Mail, AlertCircle,
  Printer, Share2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import Link from 'next/link';
import { clsx } from 'clsx';

const STATUS_CONFIG = {
  pending:   { label: 'En attente',  color: 'badge-gold',  icon: Clock, bg: 'bg-amber-50' },
  confirmed: { label: 'Confirmé',    color: 'badge-green', icon: CheckCircle, bg: 'bg-green-50' },
  rejected:  { label: 'Refusé',      color: 'badge-red',   icon: XCircle, bg: 'bg-red-50' },
  cancelled: { label: 'Annulé',      color: 'badge-gray',  icon: XCircle, bg: 'bg-gray-50' },
  completed: { label: 'Terminé',     color: 'badge-blue',  icon: CheckCircle, bg: 'bg-blue-50' },
};

export default function ReservationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const reservationId = params.id as string;

  const { data, isLoading, error } = useQuery(
    ['reservation', reservationId],
    () => reservationsApi.getOne(reservationId).then(r => r.data),
    {
      enabled: !!reservationId,
      retry: 1,
    }
  );

  const reservation = data?.reservation || data;

  const handleDownloadInvoice = async () => {
    if (!reservation?.invoice) {
      toast.error('Facture non disponible');
      return;
    }
    try {
      const invoiceId = reservation.invoice._id || reservation.invoice;
      const res = await invoicesApi.downloadPDF(invoiceId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `facture-${reservation.reservationNumber || reservation._id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Facture téléchargée !');
    } catch {
      toast.error('Erreur de téléchargement');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Réservation ${reservation?.reservationNumber || reservationId}`,
        text: `Détails de ma réservation ${reservation?.eventType}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Lien copié dans le presse-papier');
    }
  };

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-48 bg-amber-200 rounded"></div>
            <div className="h-64 bg-gray-100 rounded-2xl"></div>
            <div className="h-32 bg-gray-100 rounded-2xl"></div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error || !reservation) {
    return (
      <PublicLayout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="font-display text-2xl font-bold text-amber-900 mb-2">
              Réservation non trouvée
            </h2>
            <p className="text-gray-500 mb-6">
              La réservation que vous recherchez n'existe pas ou a été supprimée.
            </p>
            <Link href="/reservations" className="btn-gold inline-flex items-center gap-2">
              <ChevronLeft className="w-4 h-4" />
              Mes réservations
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const statusConfig = STATUS_CONFIG[reservation.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
  const StatusIcon = statusConfig.icon;

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        {/* Navigation */}
        <div className="mb-6">
          <Link 
            href="/reservations" 
            className="inline-flex items-center gap-2 text-amber-600 hover:text-amber-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Retour à mes réservations
          </Link>
        </div>

        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden mb-6"
        >
          <div className={clsx('px-6 py-4 border-b', statusConfig.bg)}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h1 className="font-display text-2xl font-bold text-amber-900">
                    {reservation.eventType}
                  </h1>
                  <span className={statusConfig.color}>
                    <StatusIcon className="w-3.5 h-3.5 inline mr-1" />
                    {statusConfig.label}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {reservation.eventDate && format(new Date(reservation.eventDate), 'dd MMMM yyyy', { locale: fr })}
                  </div>
                  <div className="flex items-center gap-1">
                    <CreditCard className="w-4 h-4" />
                    {reservation.paymentMethod === 'cash' ? 'Paiement en espèces' : 'Paiement par carte'}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleShare}
                  className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                  title="Partager"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={handlePrint}
                  className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                  title="Imprimer"
                >
                  <Printer className="w-4 h-4" />
                </button>
                {reservation.invoice && (
                  <button
                    onClick={handleDownloadInvoice}
                    className="btn-gold flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Télécharger facture
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Numéro de réservation */}
          <div className="px-6 py-3 bg-amber-50/50 border-b border-amber-100">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Numéro de réservation</span>
              <span className="font-mono font-semibold text-amber-800">
                {reservation.reservationNumber || `#${reservation._id.slice(-8).toUpperCase()}`}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Contenu principal */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Colonne gauche - Détails */}
          <div className="md:col-span-2 space-y-6">
            {/* Services réservés */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl border border-amber-100 p-6"
            >
              <h2 className="font-semibold text-lg text-amber-900 mb-4 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                Services réservés
              </h2>
              <div className="space-y-3">
                {reservation.items?.map((item: any, index: number) => (
                  <div key={index} className="flex items-start justify-between p-3 bg-amber-50/30 rounded-xl">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{item.service?.name || 'Service'}</p>
                      <p className="text-sm text-gray-500">
                        Quantité: {item.quantity}
                      </p>
                      {item.options && Object.keys(item.options).length > 0 && (
                        <div className="mt-1 text-xs text-gray-400">
                          Options: {JSON.stringify(item.options)}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-display font-semibold text-amber-700">
                        {(item.price * item.quantity).toLocaleString()} TND
                      </p>
                      <p className="text-xs text-gray-400">
                        {item.price.toLocaleString()} TND / unité
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Timeline / Approbations */}
            {reservation.approvals && reservation.approvals.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl border border-amber-100 p-6"
              >
                <h2 className="font-semibold text-lg text-amber-900 mb-4 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Validations des prestataires
                </h2>
                <div className="space-y-3">
                  {reservation.approvals.map((approval: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <span className="text-sm text-gray-600">{approval.role}</span>
                      <span className={clsx(
                        'text-xs font-medium px-2 py-1 rounded-full',
                        approval.status === 'approved' ? 'bg-green-100 text-green-700' :
                        approval.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      )}>
                        {approval.status === 'approved' ? '✓ Approuvé' :
                         approval.status === 'rejected' ? '✗ Refusé' :
                         '⏳ En attente'}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Notes */}
            {reservation.notes && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-blue-50 rounded-2xl border border-blue-100 p-6"
              >
                <h2 className="font-semibold text-lg text-blue-800 mb-2 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Notes supplémentaires
                </h2>
                <p className="text-blue-700 italic">"{reservation.notes}"</p>
              </motion.div>
            )}
          </div>

          {/* Colonne droite - Informations */}
          <div className="space-y-6">
            {/* Informations client */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-white rounded-2xl border border-amber-100 p-6"
            >
              <h2 className="font-semibold text-lg text-amber-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Informations client
              </h2>
              <div className="space-y-3">
                <p className="font-medium text-gray-800">{reservation.client?.name}</p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Mail className="w-4 h-4" />
                  {reservation.client?.email}
                </div>
                {reservation.client?.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Phone className="w-4 h-4" />
                    {reservation.client?.phone}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Récapitulatif financier */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl p-6"
            >
              <h2 className="font-semibold text-lg text-amber-900 mb-4">Récapitulatif</h2>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Sous-total HT</span>
                  <span className="font-medium">{reservation.totalAmount?.toLocaleString()} TND</span>
                </div>

                <div className="border-t border-amber-200 pt-2 mt-2">
                  <div className="flex justify-between font-bold">
                    <span className="text-amber-900">Total TTC</span>
                    <span className="text-amber-700 text-xl">
                      {(reservation.totalAmount ).toLocaleString()} TND
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Actions */}
            {reservation.status === 'pending' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="bg-amber-50 rounded-2xl p-6"
              >
                <p className="text-sm text-amber-800 mb-3">
                  Votre réservation est en cours de traitement. Vous serez notifié dès qu'elle sera confirmée.
                </p>
                <div className="flex items-center gap-2 text-xs text-amber-600">
                  <Clock className="w-3 h-3" />
                  Temps de traitement estimé: 24-48h
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}