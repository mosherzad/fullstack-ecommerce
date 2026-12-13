import FeaturedCategories from "@/components/home/featured-categories";
import HeroSection from "@/components/home/hero-section";
import PopularProducts from "@/components/home/popular-products";
import StoreLocation from "@/components/home/store-location";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />
        <FeaturedCategories />
        <PopularProducts />
        <StoreLocation />
      </main>
      <SiteFooter />
    </>
  );
}
