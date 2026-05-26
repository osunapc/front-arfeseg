import { Injectable, signal, computed, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface CartItem {
  cartItemId: string; // Identificador único para el item en el carrito
  id: string; // ID del producto
  name: string;
  price: number;
  quantity: number;
  image_url: string;
  selectedSize?: string;
  selectedColor?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems = signal<CartItem[]>([]);

  items = this.cartItems.asReadonly();

  totalItems = computed(() => {
    return this.cartItems().reduce((sum: number, item: CartItem) => sum + item.quantity, 0);
  });

  totalPrice = computed(() => {
    return this.cartItems().reduce((sum: number, item: CartItem) => sum + (item.price * item.quantity), 0);
  });

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('cart');
      if (saved) {
        const items = JSON.parse(saved);
        const migratedItems = items.map((item: any) => {
          if (!item.cartItemId) {
            const size = item.selectedSize || '';
            const color = item.selectedColor || '';
            return { ...item, cartItemId: `${item.id}-${size}-${color}` };
          }
          return item;
        });
        this.cartItems.set(migratedItems);
      }
    }
  }

  addToCart(product: any, size?: string, color?: string) {
    const currentItems = this.cartItems();
    const sizeValue = size || '';
    const colorValue = color || '';
    const cartItemId = `${product.id}-${sizeValue}-${colorValue}`;

    const existingItem = currentItems.find(item => item.cartItemId === cartItemId);

    if (existingItem) {
      this.cartItems.set(
        currentItems.map(item =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      this.cartItems.set([
        ...currentItems,
        {
          cartItemId,
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image_url: product.image_url,
          selectedSize: sizeValue,
          selectedColor: colorValue
        }
      ]);
    }

    this.saveToLocalStorage();
  }

  updateQuantity(cartItemId: string, quantity: number) {
    if (quantity <= 0) {
      this.removeFromCart(cartItemId);
      return;
    }

    this.cartItems.set(
      this.cartItems().map(item =>
        item.cartItemId === cartItemId ? { ...item, quantity } : item
      )
    );

    this.saveToLocalStorage();
  }

  removeFromCart(cartItemId: string) {
    this.cartItems.set(
      this.cartItems().filter(item => item.cartItemId !== cartItemId)
    );

    this.saveToLocalStorage();
  }

  clearCart() {
    this.cartItems.set([]);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('cart');
    }
  }

  private saveToLocalStorage() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('cart', JSON.stringify(this.cartItems()));
    }
  }
}
