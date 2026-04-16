import type { Metadata } from 'next';
import { Playfair_Display, Inter, Cairo } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers/Providers';
import { Toaster } from 'react-hot-toast';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-cairo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Eventify Tunisia — Plateforme #1 pour vos Événements',
  description: 'Organisez votre mariage, fiançailles ou fête en Tunisie. Réservez salles, DJs, chanteurs, robes et bien plus.',
  keywords: 'mariage tunisie, événement tunisie, salle des fêtes, DJ tunisie, robe mariage',
  openGraph: {
    title: 'Eventify Tunisia',
    description: 'Plateforme #1 en Tunisie pour l\'organisation des fêtes et événements',
    locale: 'fr_TN',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${playfair.variable} ${inter.variable} ${cairo.variable}`}>
      <body>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { borderRadius: '12px', fontFamily: 'Inter, sans-serif' },
              success: { iconTheme: { primary: '#f59e0b', secondary: '#fff' } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
