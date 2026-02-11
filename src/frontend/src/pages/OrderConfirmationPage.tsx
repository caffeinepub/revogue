import { useNavigate } from '@tanstack/react-router';
import { useGetBuyerOrders } from '@/hooks/useQueries';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

export default function OrderConfirmationPage() {
  const navigate = useNavigate();
  const { data: orders = [], isLoading } = useGetBuyerOrders();

  const latestOrder = orders.length > 0 ? orders[orders.length - 1] : null;

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!latestOrder) {
    return (
      <div className="min-h-screen pt-24 px-6 lg:px-16">
        <div className="container mx-auto max-w-2xl text-center py-20">
          <h1 className="text-3xl font-semibold mb-4">No Order Found</h1>
          <p className="text-muted-foreground mb-8">We couldn't find your order. Please try again.</p>
          <Button onClick={() => navigate({ to: '/' })} className="bg-gold hover:bg-white text-black font-semibold">
            Return to Home
          </Button>
        </div>
      </div>
    );
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'paid':
        return 'Paid';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen pt-24 px-6 lg:px-16 pb-16">
      <div className="container mx-auto max-w-3xl">
        <div className="text-center mb-8">
          <CheckCircle className="w-16 h-16 text-gold mx-auto mb-4" />
          <h1 className="text-3xl font-semibold mb-2">Order Confirmed!</h1>
          <p className="text-muted-foreground">Thank you for your purchase.</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">Order Details</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order ID:</span>
                <span className="font-medium">#{latestOrder.id.toString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <span className="font-medium">{getStatusText(latestOrder.status)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total:</span>
                <span className="font-medium text-gold">₹{latestOrder.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="font-semibold mb-3">Shipping Address</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-line">{latestOrder.shippingAddress}</p>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="font-semibold mb-3">Items ({latestOrder.products.length})</h3>
            <div className="space-y-3">
              {latestOrder.products.map((product) => (
                <div key={product.id.toString()} className="flex justify-between text-sm">
                  <span>{product.name}</span>
                  <span className="text-gold">₹{product.price.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Button onClick={() => navigate({ to: '/' })} className="bg-gold hover:bg-white text-black font-semibold">
            Continue Shopping
          </Button>
        </div>
      </div>
    </div>
  );
}
