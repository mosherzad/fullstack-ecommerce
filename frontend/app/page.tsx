import FeaturedCategories from "@/components/home/featured-category";
import HeroSection from "@/components/home/hero-section";
import SiteHeader from "@/components/layout/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />
        <FeaturedCategories />
      </main>
    </>
  );
}
