'use client';
import AvailabilityCalendar from '@/components/dashboard/AvailabilityCalendar';
import { Mic2, Info } from 'lucide-react';

export default function SingerAvailabilityPage() {
  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6 flex items-center gap-3">
        <Mic2 className="w-6 h-6 text-amber-500" />
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Mes disponibilités</h1>
          <p className="text-gray-500 text-sm">Choisissez vos dates de prestation</p>
        </div>
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex gap-3">
        <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">Cochez les jours où vous êtes disponible pour chanter. Les clients verront uniquement ces dates lors de votre réservation.</p>
      </div>
      <AvailabilityCalendar />
    </div>
  );
}
