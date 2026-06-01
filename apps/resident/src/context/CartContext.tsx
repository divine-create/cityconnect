import React, { createContext, useContext, useState } from 'react';
import { Alert } from 'react-native';

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

type CartContextType = {
  cart: CartItem[];
  restaurantId: string | null;
  restaurantName: string | null;
  addToCart: (item: { id: string; name: string; price: number }, rId: string, rName: string) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  cartTotal: number;
};

const CartContext = createContext<CartContextType>({
  cart: [],
  restaurantId: null,
  restaurantName: null,
  addToCart: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
  cartTotal: 0,
});

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [restaurantName, setRestaurantName] = useState<string | null>(null);

  const addToCart = (
    item: { id: string; name: string; price: number },
    rId: string,
    rName: string
  ) => {
    // Check if adding item from a different restaurant
    if (restaurantId && restaurantId !== rId) {
      Alert.alert(
        'Replace Cart Items?',
        `Your cart contains items from "${restaurantName}". Adding items from "${rName}" will clear your current cart.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Replace Items',
            onPress: () => {
              setCart([{ ...item, quantity: 1 }]);
              setRestaurantId(rId);
              setRestaurantName(rName);
            },
          },
        ]
      );
      return;
    }

    if (!restaurantId) {
      setRestaurantId(rId);
      setRestaurantName(rName);
    }

    setCart((prevCart) => {
      const existingItem = prevCart.find((i) => i.id === item.id);
      if (existingItem) {
        return prevCart.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((i) => i.id === itemId);
      if (!existingItem) return prevCart;

      if (existingItem.quantity === 1) {
        const newCart = prevCart.filter((i) => i.id !== itemId);
        if (newCart.length === 0) {
          setRestaurantId(null);
          setRestaurantName(null);
        }
        return newCart;
      }

      return prevCart.map((i) =>
        i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
      );
    });
  };

  const clearCart = () => {
    setCart([]);
    setRestaurantId(null);
    setRestaurantName(null);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        restaurantId,
        restaurantName,
        addToCart,
        removeFromCart,
        clearCart,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
