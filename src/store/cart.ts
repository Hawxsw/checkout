"use client";
import { IProduct } from "@/types";
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface ICartItem {
    product: IProduct;
    quantity: number;
}

interface ICartState  {
    items: ICartItem[];
    addProduct: (product: IProduct, quantity: number) => void;
    incrementQuantity: (productId: number) => void;
    decrementQuantity: (productId: number) => void;
    removeProduct: (productId: number) => void;
    clearCart: () => void;
    updateQuantity: (productId: number, quantity: number) => void;
    getItemQuantity: (productId: number) => number;
    hasProduct: (productId: number) => boolean;
    totalItems: number;
    totalPrice: number;
}

const STORAGE_KEYS = 'cart-storage';
const DECIMAL_PLACES = 2;
const MIN_QUANTITY = 1;

class CartHelper {
    static findItemIndex(items: ICartItem[], productId: number): number {
      return items.findIndex((item) => item.product.id === productId);
    }
  
    static itemExists(items: ICartItem[], productId: number): boolean {
      return this.findItemIndex(items, productId) !== -1;
    }
  
    static createCartItem(product: IProduct, quantity: number = MIN_QUANTITY): ICartItem {
      return { product, quantity };
    }
  
    static updateItemQuantity(item: ICartItem, delta: number): ICartItem {
      return { ...item, quantity: item.quantity + delta };
    }
  
    static isValidQuantity(quantity: number): boolean {
      return quantity > 0 && Number.isFinite(quantity);
    }
  
    static calculateTotalItems(items: ICartItem[]): number {
      return items.reduce((total, item) => total + item.quantity, 0);
    }
  
    static calculateTotalPrice(items: ICartItem[]): number {
      const total = items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      );
      return Number(total.toFixed(DECIMAL_PLACES));
    }
  
    static addOrUpdateItem(items: ICartItem[], product: IProduct, quantity: number): ICartItem[] {
      const existingIndex = this.findItemIndex(items, product.id);
  
      if (existingIndex !== -1) {
        const updatedItems = [...items];
        updatedItems[existingIndex] = this.updateItemQuantity(
          updatedItems[existingIndex],
          quantity
        );
        return updatedItems;
      }
  
      return [...items, this.createCartItem(product, quantity)];
    }
  
    static incrementItem(items: ICartItem[], productId: number): ICartItem[] {
      return items.map((item) =>
        item.product.id === productId
          ? this.updateItemQuantity(item, 1)
          : item
      );
    }
  
    static decrementItem(items: ICartItem[], productId: number): ICartItem[] {
      return items
        .map((item) =>
          item.product.id === productId
            ? this.updateItemQuantity(item, -1)
            : item
        )
        .filter((item) => item.quantity > 0);
    }
  
    static setItemQuantity(items: ICartItem[], productId: number, quantity: number): ICartItem[] {
      if (!this.isValidQuantity(quantity)) {
        return items.filter((item) => item.product.id !== productId);
      }
  
      return items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      );
    }
  
    static removeItem(items: ICartItem[], productId: number): ICartItem[] {
      return items.filter((item) => item.product.id !== productId);
    }
  }
  
  export const useCart = create<ICartState>()(
    persist(
      (set, get) => ({
        items: [],
  
        addProduct(product: IProduct, quantity: number = MIN_QUANTITY): void {
          const currentItems = get().items;
          const updatedItems = CartHelper.addOrUpdateItem(currentItems, product, quantity);
          set({ items: updatedItems });
        },
  
        incrementQuantity(productId: number): void {
          const currentItems = get().items;
          const updatedItems = CartHelper.incrementItem(currentItems, productId);
          set({ items: updatedItems });
        },
  
        decrementQuantity(productId: number): void {
          const currentItems = get().items;
          const updatedItems = CartHelper.decrementItem(currentItems, productId);
          set({ items: updatedItems });
        },
  
        updateQuantity(productId: number, quantity: number): void {
          const currentItems = get().items;
          const updatedItems = CartHelper.setItemQuantity(currentItems, productId, quantity);
          set({ items: updatedItems });
        },
  
        removeProduct(productId: number): void {
          const currentItems = get().items;
          const updatedItems = CartHelper.removeItem(currentItems, productId);
          set({ items: updatedItems });
        },
  
        clearCart(): void {
          set({ items: [] });
        },
  
        getItemQuantity(productId: number): number {
          const item = get().items.find((i) => i.product.id === productId);
          return item?.quantity ?? 0;
        },
  
        hasProduct(productId: number): boolean {
          return CartHelper.itemExists(get().items, productId);
        },
  
        get totalItems(): number {
          return CartHelper.calculateTotalItems(get().items);
        },
  
        get totalPrice(): number {
          return CartHelper.calculateTotalPrice(get().items);
        },
      }),
      {
        name: STORAGE_KEYS,
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({ items: state.items }),
        skipHydration: false,
      }
    )
  );


  export const useCartItem = (productId: number) => {
    const quantity = useCart((state) => state.getItemQuantity(productId));
    const hasProduct = useCart((state) => state.hasProduct(productId));
    const increment = useCart((state) => () => state.incrementQuantity(productId));
    const decrement = useCart((state) => () => state.decrementQuantity(productId));
    const remove = useCart((state) => () => state.removeProduct(productId));
    return { quantity, hasProduct, increment, decrement, remove };
  };

  export const useCartTotals = () => {
    const totalItems = useCart((state) => CartHelper.calculateTotalItems(state.items));
    const totalPrice = useCart((state) => CartHelper.calculateTotalPrice(state.items));
    return { totalItems, totalPrice };
  };