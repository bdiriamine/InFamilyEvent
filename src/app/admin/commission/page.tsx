'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { commissionApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { Percent, Save, Lock, Info, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const CATEGORIES = [
  { key: 'robe',                emoji: '👗', label: 'Robes & Tenues',         locked: false },
  { key: 'traditional_clothing',emoji: '🧵', label: 'Vêtements Traditionnels', locked: false },
  { key: 'decoration',          emoji: '🎨', label: 'Décoration',             locked: false },
  { key: 'camera',              emoji: '🎥', label: 'Packs Caméra',           locked: true  }, // always 0
  { key: 'juice',               emoji: '🧃', label: 'Jus & Boissons',         locked: false },
  { key: 'salee',               emoji: '🥨', label: 'Salées Tunisiennes',     locked: false },
  { key: 'hall',                emoji: '🏛️', label: 'Salles des Fêtes',       locked: false },
  { key: 'server',              emoji: '🧑‍🍳', label: 'Serveurs',              locked: false },
  { key: 'dj',                  emoji: '🎧', label: 'DJs',                    locked: false },
  { key: 'singer',              emoji: '🎤', label: 'Chanteurs',              locked: false },
];

const MAX = 7;

function CommissionSlider({
  category,
  value,
  locked,
  onChange,
}: {
  category: typeof CATEGORIES[0];
  value: number;
  locked: boolean;
  onChange: (key: string, val: number) => void;
}) {
  const pct = locked ? 0 : value;
  const color =
    pct === 0 ? 'text-gray-400' : pct <= 3 ? 'text-green-600' : pct <= 5 ? 'text-amber-600' : 'text-red-500';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={clsx(
        'bg-white rounded-2xl border p-5 transition-all',
        locked ? 'border-gray-200 opacity-70' : 'border-amber-100 hover:border-amber-300',
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{category.emoji}</span>
          <div>
            <p className="font-semibold text-gray-800 text-sm">{category.label}</p>
            {locked && (
              <span className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                <Lock className="w-3 h-3" /> Commission fixée à 0%
              </span>
            )}
          </div>
        </div>
        <div className={`font-display font-bold text-2xl ${color}`}>
          {pct}%
        </div>
      </div>

      {locked ? (
        <div className="h-2 bg-gray-100 rounded-full">
          <div className="h-2 bg-gray-300 rounded-full w-0" />
        </div>
      ) : (
        <div className="space-y-2">
          <input
            type="range"
            min={0}
            max={MAX}
            step={0.5}
            value={pct}
            onChange={(e) => onChange(category.key, parseFloat(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #f59e0b ${(pct / MAX) * 100}%, #fde68a ${(pct / MAX) * 100}%)`,
            }}
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>0%</span>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((v) => (
                <button
                  key={v}
                  onClick={() => onChange(category.key, v)}
                  className={clsx(
                    'w-5 h-5 rounded text-xs font-medium transition-colors',
                    pct === v ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100',
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
            <span>7%</span>
          </div>
        </div>
      )}

      {/* Impact label */}
      {!locked && (
        <div className={clsx('mt-3 text-xs rounded-lg px-3 py-1.5 flex items-center gap-1',
          pct === 0 ? 'bg-gray-50 text-gray-500' :
          pct <= 2 ? 'bg-green-50 text-green-700' :
          pct <= 5 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-600')}>
          <Info className="w-3 h-3 flex-shrink-0" />
          {pct === 0
            ? 'Aucune commission appliquée sur ce service'
            : `Sur une réservation de 1 000 TND → commission de ${(1000 * pct / 100).toFixed(0)} TND`}
        </div>
      )}
    </motion.div>
  );
}

export default function AdminCommissionPage() {
  const qc = useQueryClient();
  const [rates, setRates] = useState<Record<string, number>>({});
  const [hasChanges, setHasChanges] = useState(false);

  const { data: savedRates, isLoading } = useQuery(
    'commission-rates',
    () => commissionApi.getRates().then((r) => r.data),
    {
      onSuccess: (data) => {
        setRates(data);
        setHasChanges(false);
      },
    },
  );

  const saveMutation = useMutation(
    (updates: Record<string, number>) => commissionApi.updateRates(updates),
    {
      onSuccess: (res) => {
        qc.invalidateQueries('commission-rates');
        setHasChanges(false);
        toast.success('Commissions mises à jour avec succès !');
      },
      onError: (err: any) => {
        toast.error(err?.response?.data?.message || 'Erreur lors de la sauvegarde');
      },
    },
  );

  const handleChange = (key: string, val: number) => {
    if (key === 'camera') return; // locked
    setRates((prev) => ({ ...prev, [key]: val }));
    setHasChanges(true);
  };

  const handleSave = () => {
    // Don't send camera in the payload
    const { camera, ...toSave } = rates;
    saveMutation.mutate(toSave);
  };

  const handleReset = () => {
    if (savedRates) {
      setRates(savedRates);
      setHasChanges(false);
    }
  };

  const totalAvgRate =
    CATEGORIES.filter((c) => !c.locked).reduce((sum, c) => sum + (rates[c.key] ?? 0), 0) /
    Math.max(CATEGORIES.filter((c) => !c.locked).length, 1);

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900 flex items-center gap-2">
            <Percent className="w-6 h-6 text-amber-500" />
            Gestion des Commissions
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Définissez le taux de commission (0 – 7%) appliqué à chaque catégorie de service.
          </p>
        </div>
        <div className="flex gap-2">
          {hasChanges && (
            <button onClick={handleReset} className="btn-gold-outline text-sm px-4 py-2">
              Annuler
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!hasChanges || saveMutation.isLoading}
            className="btn-gold flex items-center gap-2 disabled:opacity-50"
          >
            {saveMutation.isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Enregistrer
          </button>
        </div>
      </div>

      {/* Info banners */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
          <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800 text-sm">Comment fonctionne la commission</p>
            <p className="text-amber-700 text-xs mt-1">
              La commission est ajoutée au prix de base du service. Le client paye : prix de base + commission.
              Elle est détaillée sur la facture PDF. Aucune TVA n'est appliquée.
            </p>
          </div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex gap-3">
          <Lock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-blue-800 text-sm">Service Caméra — Commission 0% fixe</p>
            <p className="text-blue-700 text-xs mt-1">
              Le service Caméra est exempté de commission selon la politique commerciale.
              Ce taux ne peut pas être modifié.
            </p>
          </div>
        </div>
      </div>

      {/* Avg rate indicator */}
      <div className="bg-white rounded-2xl border border-amber-100 p-4 mb-6 flex items-center gap-4">
        <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center flex-shrink-0">
          <Percent className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-500">Taux moyen (hors Caméra)</p>
          <p className="font-display font-bold text-2xl text-amber-900">{totalAvgRate.toFixed(1)}%</p>
        </div>
        <div className="text-right text-sm text-gray-500">
          <p>{CATEGORIES.filter((c) => !c.locked && (rates[c.key] ?? 0) === 0).length} service(s) à 0%</p>
          <p>{CATEGORIES.filter((c) => !c.locked && (rates[c.key] ?? 0) > 0).length} service(s) avec commission</p>
        </div>
      </div>

      {/* Rate cards */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {Array(10).fill(0).map((_, i) => (
            <div key={i} className="h-32 shimmer rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {CATEGORIES.map((cat) => (
            <CommissionSlider
              key={cat.key}
              category={cat}
              value={rates[cat.key] ?? 0}
              locked={cat.locked}
              onChange={handleChange}
            />
          ))}
        </div>
      )}

      {/* Unsaved changes indicator */}
      {hasChanges && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 right-6 bg-amber-900 text-white rounded-2xl px-5 py-3 shadow-xl flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-amber-400" />
          <span className="text-sm font-medium">Modifications non sauvegardées</span>
          <button onClick={handleSave} disabled={saveMutation.isLoading}
            className="ml-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-1.5 rounded-xl transition-colors disabled:opacity-60 flex items-center gap-1">
            <Save className="w-3.5 h-3.5" /> Sauvegarder
          </button>
        </motion.div>
      )}
    </div>
  );
}
