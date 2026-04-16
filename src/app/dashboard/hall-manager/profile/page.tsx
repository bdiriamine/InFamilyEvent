'use client';
import { useAuthStore } from '@/store';
import { usersApi } from '@/lib/api';
import { useMutation } from 'react-query';
import { Building2, Save, MapPin, Users } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function HallManagerProfilePage() {
  const { user, updateUser } = useAuthStore();
  const { register, handleSubmit } = useForm({
    defaultValues: { bio: user?.bio || '', speciality: user?.speciality || '' },
  });

  const mutation = useMutation(
    (data: any) => usersApi.update(user!._id, data),
    {
      onSuccess: (res) => { updateUser(res.data); toast.success('Profil mis à jour !'); },
      onError: () => toast.error('Erreur lors de la mise à jour'),
    }
  );

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6 flex items-center gap-3">
        <Building2 className="w-6 h-6 text-amber-500" />
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Ma Salle</h1>
          <p className="text-gray-500 text-sm">Informations de votre salle des fêtes</p>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-amber-700 to-amber-500 p-8 text-center">
          <div className="text-5xl mb-3">🏛️</div>
          <h2 className="font-display font-bold text-white text-xl">{user?.name}</h2>
          <p className="text-amber-200 text-sm mt-1">Gérant de salle</p>
        </div>

        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Emplacement / Ville</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
              <input {...register('speciality')} placeholder="Ex: Tunis, Sousse, Sfax..." className="input-gold pl-9" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description de la salle</label>
            <textarea {...register('bio')} rows={4}
              placeholder="Capacité, équipements, services inclus, type de décoration, parking..." className="input-gold resize-none" />
          </div>

          <div className="bg-amber-50 rounded-xl p-4 flex items-start gap-3">
            <Users className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-800">Conseil</p>
              <p className="text-xs text-amber-700 mt-1">
                Pour modifier la capacité et les images de votre salle, contactez l'administrateur. Il mettra à jour la fiche service directement.
              </p>
            </div>
          </div>

          <button type="submit" disabled={mutation.isLoading}
            className="btn-gold w-full flex items-center justify-center gap-2 disabled:opacity-60">
            {mutation.isLoading
              ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <><Save className="w-4 h-4" /> Enregistrer</>}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
