'use client';
import { useQuery } from 'react-query';
import { invoicesApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { Download, FileText, Search, Calendar, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useState } from 'react';

export default function AdminInvoicesPage() {
  const [search, setSearch] = useState('');

  // We use getMyInvoices as a fallback; admin would have a getAll endpoint ideally
  const { data: invoices = [], isLoading } = useQuery(
    'admin-invoices',
    () => invoicesApi.getMyInvoices().then(r => r.data)
  );

  const handleDownload = async (invoice: any) => {
    try {
      const res = await invoicesApi.downloadPDF(invoice._id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url; a.download = `${invoice.invoiceNumber}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch { toast.error('Erreur de téléchargement'); }
  };

  const filtered = search
    ? (invoices as any[]).filter((inv: any) =>
        inv.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
        inv.clientName?.toLowerCase().includes(search.toLowerCase()))
    : invoices as any[];

  const totalRevenue = (invoices as any[]).reduce((sum: number, inv: any) => sum + (inv.totalAmount || 0), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-amber-900">Factures</h1>
          <p className="text-gray-500 text-sm">{(invoices as any[]).length} factures émises · {totalRevenue.toLocaleString()} TND total</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total factures', value: (invoices as any[]).length, icon: FileText, color: 'bg-amber-500' },
          { label: 'Revenu total (TTC)', value: `${totalRevenue.toLocaleString()} TND`, icon: CreditCard, color: 'bg-green-500' },
          { label: 'Espèces', value: (invoices as any[]).filter((i: any) => i.paymentMethod === 'cash').length, icon: CreditCard, color: 'bg-blue-500' },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-amber-100 p-5 flex items-center gap-4">
            <div className={`w-11 h-11 ${s.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-display font-bold text-xl text-amber-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-amber-100 p-4 mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher par numéro de facture ou client..." className="input-gold pl-9 py-2" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-amber-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-amber-50 border-b border-amber-100">
              <tr>
                {['N° Facture', 'Client', 'Date événement', 'Sous-total', 'TVA', 'Total TTC', 'Paiement', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-amber-700 font-semibold text-xs uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-50">
              {isLoading ? Array(6).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={8} className="px-5 py-3"><div className="h-7 shimmer rounded" /></td></tr>
              )) : filtered.map((inv: any) => (
                <motion.tr key={inv._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="hover:bg-amber-50/50 transition-colors group">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs font-semibold text-amber-600">{inv.invoiceNumber}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-gray-800 text-xs">{inv.clientName}</p>
                    <p className="text-xs text-gray-400">{inv.clientEmail}</p>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600 text-xs">
                    {inv.eventDate ? format(new Date(inv.eventDate), 'dd MMM yyyy', { locale: fr }) : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-gray-700">{inv.subtotal?.toFixed(2)} TND</td>
                  <td className="px-5 py-3.5 text-gray-500 text-xs">{inv.taxAmount?.toFixed(2)} TND</td>
                  <td className="px-5 py-3.5">
                    <span className="font-display font-semibold text-amber-700">{inv.totalAmount?.toFixed(2)} TND</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-xs">{inv.paymentMethod === 'cash' ? '💵 Espèces' : '💳 Carte'}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <button onClick={() => handleDownload(inv)}
                      className="p-2 rounded-lg bg-amber-100 text-amber-600 hover:bg-amber-200 transition-colors opacity-0 group-hover:opacity-100"
                      title="Télécharger PDF">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </motion.tr>
              ))}
              {!isLoading && filtered.length === 0 && (
                <tr><td colSpan={8} className="py-14 text-center text-gray-400 text-sm">Aucune facture trouvée</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
