'use client';
import { useState } from 'react';
import { useAuthStore } from '@/store';
import { usersApi } from '@/lib/api';
import { useMutation } from 'react-query';
import { motion } from 'framer-motion';
import { Settings, User, Lock, Bell, Globe, Save, Eye, EyeOff, Shield } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [showPass, setShowPass] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');

  const profileForm = useForm({
    defaultValues: { name: user?.name || '', phone: user?.phone || '' },
  });

  const passwordForm = useForm<{ currentPassword: string; newPassword: string; confirmPassword: string }>();

  const profileMutation = useMutation(
    (data: any) => usersApi.update(user!._id, data),
    {
      onSuccess: (res) => { updateUser(res.data); toast.success('Profil administrateur mis à jour !'); },
      onError: () => toast.error('Erreur lors de la mise à jour'),
    }
  );

  const passwordMutation = useMutation(
    (data: any) => usersApi.update(user!._id, { password: data.newPassword }),
    {
      onSuccess: () => { toast.success('Mot de passe mis à jour !'); passwordForm.reset(); },
      onError: () => toast.error('Erreur lors du changement de mot de passe'),
    }
  );

  const handlePasswordSubmit = (data: any) => {
    if (data.newPassword !== data.confirmPassword) { toast.error('Les mots de passe ne correspondent pas'); return; }
    if (data.newPassword.length < 6) { toast.error('Minimum 6 caractères'); return; }
    passwordMutation.mutate(data);
  };

  const TABS = [
    { key: 'profile', label: 'Profil', icon: User },
    { key: 'security', label: 'Sécurité', icon: Lock },
    { key: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-amber-900">Paramètres</h1>
        <p className="text-gray-500 text-sm">Configuration de votre compte administrateur</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar tabs */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-amber-100 p-3 space-y-1">
            {TABS.map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === tab.key ? 'bg-amber-500 text-white shadow-md shadow-amber-200' : 'text-gray-600 hover:bg-amber-50 hover:text-amber-700'}`}>
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Admin badge */}
          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center">
            <div className="w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-2">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <p className="font-semibold text-amber-900 text-sm">{user?.name}</p>
            <div className="flex items-center justify-center gap-1 mt-1">
              <Shield className="w-3.5 h-3.5 text-amber-600" />
              <span className="badge-red text-xs">Administrateur</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-amber-100 p-6">
              <h2 className="font-display font-semibold text-amber-900 text-lg mb-5 flex items-center gap-2">
                <User className="w-5 h-5 text-amber-500" /> Informations du profil
              </h2>
              <form onSubmit={profileForm.handleSubmit(d => profileMutation.mutate(d))} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nom complet</label>
                    <input {...profileForm.register('name', { required: true })} className="input-gold" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Téléphone</label>
                    <input {...profileForm.register('phone')} placeholder="+216..." className="input-gold" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                  <input value={user?.email} disabled className="input-gold bg-gray-50 text-gray-400 cursor-not-allowed" />
                  <p className="text-xs text-gray-400 mt-1">L'email ne peut pas être modifié</p>
                </div>
                <button type="submit" disabled={profileMutation.isLoading}
                  className="btn-gold flex items-center gap-2 disabled:opacity-60">
                  {profileMutation.isLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Enregistrer</>}
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-amber-100 p-6">
              <h2 className="font-display font-semibold text-amber-900 text-lg mb-5 flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-500" /> Sécurité du compte
              </h2>
              <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nouveau mot de passe</label>
                  <div className="relative">
                    <input {...passwordForm.register('newPassword', { required: true, minLength: 6 })}
                      type={showPass ? 'text' : 'password'} placeholder="••••••••" className="input-gold pr-10" />
                    <button type="button" onClick={() => setShowPass(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-amber-500">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirmer le nouveau mot de passe</label>
                  <input {...passwordForm.register('confirmPassword', { required: true })}
                    type="password" placeholder="••••••••" className="input-gold" />
                </div>
                <div className="bg-amber-50 rounded-xl p-4">
                  <p className="text-xs font-semibold text-amber-800 mb-1">Conseils de sécurité</p>
                  <ul className="text-xs text-amber-700 space-y-1 list-disc list-inside">
                    <li>Minimum 8 caractères recommandés</li>
                    <li>Mélangez lettres majuscules, minuscules et chiffres</li>
                    <li>Évitez les informations personnelles</li>
                  </ul>
                </div>
                <button type="submit" disabled={passwordMutation.isLoading}
                  className="btn-gold flex items-center gap-2 disabled:opacity-60">
                  {passwordMutation.isLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Changer le mot de passe</>}
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-amber-100 p-6">
              <h2 className="font-display font-semibold text-amber-900 text-lg mb-5 flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-500" /> Préférences de notifications
              </h2>
              <div className="space-y-4">
                {[
                  { label: 'Nouvelle réservation', desc: 'Recevoir un email à chaque nouvelle réservation', defaultVal: true },
                  { label: 'Réservation confirmée', desc: 'Notification quand une réservation est confirmée', defaultVal: true },
                  { label: 'Réservation annulée', desc: 'Alerte en cas d\'annulation', defaultVal: true },
                  { label: 'Nouvel utilisateur inscrit', desc: 'Email à chaque nouvelle inscription client', defaultVal: false },
                  { label: 'Rapport hebdomadaire', desc: 'Résumé des performances chaque lundi', defaultVal: true },
                ].map((notif, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-amber-100 last:border-0">
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{notif.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{notif.desc}</p>
                    </div>
                    <NotifToggle defaultValue={notif.defaultVal} />
                  </div>
                ))}
              </div>
              <button onClick={() => toast.success('Préférences sauvegardées !')}
                className="btn-gold flex items-center gap-2 mt-5">
                <Save className="w-4 h-4" /> Sauvegarder les préférences
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function NotifToggle({ defaultValue }: { defaultValue: boolean }) {
  const [on, setOn] = useState(defaultValue);
  return (
    <button onClick={() => setOn(v => !v)}
      className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${on ? 'bg-amber-500' : 'bg-gray-200'}`}>
      <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  );
}
