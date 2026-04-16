'use client';
import { useState } from 'react';
import { useAuthStore } from '@/store';
import { usersApi } from '@/lib/api';
import { useMutation } from 'react-query';
import { Mic2, Save, Star, Music } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function SingerProfilePage() {
  const { user, updateUser } = useAuthStore();
  const { register, handleSubmit } = useForm({
    defaultValues: { bio: user?.bio || '', speciality: user?.speciality || '', price: user?.price || '' },
  });

  const mutation = useMutation(
    (data: any) => usersApi.update(user!._id, { ...data, price: Number(data.price) }),
    {
      onSuccess: (res) => { updateUser(res.data); toast.success('Profil mis à jour !'); },
      onError: () => toast.error('Erreur lors de la mise à jour'),
    }
  );

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6 flex items-center gap-3">
        <Mic2 className="w-6 h-6 text-amber-500" />
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Mon Profil Artiste</h1>
          <p className="text-gray-500 text-sm">Informations visibles par les clients</p>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden">
        {/* Profile header */}
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-white text-3xl font-display font-bold mx-auto mb-3">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <h2 className="font-display font-bold text-white text-xl">{user?.name}</h2>
          <div className="flex items-center justify-center gap-1 mt-2">
            {[1,2,3,4,5].map(s => (
              <Star key={s} className={`w-4 h-4 ${s <= Math.round(user?.rating || 0) ? 'fill-amber-200 text-amber-200' : 'text-white/30'}`} />
            ))}
            {user?.rating ? <span className="text-amber-100 text-sm ml-1">{user.rating.toFixed(1)}</span> : <span className="text-amber-100/60 text-xs ml-1">Pas encore d'avis</span>}
          </div>
        </div>

        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Spécialité musicale</label>
            <div className="relative">
              <Music className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
              <input {...register('speciality')} placeholder="Ex: Musique orientale, Chants traditionnels tunisiens..." className="input-gold pl-9" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tarif de prestation (TND)</label>
            <input {...register('price')} type="number" min="0" placeholder="Ex: 500" className="input-gold" />
            <p className="text-xs text-gray-400 mt-1">Prix pour une soirée standard</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Biographie / Présentation</label>
            <textarea {...register('bio')} rows={4} placeholder="Parlez de vous, votre style, vos expériences..." className="input-gold resize-none" />
          </div>

          <button type="submit" disabled={mutation.isLoading}
            className="btn-gold w-full flex items-center justify-center gap-2 disabled:opacity-60">
            {mutation.isLoading
              ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <><Save className="w-4 h-4" /> Enregistrer le profil</>}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
