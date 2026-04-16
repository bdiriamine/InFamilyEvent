import PublicLayout from '@/components/layout/PublicLayout';
import Hero from '@/components/home/Hero';
import ServicesOverview from '@/components/home/ServicesOverview';
import StatsSection from '@/components/home/StatsSection';
import HowItWorks from '@/components/home/HowItWorks';
import Testimonials from '@/components/home/Testimonials';
import CTASection from '@/components/home/CTASection';

export default function HomePage() {
  return (
    <PublicLayout>
      <Hero />
      <StatsSection />
      <ServicesOverview />
      <HowItWorks />
      <Testimonials />
      <CTASection />
    </PublicLayout>
  );
}
