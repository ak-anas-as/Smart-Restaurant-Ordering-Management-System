import { createContext, useContext, useState, type ReactNode } from "react";
import type { CartItem, Food } from "../types";

const MAX_QUANTITY = 20;

interface CartState {
  items: CartItem[];
  addItem: (food: Food) => void;
  removeItem: (foodId: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartState | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = (food: Food) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.food._id === food._id);

      if (existing) {
        return prev.map((i) =>
          i.food._id === food._id
            ? { ...i, quantity: Math.min(i.quantity + 1, MAX_QUANTITY) }
            : i
        );
      }

      return [...prev, { food, quantity: 1 }];
    });
  };

  const removeItem = (foodId: string) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.food._id === foodId ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce(
    (sum, i) => sum + i.food.price * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, clearCart, totalItems, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}