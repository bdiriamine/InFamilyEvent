'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PublicLayout from '@/components/layout/PublicLayout';
import { useCartStore, useAuthStore } from '@/store';
import { reservationsApi, commissionApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { Calendar, CreditCard, Banknote, FileText, CheckCircle, Percent, Info } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useQuery } from 'react-query';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

type FormData = { eventDate: string; eventType: string; notes: string };
const EVENT_TYPES = ['Mariage', 'Fiançailles', 'Henné', 'Anniversaire', 'Baptême', 'Soirée', 'Autre'];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [payMethod, setPayMethod] = useState<'cash' | 'bank_card'>('cash');

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  /* Fetch commission rates */
  const { data: commRates } = useQuery('commission-rates', () =>
    commissionApi.getRates().then(r => r.data),
    { staleTime: 60_000 }
  );

  /* Compute per-item commission */
  const itemsWithComm = items.map(item => {
    const rate = item.category === 'camera' ? 0 : (commRates?.[item.category] ?? 0);
    const commPerUnit = parseFloat(((item.price * rate) / 100).toFixed(2));
    const unitWithComm = item.price + commPerUnit;
    const lineTotal = unitWithComm * item.quantity;
    return { ...item, rate, commPerUnit, unitWithComm, lineTotal };
  });

  const subtotal = itemsWithComm.reduce((s, i) => s + i.price * i.quantity, 0);
  const totalComm = itemsWithComm.reduce((s, i) => s + i.commPerUnit * i.quantity, 0);
  const grandTotal = subtotal + totalComm; // NO TVA

  const onSubmit = async (data: FormData) => {
    if (items.length === 0) { toast.error('Votre panier est vide'); return; }
    setLoading(true);
    try {
      const payload = {
        items: items.map(i => ({ serviceId: i.serviceId, quantity: i.quantity, options: i.options || {} })),
        eventDate: data.eventDate,
        eventType: data.eventType,
        notes: data.notes,
        paymentMethod: payMethod,
      };
      const res = await reservationsApi.create(payload);
      clearCart();
      toast.success('Réservation créée ! En attente de confirmation des prestataires 🎉');
      router.push(`/reservations/${res.data._id}?success=1`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erreur lors de la réservation');
    } finally { setLoading(false); }
  };

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        <h1 className="font-display text-3xl font-bold text-amber-900 mb-2">Finaliser la réservation</h1>
        <p className="text-gray-500 mb-8">Complétez les informations de votre événement</p>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-3 space-y-6">
            {/* Client info */}
            <div className="bg-white rounded-2xl border border-amber-100 p-6">
              <h2 className="font-semibold text-amber-900 mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-500" /> Informations client
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Nom</label>
                  <div className="input-gold bg-amber-50 text-gray-700 text-sm">{user?.name}</div>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Email</label>
                  <div className="input-gold bg-amber-50 text-gray-700 text-sm truncate">{user?.email}</div>
                </div>
              </div>
            </div>

            {/* Event info */}
            <div className="bg-white rounded-2xl border border-amber-100 p-6">
              <h2 className="font-semibold text-amber-900 mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-500" /> Détails de l'événement
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Date de l'événement *</label>
                  <input {...register('eventDate', { required: 'Date requise' })}
                    type="date" min={new Date().toISOString().split('T')[0]} className="input-gold" />
                  {errors.eventDate && <p className="text-red-500 text-xs mt-1">{errors.eventDate.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Type d'événement *</label>
                  <select {...register('eventType', { required: 'Type requis' })} className="input-gold">
                    <option value="">Sélectionnez...</option>
                    {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {errors.eventType && <p className="text-red-500 text-xs mt-1">{errors.eventType.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes / Demandes spéciales</label>
                  <textarea {...register('notes')} rows={3} placeholder="Informations complémentaires..."
                    className="input-gold resize-none" />
                </div>
              </div>
            </div>

            {/* Workflow info */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">Comment se déroule votre réservation ?</p>
                <ol className="space-y-1 text-xs list-decimal list-inside text-blue-700">
                  <li>Vous soumettez votre demande</li>
                  <li>Chaque prestataire confirme sa disponibilité</li>
                  <li>Une fois tous confirmés, l'administrateur valide la commande</li>
                  <li>Vous recevez une confirmation et votre facture PDF</li>
                </ol>
              </div>
            </div>

            {/* Payment method */}
            <div className="bg-white rounded-2xl border border-amber-100 p-6">
              <h2 className="font-semibold text-amber-900 mb-4 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-500" /> Mode de paiement
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'cash', icon: Banknote, label: 'Espèces', desc: 'Paiement à la livraison' },
                  { value: 'bank_card', icon: CreditCard, label: 'Carte bancaire', desc: 'Paiement sécurisé' },
                ].map(({ value, icon: Icon, label, desc }) => (
                  <button key={value} type="button" onClick={() => setPayMethod(value as any)}
                    className={clsx('flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                      payMethod === value ? 'border-amber-500 bg-amber-50' : 'border-gray-200 hover:border-amber-300')}>
                    <Icon className={clsx('w-6 h-6', payMethod === value ? 'text-amber-500' : 'text-gray-400')} />
                    <span className={clsx('font-semibold text-sm', payMethod === value ? 'text-amber-700' : 'text-gray-600')}>{label}</span>
                    <span className="text-xs text-gray-400 text-center">{desc}</span>
                    {payMethod === value && <CheckCircle className="w-4 h-4 text-amber-500" />}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading || items.length === 0}
              className="btn-gold w-full flex items-center justify-center gap-2 py-4 text-base disabled:opacity-60">
              {loading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><CheckCircle className="w-5 h-5" /> Confirmer la réservation</>}
            </button>
          </form>

          {/* Order summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-amber-100 p-6 sticky top-24">
              <h2 className="font-display font-semibold text-amber-900 text-lg mb-4">Votre commande</h2>
              <div className="space-y-3 mb-4">
                {itemsWithComm.map(item => (
                  <div key={item.serviceId} className="flex justify-between text-sm gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-700 truncate">{item.name} ×{item.quantity}</p>
                      {item.rate > 0 && (
                        <p className="text-xs text-orange-500">
                          Commission {item.rate}%: +{(item.commPerUnit * item.quantity).toFixed(2)} TND
                        </p>
                      )}
                      {item.category === 'camera' && (
                        <p className="text-xs text-gray-400">Commission: 0% (exonéré)</p>
                      )}
                    </div>
                    <span className="font-medium text-amber-700 flex-shrink-0">{item.lineTotal.toFixed(2)} TND</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-amber-100 pt-3 space-y-2">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Sous-total</span><span>{subtotal.toFixed(2)} TND</span>
                </div>
                {totalComm > 0 && (
                  <div className="flex justify-between text-sm text-orange-600">
                    <span className="flex items-center gap-1"><Percent className="w-3 h-3" />Commission plateforme</span>
                    <span>+{totalComm.toFixed(2)} TND</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-gray-400">
                  <span>TVA</span><span>Non applicable</span>
                </div>
                <div className="flex justify-between font-bold text-amber-900 text-lg pt-1 border-t border-amber-100">
                  <span>Total</span>
                  <span className="font-display text-amber-600">{grandTotal.toFixed(2)} TND</span>
                </div>
              </div>
              <div className="mt-4 p-3 bg-amber-50 rounded-xl">
                <p className="text-xs text-amber-700 flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 flex-shrink-0" />
                  Facture PDF (sans TVA) envoyée après confirmation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
