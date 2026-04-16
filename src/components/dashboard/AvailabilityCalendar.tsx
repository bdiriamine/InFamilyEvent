'use client';
import { useState } from 'react';
import { useMutation } from 'react-query';
import { usersApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, isPast, addMonths, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Save, CheckCircle } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export default function AvailabilityCalendar() {
  const { user, updateUser } = useAuthStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selected, setSelected] = useState<Date[]>(
    (user?.availableDates || []).map(d => new Date(d))
  );
  const [saving, setSaving] = useState(false);

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  // Pad start
  const startPad = (startOfMonth(currentMonth).getDay() + 6) % 7;

  const toggleDay = (day: Date) => {
    if (isPast(day) && !isToday(day)) return;
    const idx = selected.findIndex(d => isSameDay(d, day));
    if (idx >= 0) setSelected(prev => prev.filter((_, i) => i !== idx));
    else setSelected(prev => [...prev, day]);
  };

  const isSelected = (day: Date) => selected.some(d => isSameDay(d, day));

  const handleSave = async () => {
    setSaving(true);
    try {
      const dates = selected.map(d => format(d, 'yyyy-MM-dd'));
      await usersApi.updateAvailability(dates);
      updateUser({ availableDates: dates });
      toast.success('Disponibilités enregistrées !');
    } catch { toast.error('Erreur lors de la sauvegarde'); }
    finally { setSaving(false); }
  };

  const selectAll = () => {
    const future = days.filter(d => !isPast(d) || isToday(d));
    setSelected(prev => {
      const newDates = future.filter(d => !prev.some(p => isSameDay(p, d)));
      return [...prev, ...newDates];
    });
  };

  const clearMonth = () => {
    setSelected(prev => prev.filter(d =>
      d.getMonth() !== currentMonth.getMonth() || d.getFullYear() !== currentMonth.getFullYear()
    ));
  };

  const monthSelected = days.filter(d => isSelected(d)).length;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-amber-50 border-b border-amber-100 px-6 py-4">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-display font-bold text-amber-900 text-lg">Mes disponibilités</h2>
          <span className="badge-gold">{selected.length} jours sélectionnés</span>
        </div>
        <p className="text-gray-500 text-sm">Cliquez sur les jours où vous êtes disponible</p>
      </div>

      <div className="p-6">
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setCurrentMonth(m => subMonths(m, 1))}
            className="p-2 rounded-xl hover:bg-amber-50 text-gray-600 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h3 className="font-display font-semibold text-amber-900 capitalize">
            {format(currentMonth, 'MMMM yyyy', { locale: fr })}
          </h3>
          <button onClick={() => setCurrentMonth(m => addMonths(m, 1))}
            className="p-2 rounded-xl hover:bg-amber-50 text-gray-600 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Quick actions */}
        <div className="flex gap-2 mb-4">
          <button onClick={selectAll} className="text-xs px-3 py-1.5 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition-colors font-medium">
            ✓ Tout le mois
          </button>
          <button onClick={clearMonth} className="text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors font-medium">
            ✗ Effacer ce mois
          </button>
          <span className="ml-auto text-xs text-gray-400 self-center">{monthSelected} jours ce mois</span>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {DAYS.map(d => (
            <div key={d} className="text-center text-xs font-semibold text-amber-600 py-1">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array(startPad).fill(null).map((_, i) => <div key={`pad-${i}`} />)}
          {days.map(day => {
            const past = isPast(day) && !isToday(day);
            const today = isToday(day);
            const sel = isSelected(day);
            return (
              <button key={day.toISOString()} onClick={() => toggleDay(day)} disabled={past}
                className={clsx(
                  'aspect-square rounded-xl text-sm font-medium transition-all duration-150 relative',
                  past ? 'text-gray-200 cursor-not-allowed' :
                    sel ? 'bg-amber-500 text-white shadow-md shadow-amber-200 scale-95 hover:scale-100' :
                      today ? 'border-2 border-amber-400 text-amber-700 hover:bg-amber-50' :
                        'text-gray-700 hover:bg-amber-50 hover:text-amber-700'
                )}>
                {format(day, 'd')}
                {sel && !past && (
                  <span className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 bg-white rounded-full opacity-80" />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-amber-500" /> Disponible</div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded border-2 border-amber-400" /> Aujourd'hui</div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-gray-100" /> Passé</div>
        </div>
      </div>

      {/* Save */}
      <div className="px-6 pb-6">
        <button onClick={handleSave} disabled={saving}
          className="btn-gold w-full flex items-center justify-center gap-2 disabled:opacity-60">
          {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <><Save className="w-4 h-4" /> Enregistrer mes disponibilités</>}
        </button>
      </div>
    </motion.div>
  );
}
