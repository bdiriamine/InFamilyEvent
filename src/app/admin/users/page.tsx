'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { usersApi } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit, Trash2, Search, X, Save, User, Mail, Phone,
  Lock, Shield, CheckCircle, XCircle, ToggleLeft, ToggleRight, Eye, EyeOff,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const ROLES = [
  { value: 'client', label: 'Client', color: 'badge-blue', desc: 'Peut réserver des services' },
  { value: 'admin', label: 'Administrateur', color: 'badge-red', desc: 'Accès total à la plateforme' },
  { value: 'manager', label: 'Manager', color: 'badge-gold', desc: 'Gestion générale' },
  { value: 'hall_manager', label: 'Gérant Salle', color: 'badge-green', desc: 'Valide disponibilité des salles' },
  { value: 'juice_manager', label: 'Gérant Jus', color: 'badge-green', desc: 'Valide commandes jus' },
  { value: 'server_manager', label: 'Gérant Serveurs', color: 'badge-green', desc: 'Valide packs serveurs' },
  { value: 'dj', label: 'DJ', color: 'badge-gold', desc: 'Définit ses dispos et accepte réservations' },
  { value: 'singer', label: 'Chanteur', color: 'badge-gold', desc: 'Définit ses dispos et accepte réservations' },
];

const EMPTY_FORM = { name: '', email: '', phone: '', password: '', role: 'client', bio: '', speciality: '', price: '' };

function UserModal({ user, onClose }: { user?: any; onClose: () => void }) {
  const qc = useQueryClient();
  const isEdit = !!user;
  const [form, setForm] = useState(user ? {
    name: user.name || '', email: user.email || '', phone: user.phone || '',
    password: '', role: user.role || 'client', bio: user.bio || '',
    speciality: user.speciality || '', price: user.price || '',
  } : EMPTY_FORM);
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.name || !form.email) { toast.error('Nom et email requis'); return; }
    if (!isEdit && !form.password) { toast.error('Mot de passe requis pour la création'); return; }
    setSaving(true);
    try {
      const payload: any = { name: form.name, email: form.email, phone: form.phone, role: form.role, bio: form.bio, speciality: form.speciality };
      if (form.price) payload.price = Number(form.price);
      if (!isEdit) payload.password = form.password;
      if (isEdit && form.password) payload.password = form.password;

      if (isEdit) await usersApi.update(user._id, payload);
      else await usersApi.create(payload);

      toast.success(isEdit ? 'Utilisateur mis à jour !' : 'Utilisateur créé !');
      qc.invalidateQueries('admin-users');
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erreur');
    } finally { setSaving(false); }
  };

  const selectedRole = ROLES.find(r => r.value === form.role);
  const showPro = ['dj', 'singer', 'hall_manager', 'juice_manager', 'server_manager'].includes(form.role);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">

        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-100 bg-amber-50 flex-shrink-0">
          <h2 className="font-display font-bold text-amber-900 text-lg">
            {isEdit ? `Modifier — ${user.name}` : 'Nouvel Utilisateur'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-amber-100 text-gray-500"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {/* Role selector */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Rôle *</label>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map(r => (
                <button key={r.value} type="button" onClick={() => set('role', r.value)}
                  className={clsx('text-left p-3 rounded-xl border-2 transition-all',
                    form.role === r.value ? 'border-amber-500 bg-amber-50' : 'border-gray-200 hover:border-amber-300')}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={clsx('badge text-xs', r.color)}>{r.label}</span>
                    {form.role === r.value && <CheckCircle className="w-3.5 h-3.5 text-amber-500 ml-auto" />}
                  </div>
                  <p className="text-xs text-gray-400">{r.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Base info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nom complet *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Nom..." className="input-gold pl-9" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Téléphone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+216..." className="input-gold pl-9" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
              <input value={form.email} onChange={e => set('email', e.target.value)}
                type="email" placeholder="email@example.com" className="input-gold pl-9" disabled={isEdit} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              {isEdit ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe *'}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
              <input value={form.password} onChange={e => set('password', e.target.value)}
                type={showPass ? 'text' : 'password'} placeholder="••••••••" className="input-gold pl-9 pr-10" />
              <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-amber-500">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Professional fields for providers */}
          {showPro && (
            <div className="bg-amber-50 rounded-2xl p-4 space-y-3">
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Informations professionnelles</p>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Bio / Présentation</label>
                <textarea value={form.bio} onChange={e => set('bio', e.target.value)}
                  rows={2} placeholder="Description du prestataire..." className="input-gold resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Spécialité</label>
                  <input value={form.speciality} onChange={e => set('speciality', e.target.value)}
                    placeholder="Ex: DJ Mariage, Oriental..." className="input-gold" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tarif (TND)</label>
                  <input value={form.price} onChange={e => set('price', e.target.value)}
                    type="number" min="0" placeholder="0" className="input-gold" />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-amber-100 flex gap-3 flex-shrink-0 bg-white">
          <button onClick={onClose} className="btn-gold-outline flex-1">Annuler</button>
          <button onClick={handleSave} disabled={saving}
            className="btn-gold flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <><Save className="w-4 h-4" />{isEdit ? 'Mettre à jour' : 'Créer'}</>}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

const ROLE_FILTER_OPTIONS = [
  { value: '', label: 'Tous les rôles' },
  ...ROLES,
];

export default function AdminUsersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [modal, setModal] = useState<null | 'create' | any>(null);

  const { data: users = [], isLoading } = useQuery(
    ['admin-users', roleFilter],
    () => usersApi.getAll(roleFilter || undefined).then(r => r.data),
    { keepPreviousData: true }
  );

  const toggleMutation = useMutation(
    ({ id, active }: { id: string; active: boolean }) =>
      active ? usersApi.deactivate(id) : usersApi.activate(id),
    {
      onSuccess: () => { toast.success('Statut mis à jour'); qc.invalidateQueries('admin-users'); },
      onError: () => toast.error('Erreur'),
    }
  );

  const filtered = search
    ? (users as any[]).filter((u: any) =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase()))
    : users as any[];

  const getRoleBadge = (role: string) => ROLES.find(r => r.value === role) || { label: role, color: 'badge-gray' };

  // Stats
  const roleStats = ROLES.reduce((acc, r) => {
    acc[r.value] = (users as any[]).filter((u: any) => u.role === r.value).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Utilisateurs</h1>
          <p className="text-gray-500 text-sm">{(users as any[]).length} utilisateurs enregistrés</p>
        </div>
        <button onClick={() => setModal('create')} className="btn-gold flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvel utilisateur
        </button>
      </div>

      {/* Role stats cards */}
      <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 mb-5">
        {ROLES.map(r => (
          <button key={r.value} onClick={() => setRoleFilter(roleFilter === r.value ? '' : r.value)}
            className={clsx('bg-white rounded-xl border p-3 text-center transition-all hover:shadow-sm',
              roleFilter === r.value ? 'border-amber-400 bg-amber-50' : 'border-amber-100')}>
            <p className="font-display font-bold text-amber-900 text-xl">{roleStats[r.value] || 0}</p>
            <p className="text-xs text-gray-500 truncate">{r.label}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-amber-100 p-4 mb-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou email..." className="input-gold pl-9 py-2" />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="input-gold py-2 sm:w-52">
          {ROLE_FILTER_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-amber-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-amber-50 border-b border-amber-100">
              <tr>
                <th className="text-left px-5 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Utilisateur</th>
                <th className="text-left px-4 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Rôle</th>
                <th className="text-left px-4 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Contact</th>
                <th className="text-left px-4 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Spécialité</th>
                <th className="text-left px-4 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Statut</th>
                <th className="text-right px-5 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-50">
              {isLoading ? Array(8).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-5 py-3"><div className="h-8 shimmer rounded" /></td></tr>
              )) : filtered.map((user: any) => {
                const roleBadge = getRoleBadge(user.role);
                return (
                  <motion.tr key={user._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="hover:bg-amber-50/50 transition-colors group">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {user.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={clsx('badge', roleBadge.color)}>{roleBadge.label}</span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-600">
                      {user.phone || <span className="text-gray-300 italic text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-gray-600 text-xs">
                      {user.speciality || <span className="text-gray-300 italic">—</span>}
                      {user.price ? <span className="block text-amber-600 font-semibold">{user.price} TND</span> : null}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={user.isActive ? 'badge-green' : 'badge-red'}>
                        {user.isActive ? 'Actif' : 'Désactivé'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setModal(user)}
                          className="p-2 rounded-lg bg-amber-100 text-amber-600 hover:bg-amber-200 transition-colors" title="Modifier">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => toggleMutation.mutate({ id: user._id, active: user.isActive })}
                          className={clsx('p-2 rounded-lg transition-colors', user.isActive ? 'bg-orange-100 text-orange-500 hover:bg-orange-200' : 'bg-green-100 text-green-500 hover:bg-green-200')}
                          title={user.isActive ? 'Désactiver' : 'Activer'}>
                          {user.isActive ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
              {!isLoading && filtered.length === 0 && (
                <tr><td colSpan={6} className="py-16 text-center">
                  <div className="text-4xl mb-2">👥</div>
                  <p className="text-gray-400 text-sm">Aucun utilisateur trouvé</p>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {modal && <UserModal user={modal === 'create' ? undefined : modal} onClose={() => setModal(null)} />}
      </AnimatePresence>
    </div>
  );
}
