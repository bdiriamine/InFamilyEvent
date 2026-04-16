'use client';
import AvailabilityCalendar from '@/components/dashboard/AvailabilityCalendar';
import { Music, Info } from 'lucide-react';

export default function DJAvailabilityPage() {
  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <Music className="w-6 h-6 text-amber-500" />
          <div>
            <h1 className="font-display text-2xl font-bold text-amber-900">Mes disponibilités DJ</h1>
            <p className="text-gray-500 text-sm">Gérez vos dates disponibles pour les événements</p>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex gap-3">
        <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-800">
          <p className="font-semibold mb-1">Comment ça fonctionne</p>
          <p>Sélectionnez les jours où vous êtes disponible. Les clients pourront réserver votre prestation uniquement sur ces dates. Pensez à mettre à jour régulièrement vos disponibilités.</p>
        </div>
      </div>

      <AvailabilityCalendar />
    </div>
  );
}
