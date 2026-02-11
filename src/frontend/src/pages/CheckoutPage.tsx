import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCart } from '@/hooks/useCart';
import { useGetAllProducts, usePlaceOrder, useGetCallerUserProfile } from '@/hooks/useQueries';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ShoppingCart, Trash2 } from 'lucide-react';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { cartItems, removeFromCart, clearCart } = useCart();
  const { data: allProducts = [] } = useGetAllProducts();
  const { data: userProfile } = useGetCallerUserProfile();
  const placeOrder = usePlaceOrder();

  const [shippingAddress, setShippingAddress] = useState('');

  const isAuthenticated = !!identity;

  // Get cart products
  const cartProducts = cartItems
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p) => p !== undefined);

  const total = cartProducts.reduce((sum, product) => sum + product.price, 0n);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please log in to place an order');
      return;
    }

    try {
      await placeOrder.mutateAsync({
        productIds: cartItems,
        shippingAddress: shippingAddress || userProfile?.shippingAddress || '',
      });
      clearCart();
      navigate({ to: '/order-confirmation' });
    } catch (error) {
      console.error('Failed to place order:', error);
      alert('Failed to place order. Please try again.');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen pt-24 px-6 lg:px-16">
        <div className="container mx-auto max-w-4xl text-center py-20">
          <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-6" />
          <h1 className="text-3xl font-semibold mb-4">Your Cart is Empty</h1>
          <p className="text-muted-foreground mb-8">Add some items to your cart to get started.</p>
          <Button onClick={() => navigate({ to: '/' })} className="bg-gold hover:bg-white text-black font-semibold">
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 px-6 lg:px-16 pb-16">
      <div className="container mx-auto max-w-6xl">
        <h1 className="text-3xl font-semibold mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-semibold mb-4">Cart Items</h2>
            {cartProducts.map((product) => (
              <div key={product.id.toString()} className="bg-card border border-border rounded-lg p-4 flex gap-4">
                <div className="w-24 h-24 bg-muted rounded flex items-center justify-center shrink-0">
                  <span className="text-xs text-muted-foreground">Image</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium mb-1">{product.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{product.description}</p>
                  <p className="text-gold font-medium">₹{product.price.toLocaleString()}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFromCart(product.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-5 h-5" />
                </Button>
              </div>
            ))}
          </div>

          {/* Order Summary & Checkout Form */}
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Items ({cartItems.length})</span>
                  <span>₹{total.toLocaleString()}</span>
                </div>
                <div className="border-t border-border pt-2 flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-gold">₹{total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {!isAuthenticated ? (
              <div className="bg-card border border-border rounded-lg p-6">
                <p className="text-muted-foreground mb-4">Please log in to complete your order.</p>
                <Button className="w-full bg-gold hover:bg-white text-black font-semibold" disabled>
                  Log in to Continue
                </Button>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="bg-card border border-border rounded-lg p-6 space-y-4">
                <h2 className="text-xl font-semibold mb-4">Shipping Details</h2>
                <div className="space-y-2">
                  <Label htmlFor="shippingAddress">Shipping Address</Label>
                  <Textarea
                    id="shippingAddress"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder={userProfile?.shippingAddress || 'Enter shipping address'}
                    rows={3}
                  />
                  {userProfile?.shippingAddress && !shippingAddress && (
                    <p className="text-xs text-muted-foreground">Using your profile address</p>
                  )}
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gold hover:bg-white text-black font-semibold"
                  disabled={placeOrder.isPending}
                >
                  {placeOrder.isPending ? 'Placing Order...' : 'Place Order'}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
