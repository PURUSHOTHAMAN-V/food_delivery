import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Types
interface CartItem {
  id: number;
  menuItemId: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  restaurantId: number;
  restaurantName: string;
  variant?: string;
  customizations?: string[];
  specialInstructions?: string;
}

interface OrderHistoryItem {
  id: string;
  items: CartItem[];
  totalAmount: number;
  orderDate: string;
  restaurantName: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered';
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  totalAmount: number;
  orderHistory: OrderHistoryItem[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  updateQuantity: (id: number, quantity: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  placeOrder: () => void;
  getCartTotal: () => number;
  getItemQuantity: (menuItemId: number) => number;
}

interface CartProviderProps {
  children: ReactNode;
}

// Create context
const CartContext = createContext<CartContextType | undefined>(undefined);

// Custom hook to use cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

// Cart Provider Component
export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [orderHistory, setOrderHistory] = useState<OrderHistoryItem[]>([]);

  // Load order history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('orderHistory');
    if (savedHistory) {
      try {
        setOrderHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.error('Failed to load order history:', error);
      }
    }
  }, []);

  // Save order history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
  }, [orderHistory]);

  const addToCart = (newItem: Omit<CartItem, 'id'>) => {
    setItems(prevItems => {
      // Check if item already exists (same menuItemId, variant, and customizations)
      const existingItemIndex = prevItems.findIndex(
        item =>
          item.menuItemId === newItem.menuItemId &&
          item.variant === newItem.variant &&
          JSON.stringify(item.customizations) === JSON.stringify(newItem.customizations)
      );

      if (existingItemIndex > -1) {
        // Update quantity of existing item
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex].quantity += newItem.quantity;
        return updatedItems;
      } else {
        // Add new item
        const cartItem: CartItem = {
          ...newItem,
          id: Date.now() + Math.random(), // Generate unique ID
        };
        return [...prevItems, cartItem];
      }
    });
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }

    setItems(prevItems =>
      prevItems.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (id: number) => {
    setItems(prevItems => prevItems.filter(item => item.id !== id));
  };

  const clearCart = () => {
    setItems([]);
  };

  const placeOrder = () => {
    if (items.length === 0) return;

    const order: OrderHistoryItem = {
      id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      items: [...items],
      totalAmount: getCartTotal(),
      orderDate: new Date().toISOString(),
      restaurantName: items[0]?.restaurantName || 'Unknown Restaurant',
      status: 'pending'
    };

    setOrderHistory(prev => [order, ...prev]);
    clearCart();
  };

  const getCartTotal = () => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getItemQuantity = (menuItemId: number) => {
    const item = items.find(item => item.menuItemId === menuItemId);
    return item ? item.quantity : 0;
  };

  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  const totalAmount = getCartTotal();

  const value: CartContextType = {
    items,
    itemCount,
    totalAmount,
    orderHistory,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
    getCartTotal,
    getItemQuantity
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
