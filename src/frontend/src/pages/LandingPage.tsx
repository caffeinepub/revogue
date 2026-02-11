import { Button } from '@/components/ui/button';
import ProductGrid from '@/components/shop/ProductGrid';
import { useGetAllProducts } from '@/hooks/useQueries';

export default function LandingPage() {
  const { data: products = [], isLoading } = useGetAllProducts();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  const availableProducts = products.filter((p) => p.available).slice(0, 8);

  return (
    <>
      {/* Hero Section */}
      <section
        className="relative h-screen flex items-center justify-center text-center px-5"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1520975916090-3105956dac38)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 animate-fadeIn">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold mb-6 text-white">
            Pre-Owned. Premium. Sustainable.
          </h1>
          <Button
            onClick={() => scrollToSection('shop')}
            className="bg-gold hover:bg-white text-black font-semibold px-9 py-6 text-base transition-colors duration-300"
          >
            Shop Now
          </Button>
        </div>
      </section>

      {/* Shop Section */}
      <section id="shop" className="py-24 px-6 lg:px-16 scroll-mt-20">
        <div className="container mx-auto">
          <h2 className="text-3xl font-semibold text-center mb-12">Trending Now</h2>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading products...</p>
            </div>
          ) : availableProducts.length > 0 ? (
            <ProductGrid products={availableProducts} />
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No products available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Why Us Section */}
      <section id="why" className="py-24 px-6 lg:px-16 scroll-mt-20">
        <div className="container mx-auto">
          <h2 className="text-3xl font-semibold text-center mb-12">Why Choose ReVogue</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-xl text-center border border-border">
              <h3 className="text-xl font-semibold mb-3">100% Authentic</h3>
              <p className="text-muted-foreground">Every item verified before listing.</p>
            </div>
            <div className="bg-card p-8 rounded-xl text-center border border-border">
              <h3 className="text-xl font-semibold mb-3">Premium Quality</h3>
              <p className="text-muted-foreground">Only like-new & excellent condition products.</p>
            </div>
            <div className="bg-card p-8 rounded-xl text-center border border-border">
              <h3 className="text-xl font-semibold mb-3">Sustainable Fashion</h3>
              <p className="text-muted-foreground">Reduce waste. Wear luxury responsibly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-10 px-6 lg:px-16 text-center">
        <p className="text-muted-foreground">© {new Date().getFullYear()} ReVogue | Premium Pre-Owned Fashion</p>
        <p className="text-sm text-muted-foreground mt-2">
          Built with love using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              typeof window !== 'undefined' ? window.location.hostname : 'revogue-app'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </>
  );
}
