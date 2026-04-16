'use client';
import { useQuery } from 'react-query';
import { reservationsApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { Calendar, Users, MapPin, Clock } from 'lucide-react';
import { format, isThisMonth, isThisWeek, isFuture } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function ServerPlanningPage() {
  const { data, isLoading } = useQuery(
    'server-planning',
    () => reservationsApi.getAll({ limit: 100 }).then(r => r.data)
  );

  const reservations = (data?.reservations || []) as any[];
  const confirmed = reservations
    .filter((r: any) => r.status === 'confirmed' && r.items?.some((i: any) => i.service?.category === 'server'))
    .filter((r: any) => r.eventDate && isFuture(new Date(r.eventDate)))
    .sort((a: any, b: any) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());

  const thisWeek = confirmed.filter((r: any) => isThisWeek(new Date(r.eventDate)));
  const thisMonth = confirmed.filter((r: any) => isThisMonth(new Date(r.eventDate)));

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Calendar className="w-6 h-6 text-amber-500" />
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Planning des Serveurs</h1>
          <p className="text-gray-500 text-sm">Événements confirmés à venir</p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Cette semaine', value: thisWeek.length, color: 'bg-amber-500' },
          { label: 'Ce mois', value: thisMonth.length, color: 'bg-blue-500' },
          { label: 'Total à venir', value: confirmed.length, color: 'bg-green-500' },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-amber-100 p-5 flex items-center gap-3">
            <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-display font-bold text-2xl text-amber-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Timeline */}
      <h2 className="font-display font-semibold text-amber-900 mb-4">Calendrier des événements</h2>

      {isLoading ? (
        <div className="space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="h-24 shimmer rounded-2xl" />)}</div>
      ) : confirmed.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border border-amber-100">
          <div className="text-5xl mb-3">📅</div>
          <p className="font-semibold text-amber-900">Aucun événement planifié</p>
          <p className="text-gray-500 text-sm mt-1">Les événements confirmés apparaîtront ici.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {confirmed.map((r: any) => {
            const serverItems = r.items?.filter((i: any) => i.service?.category === 'server') || [];
            const totalServers = serverItems.reduce((s: number, i: any) => s + (i.quantity || 0), 0);
            const eventDate = new Date(r.eventDate);
            const isWeek = isThisWeek(eventDate);
            return (
              <motion.div key={r._id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                className={`bg-white rounded-2xl border p-4 flex items-center gap-4 ${isWeek ? 'border-amber-400 shadow-md shadow-amber-100' : 'border-amber-100'}`}>
                {/* Date badge */}
                <div className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center flex-shrink-0 ${isWeek ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700'}`}>
                  <span className="text-lg font-display font-bold leading-none">{format(eventDate, 'd')}</span>
                  <span className="text-xs capitalize">{format(eventDate, 'MMM', { locale: fr })}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-amber-900">{r.eventType}</h3>
                    {isWeek && <span className="badge-gold text-xs">Cette semaine</span>}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format(eventDate, 'EEEE', { locale: fr })}
                    </span>
                    <span className="text-xs text-gray-400">Client: {r.client?.name}</span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center mx-auto mb-0.5">
                    <span className="font-display font-bold text-amber-700">{totalServers}</span>
                  </div>
                  <p className="text-xs text-gray-400">serveurs</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
