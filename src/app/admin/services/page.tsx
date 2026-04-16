'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { servicesApi, usersApi, uploadApi } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit, Trash2, Search, Filter, X, Save, Upload,
  ImageIcon, Tag, DollarSign, MapPin, Users, Clock, Package,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { clsx } from 'clsx';

const CATEGORIES = [
  { value: 'robe', label: '👗 Robes' },
  { value: 'traditional_clothing', label: '🧵 Traditionnel' },
  { value: 'decoration', label: '🎨 Décoration' },
  { value: 'camera', label: '🎥 Caméra' },
  { value: 'juice', label: '🧃 Jus' },
  { value: 'salee', label: '🥨 Salée' },
  { value: 'hall', label: '🏛️ Salle' },
  { value: 'server', label: '🧑‍🍳 Serveurs' },
  { value: 'dj', label: '🎧 DJ' },
  { value: 'singer', label: '🎤 Chanteur' },
];

const EMPTY_FORM = {
  name: '', description: '', price: '', category: 'robe',
  capacity: '', size: '', duration: '', quantity: '',
  includes: '', city: '', address: '', responsibleUser: '',
  isAvailable: true, images: [] as string[],
};

type FormData = typeof EMPTY_FORM;

function ServiceModal({ service, onClose, responsibles }: { service?: any; onClose: () => void; responsibles: any[] }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<FormData>(service ? {
    name: service.name || '', description: service.description || '',
    price: service.price || '', category: service.category || 'robe',
    capacity: service.capacity || '', size: service.size || '',
    duration: service.duration || '', quantity: service.quantity || '',
    includes: service.includes || '', city: service.city || '',
    address: service.address || '', responsibleUser: service.responsibleUser?._id || '',
    isAvailable: service.isAvailable ?? true, images: service.images || [],
  } : EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (k: keyof FormData, v: any) => setForm(f => ({ ...f, [k]: v }));

const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
  setUploading(true);
  try {
    const res = await uploadApi.uploadImage(file);
    // Correction ici - la réponse est { data: { url } } 
    // donc l'URL est dans res.data.data.url
    const imageUrl = res.data.data?.url || res.data.url;
    console.log('Image URL reçue:', imageUrl);
    if (imageUrl) {
      set('images', [...form.images, imageUrl]);
      toast.success('Image uploadée !');
    } else {
      toast.error('URL non reçue');
    }
  } catch (error) {
    console.error('Upload error:', error);
    toast.error('Erreur upload');
  } finally { 
    setUploading(false); 
  }
};

  const removeImage = (idx: number) => set('images', form.images.filter((_, i) => i !== idx));

  const handleSave = async () => {
    if (!form.name || !form.price || !form.category) {
      toast.error('Nom, prix et catégorie sont requis'); return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        capacity: form.capacity ? Number(form.capacity) : undefined,
        quantity: form.quantity ? Number(form.quantity) : undefined,
        responsibleUser: form.responsibleUser || undefined,
      };
      if (service) {
        await servicesApi.update(service._id, payload);
        toast.success('Service mis à jour !');
      } else {
        await servicesApi.create(payload);
        toast.success('Service créé !');
      }
      qc.invalidateQueries('admin-services');
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erreur');
    } finally { setSaving(false); }
  };

  const selectedCat = CATEGORIES.find(c => c.value === form.category);
  const showCapacity = form.category === 'hall';
  const showSize = form.category === 'robe' || form.category === 'traditional_clothing';
  const showQuantity = ['juice', 'salee', 'server'].includes(form.category);
  const showDuration = ['camera', 'robe', 'dj', 'singer'].includes(form.category);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-100 bg-amber-50 flex-shrink-0">
          <h2 className="font-display font-bold text-amber-900 text-lg">
            {service ? `Modifier — ${service.name}` : 'Nouveau Service'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-amber-100 text-gray-500 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Category */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Catégorie *</label>
            <div className="grid grid-cols-5 gap-2">
              {CATEGORIES.map(c => (
                <button key={c.value} type="button" onClick={() => set('category', c.value)}
                  className={clsx('px-2 py-2 rounded-xl text-xs font-medium transition-all border',
                    form.category === c.value ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-gray-200 text-gray-600 hover:border-amber-300')}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Name + Price */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nom du service *</label>
              <input value={form.name} onChange={e => set('name', e.target.value)}
                placeholder={`Ex: ${selectedCat?.label} Premium`} className="input-gold" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Prix (TND) *</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                <input value={form.price} onChange={e => set('price', e.target.value)}
                  type="number" min="0" step="0.5" placeholder="0.00" className="input-gold pl-9" />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)}
              rows={3} placeholder="Description détaillée du service..." className="input-gold resize-none" />
          </div>

          {/* Conditional fields */}
          <div className="grid grid-cols-2 gap-4">
            {showCapacity && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Capacité (personnes)</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                  <input value={form.capacity} onChange={e => set('capacity', e.target.value)}
                    type="number" min="0" placeholder="500" className="input-gold pl-9" />
                </div>
              </div>
            )}
            {showSize && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Taille / Pointure</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                  <input value={form.size} onChange={e => set('size', e.target.value)}
                    placeholder="S, M, L, XL..." className="input-gold pl-9" />
                </div>
              </div>
            )}
            {showQuantity && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quantité disponible</label>
                <div className="relative">
                  <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                  <input value={form.quantity} onChange={e => set('quantity', e.target.value)}
                    type="number" min="0" placeholder="100" className="input-gold pl-9" />
                </div>
              </div>
            )}
            {showDuration && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Durée / Période</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                  <input value={form.duration} onChange={e => set('duration', e.target.value)}
                    placeholder="Ex: 6h, 1 jour, 1 semaine" className="input-gold pl-9" />
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ville</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                <input value={form.city} onChange={e => set('city', e.target.value)}
                  placeholder="Tunis, Sousse..." className="input-gold pl-9" />
              </div>
            </div>
          </div>

          {/* Includes */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ce qui est inclus</label>
            <textarea value={form.includes} onChange={e => set('includes', e.target.value)}
              rows={2} placeholder="Liste des éléments inclus dans ce service..." className="input-gold resize-none" />
          </div>

          {/* Responsible user */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Responsable du service</label>
            <select value={form.responsibleUser} onChange={e => set('responsibleUser', e.target.value)} className="input-gold">
              <option value="">Aucun responsable</option>
              {responsibles.map((u: any) => (
                <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
              ))}
            </select>
          </div>

          {/* Availability toggle */}
          <div className="flex items-center justify-between bg-amber-50 rounded-xl px-4 py-3">
            <div>
              <p className="font-semibold text-sm text-gray-700">Service disponible</p>
              <p className="text-xs text-gray-500">Visible et réservable par les clients</p>
            </div>
            <button type="button" onClick={() => set('isAvailable', !form.isAvailable)}
              className={clsx('w-12 h-6 rounded-full transition-colors relative', form.isAvailable ? 'bg-amber-500' : 'bg-gray-300')}>
              <div className={clsx('absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform',
                form.isAvailable ? 'translate-x-6' : 'translate-x-0.5')} />
            </button>
          </div>

          {/* Images */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Images</label>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {form.images.map((img, i) => (
                <div key={i} className="relative h-20 rounded-xl overflow-hidden group">
                  <Image src={img} alt={`img-${i}`} fill className="object-cover" />
                  <button onClick={() => removeImage(i)}
                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>
              ))}
              <label className={clsx('h-20 rounded-xl border-2 border-dashed border-amber-300 flex flex-col items-center justify-center cursor-pointer hover:bg-amber-50 transition-colors', uploading && 'opacity-60 cursor-wait')}>
                {uploading ? <div className="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                  : <><Upload className="w-4 h-4 text-amber-400 mb-1" /><span className="text-xs text-amber-500">Ajouter</span></>}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-amber-100 flex gap-3 flex-shrink-0 bg-white">
          <button onClick={onClose} className="btn-gold-outline flex-1">Annuler</button>
          <button onClick={handleSave} disabled={saving}
            className="btn-gold flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <><Save className="w-4 h-4" /> {service ? 'Mettre à jour' : 'Créer le service'}</>}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminServicesPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [modal, setModal] = useState<null | 'create' | any>(null);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery(
    ['admin-services', catFilter, page],
    () => servicesApi.getAll({ category: catFilter || undefined, page, limit: 15 }).then(r => r.data),
    { keepPreviousData: true }
  );

  const { data: responsibles = [] } = useQuery(
    'responsibles',
    () => Promise.all([
      usersApi.getDJs().then(r => r.data),
      usersApi.getSingers().then(r => r.data),
      usersApi.getAll('hall_manager').then(r => r.data),
      usersApi.getAll('juice_manager').then(r => r.data),
      usersApi.getAll('server_manager').then(r => r.data),
    ]).then(([djs, singers, halls, juices, servers]) =>
      [...djs, ...singers, ...halls, ...juices, ...servers]
    )
  );

  const deleteMutation = useMutation(
    (id: string) => servicesApi.delete(id),
    {
      onSuccess: () => { toast.success('Service supprimé'); qc.invalidateQueries('admin-services'); },
      onError: () => toast.error('Erreur de suppression'),
    }
  );

  const handleDelete = (service: any) => {
    if (!confirm(`Supprimer "${service.name}" ?`)) return;
    deleteMutation.mutate(service._id);
  };

  const services = data?.services || [];
  const filtered = search ? services.filter((s: any) => s.name.toLowerCase().includes(search.toLowerCase())) : services;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Services</h1>
          <p className="text-gray-500 text-sm">{data?.total || 0} services au total</p>
        </div>
        <button onClick={() => setModal('create')} className="btn-gold flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau service
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-amber-100 p-4 mb-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un service..." className="input-gold pl-9 py-2" />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          <button onClick={() => setCatFilter('')}
            className={clsx('px-3 py-2 rounded-xl text-xs font-medium flex-shrink-0 transition-colors',
              !catFilter ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100')}>
            Tous
          </button>
          {CATEGORIES.map(c => (
            <button key={c.value} onClick={() => setCatFilter(c.value)}
              className={clsx('px-3 py-2 rounded-xl text-xs font-medium flex-shrink-0 transition-colors',
                catFilter === c.value ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100')}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-amber-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-amber-50 border-b border-amber-100">
              <tr>
                <th className="text-left px-5 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Service</th>
                <th className="text-left px-4 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Catégorie</th>
                <th className="text-left px-4 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Prix</th>
                <th className="text-left px-4 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Responsable</th>
                <th className="text-left px-4 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Statut</th>
                <th className="text-right px-5 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-50">
              {isLoading ? Array(8).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-5 py-3"><div className="h-8 shimmer rounded" /></td></tr>
              )) : filtered.map((service: any) => (
                <motion.tr key={service._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="hover:bg-amber-50/50 transition-colors group">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 bg-amber-100">
                        {service.images?.[0]
                          ? <Image src={service.images[0]} alt={service.name} width={40} height={40} className="object-cover w-full h-full" />
                          : <div className="w-full h-full flex items-center justify-center text-lg">{CATEGORIES.find(c => c.value === service.category)?.label?.split(' ')[0]}</div>}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{service.name}</p>
                        {service.city && <p className="text-xs text-gray-400 flex items-center gap-1"><MapPin className="w-3 h-3" />{service.city}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="badge-gold">{CATEGORIES.find(c => c.value === service.category)?.label || service.category}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-display font-semibold text-amber-700">{service.price?.toLocaleString()} TND</span>
                    {service.duration && <span className="text-xs text-gray-400 block">/{service.duration}</span>}
                  </td>
                  <td className="px-4 py-3.5 text-gray-600 text-sm">
                    {service.responsibleUser?.name || <span className="text-gray-400 italic">Aucun</span>}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={service.isAvailable ? 'badge-green' : 'badge-gray'}>
                      {service.isAvailable ? 'Disponible' : 'Indisponible'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setModal(service)}
                        className="p-2 rounded-lg bg-amber-100 text-amber-600 hover:bg-amber-200 transition-colors">
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(service)}
                        className="p-2 rounded-lg bg-red-100 text-red-500 hover:bg-red-200 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {!isLoading && filtered.length === 0 && (
                <tr><td colSpan={6} className="py-16 text-center">
                  <div className="text-4xl mb-2">🔍</div>
                  <p className="text-gray-400 text-sm">Aucun service trouvé</p>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="px-5 py-4 border-t border-amber-100 flex items-center justify-between">
            <p className="text-sm text-gray-500">Page {page} sur {data.totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-amber-200 text-amber-700 text-sm disabled:opacity-40 hover:bg-amber-50 transition-colors">← Préc</button>
              <button onClick={() => setPage(p => Math.min(data.totalPages, p + 1))} disabled={page === data.totalPages}
                className="px-3 py-1.5 rounded-lg border border-amber-200 text-amber-700 text-sm disabled:opacity-40 hover:bg-amber-50 transition-colors">Suiv →</button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <ServiceModal
            service={modal === 'create' ? undefined : modal}
            onClose={() => setModal(null)}
            responsibles={responsibles as any[]}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
