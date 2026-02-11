import { createContext, useContext, useState, ReactNode, useEffect, createElement } from 'react';

interface CartContextType {
  cartItems: bigint[];
  addToCart: (productId: bigint) => void;
  removeFromCart: (productId: bigint) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<bigint[]>(() => {
    const saved = localStorage.getItem('cart');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((id: string) => BigInt(id));
      } catch {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems.map((id) => id.toString())));
  }, [cartItems]);

  const addToCart = (productId: bigint) => {
    setCartItems((prev) => [...prev, productId]);
  };

  const removeFromCart = (productId: bigint) => {
    setCartItems((prev) => {
      const index = prev.findIndex((id) => id === productId);
      if (index > -1) {
        return [...prev.slice(0, index), ...prev.slice(index + 1)];
      }
      return prev;
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const value = { cartItems, addToCart, removeFromCart, clearCart };

  return createElement(CartContext.Provider, { value }, children);
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
