import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  addCartItem,
  clearUserCart,
  fetchCart,
  removeCartItem,
  updateCartItemQty,
} from '../services/cartService';
import { useAuth } from './AuthContext';

const EMPTY_CART = {
  items: [],
  totals: { subtotal: 0, shipping: 0, tax: 0, grandTotal: 0, itemCount: 0 },
};

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const loadCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchCart();
      setCart(data);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addItem = async (productId, quantity = 1, selectedVariant = '') => {
    const updated = await addCartItem({ productId, quantity, selectedVariant });
    setCart(updated);
    toast.success('Added to cart');
    return updated;
  };

  const updateQty = async (itemId, quantity) => {
    const updated = await updateCartItemQty(itemId, quantity);
    setCart(updated);
    return updated;
  };

  const removeItem = async (itemId) => {
    const updated = await removeCartItem(itemId);
    setCart(updated);
    toast.success('Removed from cart');
    return updated;
  };

  const clearCart = async () => {
    const updated = await clearUserCart();
    setCart(updated);
    return updated;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        items: cart.items,
        totals: cart.totals,
        itemCount: cart.totals?.itemCount || 0,
        loading,
        refreshCart: loadCart,
        addItem,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
