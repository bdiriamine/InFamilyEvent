'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PublicLayout from '@/components/layout/PublicLayout';
import { useCartStore, useAuthStore } from '@/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateQuantity, total, clearCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour continuer');
      router.push('/auth/login');
      return;
    }
    router.push('/checkout');
  };

  if (items.length === 0) {
    return (
      <PublicLayout>
        <div className="min-h-screen flex flex-col items-center justify-center pt-20 px-4">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-sm">
            <div className="text-8xl mb-6">🛒</div>
            <h2 className="font-display text-2xl font-bold text-amber-900 mb-3">Votre panier est vide</h2>
            <p className="text-gray-500 mb-8">Explorez nos services et ajoutez-les à votre panier pour organiser votre événement parfait.</p>
            <Link href="/services" className="btn-gold inline-flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" /> Explorer les services
            </Link>
          </motion.div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        <h1 className="font-display text-3xl font-bold text-amber-900 mb-8">Mon Panier</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.serviceId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  className="bg-white rounded-2xl shadow-sm border border-amber-100 p-5 flex gap-4"
                >
                  {/* Image */}
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-amber-50 flex items-center justify-center">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} width={80} height={80} className="object-cover w-full h-full" />
                    ) : (
                      <span className="text-2xl">🎉</span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate">{item.name}</h3>
                    <span className="badge-gold mt-1">{item.category}</span>
                    <div className="flex items-center justify-between mt-3">
                      {/* Qty controls */}
                      <div className="flex items-center gap-2">
                        <button onClick={() => updateQuantity(item.serviceId, item.quantity - 1)} className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center hover:bg-amber-200 transition-colors">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center font-semibold text-sm">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.serviceId, item.quantity + 1)} className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center hover:bg-amber-200 transition-colors">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-display font-bold text-amber-600 text-lg">
                          {(item.price * item.quantity).toLocaleString()} TND
                        </span>
                        <button onClick={() => { removeItem(item.serviceId); toast.success('Article retiré'); }} className="text-red-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <button onClick={() => { clearCart(); toast.success('Panier vidé'); }} className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors">
              <Trash2 className="w-4 h-4" /> Vider le panier
            </button>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-amber-100 p-6 sticky top-24">
              <h2 className="font-display font-semibold text-amber-900 text-xl mb-5">Récapitulatif</h2>

              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Sous-total ({items.length} article{items.length > 1 ? 's' : ''})</span>
                  <span className="font-medium">{total().toLocaleString()} TND</span>
                </div>
                <div className="border-t border-amber-100 pt-3 flex justify-between">
                  <span className="font-bold text-amber-900">Total TTC</span>
                  <span className="font-display font-bold text-amber-600 text-xl">{(total() ).toFixed(2)} TND</span>
                </div>
              </div>

              {/* Promo code */}
              <div className="flex gap-2 mb-5">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                  <input type="text" placeholder="Code promo" className="input-gold pl-9 text-sm py-2.5" />
                </div>
                <button className="px-3 py-2.5 bg-amber-100 text-amber-700 rounded-xl text-sm font-medium hover:bg-amber-200 transition-colors">OK</button>
              </div>

              <button onClick={handleCheckout} className="btn-gold w-full flex items-center justify-center gap-2 text-base">
                Passer la commande <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-center text-xs text-gray-400 mt-3">
                Paiement sécurisé • Facture PDF incluse
              </p>

              <Link href="/services" className="block text-center text-sm text-amber-600 hover:underline mt-4">
                Continuer mes achats
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
