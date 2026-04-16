'use client';
import ProviderDashboard from '@/components/dashboard/ProviderDashboard';
import AvailabilityCalendar from '@/components/dashboard/AvailabilityCalendar';
import { useQuery } from 'react-query';
import { servicesApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import { Users, MapPin, Image, Building2 } from 'lucide-react';

export default function HallManagerDashboardPage() {
  const { user } = useAuthStore();

  // Find halls managed by this user
  const { data } = useQuery(
    'my-halls',
    () => servicesApi.getAll({ category: 'hall' }).then(r =>
      r.data.services.filter((s: any) => s.responsibleUser?._id === user?._id || s.responsibleUser === user?._id)
    )
  );

  const halls = data || [];

  return (
    <div className="space-y-6">
      {/* Halls info */}
      {halls.length > 0 && (
        <div>
          <h2 className="font-display font-semibold text-amber-900 text-lg mb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-500" /> Mes salles
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {halls.map((hall: any) => (
              <div key={hall._id} className="bg-white rounded-2xl border border-amber-100 p-5">
                <div className="flex items-start gap-3">
                  {hall.images?.[0] ? (
                    <img src={hall.images[0]} alt={hall.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-amber-100 flex items-center justify-center text-2xl flex-shrink-0">🏛️</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-amber-900 truncate">{hall.name}</h3>
                    {hall.city && (
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{hall.city}</p>
                    )}
                    {hall.capacity && (
                      <p className="text-xs text-amber-600 flex items-center gap-1 mt-1 font-medium"><Users className="w-3 h-3" />{hall.capacity} personnes</p>
                    )}
                    <span className={hall.isAvailable ? 'badge-green mt-2' : 'badge-gray mt-2'}>
                      {hall.isAvailable ? 'Disponible' : 'Indisponible'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ProviderDashboard
        title="Dashboard Salle"
        emoji="🏛️"
        roleLabel="Gérant de Salle"
      />
    </div>
  );
}
