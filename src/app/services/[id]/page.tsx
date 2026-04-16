'use client';
import { useQuery } from 'react-query';
import { useParams } from 'next/navigation';
import PublicLayout from '@/components/layout/PublicLayout';
import { servicesApi } from '@/lib/api';
import { useCartStore } from '@/store';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, MapPin, Calendar, Clock, Users, Check } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function ServiceDetailPage() {
  const { id } = useParams() as { id: string };
  const { addItem } = useCartStore();
  const [qty, setQty] = useState(1);

  const { data: service, isLoading } = useQuery(
    ['service', id],
    () => servicesApi.getOne(id).then(r => r.data),
    { enabled: !!id }
  );

  const handleAddToCart = () => {
    if (!service) return;
    addItem({ serviceId: service._id, name: service.name, price: service.price, quantity: qty, image: service.images?.[0], category: service.category });
    toast.success(`${service.name} ajouté au panier !`);
  };

  if (isLoading) return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 pt-28 pb-16">
        <div className="h-80 shimmer rounded-3xl mb-8" />
        <div className="h-8 shimmer rounded w-1/2 mb-4" />
        <div className="h-4 shimmer rounded w-full mb-2" />
        <div className="h-4 shimmer rounded w-3/4" />
      </div>
    </PublicLayout>
  );

  if (!service) return <PublicLayout><div className="pt-28 text-center">Service introuvable</div></PublicLayout>;

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        <div className="grid lg:grid-cols-5 gap-10">
          {/* Images */}
          <div className="lg:col-span-3">
            <div className="relative h-80 rounded-3xl overflow-hidden mb-4">
              {service.images?.[0] ? (
                <Image src={service.images[0]} alt={service.name} fill className="object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center text-8xl">🎉</div>
              )}
            </div>
            {service.images?.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {service.images.slice(1, 5).map((img: string, i: number) => (
                  <div key={i} className="relative h-20 rounded-xl overflow-hidden">
                    <Image src={img} alt={`${service.name} ${i + 2}`} fill className="object-cover hover:scale-105 transition-transform cursor-pointer" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="lg:col-span-2">
            <span className="badge-gold mb-2">{service.category}</span>
            <h1 className="font-display text-2xl font-bold text-amber-900 mb-3">{service.name}</h1>

            {service.rating > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">{[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s <= Math.round(service.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />)}</div>
                <span className="font-semibold text-amber-700 text-sm">{service.rating.toFixed(1)}</span>
                <span className="text-gray-400 text-xs">({service.totalReviews} avis)</span>
              </div>
            )}

            <div className="font-display font-bold text-amber-600 text-3xl mb-1">{service.price.toLocaleString()} TND</div>
            {service.duration && <p className="text-xs text-gray-400 mb-4">par {service.duration}</p>}

            <p className="text-gray-600 text-sm leading-relaxed mb-5">{service.description}</p>

            {/* Meta info */}
            <div className="space-y-2 mb-6">
              {service.city && <div className="flex items-center gap-2 text-sm text-gray-600"><MapPin className="w-4 h-4 text-amber-400" />{service.city}{service.address ? `, ${service.address}` : ''}</div>}
              {service.capacity && <div className="flex items-center gap-2 text-sm text-gray-600"><Users className="w-4 h-4 text-amber-400" />Capacité : {service.capacity} personnes</div>}
              {service.duration && <div className="flex items-center gap-2 text-sm text-gray-600"><Clock className="w-4 h-4 text-amber-400" />Durée : {service.duration}</div>}
              {service.size && <div className="flex items-center gap-2 text-sm text-gray-600"><Check className="w-4 h-4 text-amber-400" />Taille : {service.size}</div>}
            </div>

            {service.includes && (
              <div className="bg-amber-50 rounded-xl p-4 mb-5">
                <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2">Inclus</p>
                <p className="text-sm text-gray-700">{service.includes}</p>
              </div>
            )}

            {/* Responsible */}
            {service.responsibleUser && (
              <div className="flex items-center gap-3 bg-white border border-amber-100 rounded-xl p-3 mb-5">
                <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {service.responsibleUser.name?.[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">{service.responsibleUser.name}</p>
                  <p className="text-xs text-gray-400">{service.responsibleUser.role}</p>
                </div>
              </div>
            )}

            {/* Qty + Add to cart */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-amber-50 rounded-xl px-3 py-2">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-6 h-6 flex items-center justify-center text-amber-600 font-bold hover:text-amber-800">−</button>
                <span className="w-6 text-center font-semibold text-sm">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="w-6 h-6 flex items-center justify-center text-amber-600 font-bold hover:text-amber-800">+</button>
              </div>
              <button onClick={handleAddToCart} className="flex-1 btn-gold flex items-center justify-center gap-2">
                <ShoppingCart className="w-4 h-4" /> Ajouter au panier
              </button>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
