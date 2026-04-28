import { Injectable, signal, computed } from '@angular/core';

export interface CartItem {
  id: string;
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

  constructor() {
    const saved = localStorage.getItem('cart');
    if (saved) {
      this.cartItems.set(JSON.parse(saved));
    }
  }

  addToCart(product: any, size?: string, color?: string) {
    const currentItems = this.cartItems();
    const existingItem = currentItems.find(item =>
      item.id === product.id &&
      item.selectedSize === (size || '') &&
      item.selectedColor === (color || '')
    );

    if (existingItem) {
      this.cartItems.set(
        currentItems.map(item =>
          item.id === product.id &&
          item.selectedSize === (size || '') &&
          item.selectedColor === (color || '')
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      this.cartItems.set([
        ...currentItems,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image_url: product.image_url,
          selectedSize: size || '',
          selectedColor: color || ''
        }
      ]);
    }

    this.saveToLocalStorage();
  }

  updateQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    this.cartItems.set(
      this.cartItems().map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );

    this.saveToLocalStorage();
  }

  removeFromCart(productId: string) {
    this.cartItems.set(
      this.cartItems().filter(item => item.id !== productId)
    );

    this.saveToLocalStorage();
  }

  clearCart() {
    this.cartItems.set([]);
    localStorage.removeItem('cart');
  }

  private saveToLocalStorage() {
    localStorage.setItem('cart', JSON.stringify(this.cartItems()));
  }
}
