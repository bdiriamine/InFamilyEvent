'use client';
import AvailabilityCalendar from '@/components/dashboard/AvailabilityCalendar';
import { Building2, Info } from 'lucide-react';

export default function HallAvailabilityPage() {
  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6 flex items-center gap-3">
        <Building2 className="w-6 h-6 text-amber-500" />
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Disponibilités de la salle</h1>
          <p className="text-gray-500 text-sm">Indiquez les jours où votre salle est disponible</p>
        </div>
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex gap-3">
        <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">Cochez les dates où votre salle des fêtes est libre. Les clients pourront effectuer des réservations uniquement sur ces créneaux disponibles.</p>
      </div>
      <AvailabilityCalendar />
    </div>
  );
}
