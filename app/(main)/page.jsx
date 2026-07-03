import HeroSection from '../components/sections/HeroSection';
import CitiesSection from '../components/sections/CitiesSection';
import ServicesSection from '../components/sections/ServicesSection';
import ReviewsSection from '../components/sections/ReviewsSection';
import StatsSection from '../components/sections/StatsSection';
import FaqSection from '../components/sections/FaqSection';

export default function Home() {
  return (
    <>
      <HeroSection />
      <CitiesSection />
      <ServicesSection />
      <ReviewsSection />
      <StatsSection />
      <FaqSection />
    </>
  );
}
