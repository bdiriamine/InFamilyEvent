'use client';
import { useState } from 'react';
import { useQuery } from 'react-query';
import PublicLayout from '@/components/layout/PublicLayout';
import { useAuthStore } from '@/store';
import { usersApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Edit, Save, X, Calendar } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset } = useForm({ defaultValues: { name: user?.name, phone: user?.phone } });

  const onSubmit = async (data: any) => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await usersApi.update(user._id, data);
      updateUser(res.data);
      toast.success('Profil mis à jour !');
      setEditing(false);
    } catch { toast.error('Erreur lors de la mise à jour'); }
    finally { setLoading(false); }
  };

  const ROLE_LABELS: Record<string, string> = {
    admin: 'Administrateur', client: 'Client', dj: 'DJ', singer: 'Chanteur',
    hall_manager: 'Gérant de salle', juice_manager: 'Gérant jus', server_manager: 'Gérant serveurs', manager: 'Manager',
  };

  return (
    <PublicLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <h1 className="font-display text-3xl font-bold text-amber-900 mb-8">Mon Profil</h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-white text-3xl font-display font-bold mx-auto mb-3">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <h2 className="font-display font-bold text-white text-xl">{user?.name}</h2>
            <span className="inline-block mt-1 bg-white/20 text-white text-xs px-3 py-1 rounded-full font-medium">
              {ROLE_LABELS[user?.role || ''] || user?.role}
            </span>
          </div>

          {/* Info */}
          <div className="p-8">
            {!editing ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl">
                  <User className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="text-xs text-gray-500">Nom complet</p>
                    <p className="font-medium text-gray-800">{user?.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl">
                  <Mail className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="font-medium text-gray-800">{user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl">
                  <Phone className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="text-xs text-gray-500">Téléphone</p>
                    <p className="font-medium text-gray-800">{user?.phone || 'Non renseigné'}</p>
                  </div>
                </div>
                <button onClick={() => setEditing(true)} className="btn-gold w-full flex items-center justify-center gap-2 mt-2">
                  <Edit className="w-4 h-4" /> Modifier le profil
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom complet</label>
                  <input {...register('name', { required: true })} className="input-gold" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Téléphone</label>
                  <input {...register('phone')} placeholder="+216 XX XXX XXX" className="input-gold" />
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={loading} className="flex-1 btn-gold flex items-center justify-center gap-2">
                    {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Enregistrer</>}
                  </button>
                  <button type="button" onClick={() => { reset(); setEditing(false); }} className="flex-1 btn-gold-outline flex items-center justify-center gap-2">
                    <X className="w-4 h-4" /> Annuler
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </PublicLayout>
  );
}
