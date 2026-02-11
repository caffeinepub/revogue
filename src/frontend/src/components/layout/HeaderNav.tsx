import { useNavigate, useRouterState } from '@tanstack/react-router';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import AuthButton from '../auth/AuthButton';
import { useUserRole } from '@/hooks/useUserRole';

export default function HeaderNav() {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const { cartItems } = useCart();
  const { isSeller, isAdmin } = useUserRole();
  const currentPath = routerState.location.pathname;

  const scrollToSection = (sectionId: string) => {
    if (currentPath !== '/') {
      navigate({ to: '/' }).then(() => {
        setTimeout(() => {
          const element = document.getElementById(sectionId);
          if (element) {
            const headerOffset = 80;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
          }
        }, 100);
      });
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        const headerOffset = 80;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
      }
    }
  };

  const handleHomeClick = () => {
    if (currentPath === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate({ to: '/' });
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border">
        <div className="container mx-auto px-6 lg:px-16 py-5 flex items-center justify-between">
          <div className="text-2xl font-semibold tracking-[0.15em] text-gold cursor-pointer" onClick={handleHomeClick}>
            ReVogue
          </div>
          <nav className="flex items-center gap-6">
            <button
              onClick={handleHomeClick}
              className="text-muted-foreground hover:text-gold transition-colors duration-300"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('shop')}
              className="text-muted-foreground hover:text-gold transition-colors duration-300"
            >
              Shop
            </button>
            {isSeller && (
              <button
                onClick={() => navigate({ to: '/seller-dashboard' })}
                className="text-muted-foreground hover:text-gold transition-colors duration-300"
              >
                Seller Dashboard
              </button>
            )}
            {isAdmin && (
              <button
                onClick={() => navigate({ to: '/admin-panel' })}
                className="text-muted-foreground hover:text-gold transition-colors duration-300"
              >
                Admin Panel
              </button>
            )}
            <button
              onClick={() => navigate({ to: '/checkout' })}
              className="text-muted-foreground hover:text-gold transition-colors duration-300 flex items-center gap-2"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>Cart ({cartItems.length})</span>
            </button>
            <AuthButton />
          </nav>
        </div>
      </header>
    </>
  );
}
