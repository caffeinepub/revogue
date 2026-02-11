import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import type { Product } from '@/backend';

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  const { addToCart } = useCart();

  const formatPrice = (price: bigint) => {
    return `₹${price.toLocaleString()}`;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {products.map((product) => (
        <div
          key={product.id.toString()}
          className="bg-card rounded-xl overflow-hidden border border-border transition-all duration-400 hover:-translate-y-2 hover:shadow-2xl"
        >
          <div className="w-full h-[300px] bg-muted flex items-center justify-center">
            <span className="text-muted-foreground">Product Image</span>
          </div>
          <div className="p-5">
            <h3 className="text-lg font-medium mb-2">{product.name}</h3>
            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{product.description}</p>
            <p className="text-gold font-medium mb-4">{formatPrice(product.price)}</p>
            <Button
              onClick={() => addToCart(product.id)}
              disabled={!product.available}
              className="w-full bg-gold hover:bg-white text-black font-semibold transition-colors duration-300"
            >
              {product.available ? 'Add to Cart' : 'Unavailable'}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
