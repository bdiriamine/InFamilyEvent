'use client';
import { useState } from 'react';
import { useQuery } from 'react-query';
import PublicLayout from '@/components/layout/PublicLayout';
import { servicesApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { Search, Filter, Star, ShoppingCart, MapPin } from 'lucide-react';
import { useCartStore } from '@/store';
import toast from 'react-hot-toast';
import Image from 'next/image';
import Link from 'next/link';
import { clsx } from 'clsx';

const CATEGORIES = [
  { value: '', label: '✨ Tous', emoji: '✨' },
  { value: 'robe', label: '👗 Robes', emoji: '👗' },
  { value: 'traditional_clothing', label: '🧵 Traditionnel', emoji: '🧵' },
  { value: 'decoration', label: '🎨 Décoration', emoji: '🎨' },
  { value: 'camera', label: '🎥 Caméra', emoji: '🎥' },
  { value: 'juice', label: '🧃 Jus', emoji: '🧃' },
  { value: 'salee', label: '🥨 Salée', emoji: '🥨' },
  { value: 'hall', label: '🏛️ Salles', emoji: '🏛️' },
  { value: 'server', label: '🧑‍🍳 Serveurs', emoji: '🧑‍🍳' },
  { value: 'dj', label: '🎧 DJs', emoji: '🎧' },
  { value: 'singer', label: '🎤 Chanteurs', emoji: '🎤' },
];

function ServiceCard({ service }: { service: any }) {
  const { addItem } = useCartStore();

  const handleAddToCart = () => {
    addItem({
      serviceId: service._id,
      name: service.name,
      price: service.price,
      quantity: 1,
      image: service.images?.[0],
      category: service.category,
    });
    toast.success(`${service.name} ajouté au panier !`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="service-card group"
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden">
        {service.images?.[0] ? (
          <Image src={service.images[0]} alt={service.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center text-5xl">
            {CATEGORIES.find(c => c.value === service.category)?.emoji || '🎉'}
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className="badge-gold text-xs">{CATEGORIES.find(c => c.value === service.category)?.label || service.category}</span>
        </div>
        {service.city && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/50 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
            <MapPin className="w-3 h-3" /> {service.city}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-display font-semibold text-amber-900 text-lg leading-snug mb-1 line-clamp-1">{service.name}</h3>
        <p className="text-gray-500 text-sm line-clamp-2 mb-3">{service.description}</p>

        {/* Rating */}
        {service.rating > 0 && (
          <div className="flex items-center gap-1 mb-3">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-semibold text-amber-700">{service.rating.toFixed(1)}</span>
            <span className="text-xs text-gray-400">({service.totalReviews})</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-amber-100">
          <div>
            <span className="font-display font-bold text-amber-600 text-xl">{service.price.toLocaleString()} TND</span>
            {service.duration && <span className="text-xs text-gray-400 block">/{service.duration}</span>}
          </div>
          <div className="flex gap-2">
            <Link href={`/services/${service._id}`} className="btn-gold-outline text-xs px-3 py-2">
              Détails
            </Link>
            <button onClick={handleAddToCart} className="btn-gold text-xs px-3 py-2 flex items-center gap-1">
              <ShoppingCart className="w-3.5 h-3.5" /> Ajouter
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ServiceCardSkeleton() {
  return (
    <div className="service-card">
      <div className="h-52 shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-5 shimmer rounded" />
        <div className="h-4 shimmer rounded w-3/4" />
        <div className="h-8 shimmer rounded" />
      </div>
    </div>
  );
}

export default function ServicesPage() {
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery(
    ['services', category, page],
    () => servicesApi.getAll({ category: category || undefined, page, limit: 12 }).then(r => r.data),
    { keepPreviousData: true }
  );

  const services = data?.services || [];
  const filtered = search
    ? services.filter((s: any) => s.name.toLowerCase().includes(search.toLowerCase()))
    : services;

  return (
    <PublicLayout>
      {/* Header */}
      <section className="bg-gradient-to-br from-amber-900 to-amber-700 pt-28 pb-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            Nos Services
          </motion.h1>
          <p className="text-amber-200 text-lg mb-8">Tout ce qu'il vous faut pour un événement parfait</p>

          {/* Search */}
          <div className="relative max-w-lg mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400" />
            <input
              type="text"
              placeholder="Rechercher un service..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm"
            />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category filters */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-8 scrollbar-hide">
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              onClick={() => { setCategory(cat.value); setPage(1); }}
              className={clsx(
                'flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                category === cat.value
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-200'
                  : 'bg-white text-gray-600 border border-amber-200 hover:border-amber-400 hover:text-amber-600'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600 text-sm">
            <span className="font-semibold text-amber-700">{data?.total || 0}</span> services disponibles
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Filter className="w-4 h-4" /> Trier par pertinence
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading
            ? Array(8).fill(0).map((_, i) => <ServiceCardSkeleton key={i} />)
            : filtered.map((service: any) => <ServiceCard key={service._id} service={service} />)
          }
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            {Array.from({ length: data.totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={clsx(
                  'w-10 h-10 rounded-xl font-medium text-sm transition-colors',
                  page === i + 1 ? 'bg-amber-500 text-white' : 'bg-white text-gray-600 border border-amber-200 hover:border-amber-400'
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-display text-xl text-amber-900 font-semibold mb-2">Aucun service trouvé</h3>
            <p className="text-gray-500">Essayez une autre catégorie ou modifiez votre recherche</p>
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
