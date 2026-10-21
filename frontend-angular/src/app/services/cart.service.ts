import { Injectable, signal, computed, effect } from '@angular/core';
import { Product } from '../models/product.model';
import { CartItem } from '../models/cart-item.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly STORAGE_KEY = 'ecommerce_cart_items_inr';
  private readonly GST_RATE = 0.18; // 18% GST (Standard Indian E-Commerce)
  private readonly FREE_SHIPPING_THRESHOLD = 5000.00; // Free delivery over ₹5,000
  private readonly STANDARD_SHIPPING_FEE = 250.00; // ₹250 standard delivery

  // Angular Signal: Cart state
  readonly items = signal<CartItem[]>(this.loadInitialCart());
  readonly isCartOpen = signal<boolean>(false);

  // Computed signals
  readonly totalItemCount = computed(() => 
    this.items().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + (item.product.price * item.quantity), 0)
  );

  readonly tax = computed(() => 
    this.subtotal() * this.GST_RATE
  );

  readonly freeShippingThreshold = this.FREE_SHIPPING_THRESHOLD;

  readonly freeShippingRemaining = computed(() => {
    const remaining = this.FREE_SHIPPING_THRESHOLD - this.subtotal();
    return remaining > 0 ? remaining : 0;
  });

  readonly shippingFee = computed(() => {
    if (this.items().length === 0) return 0;
    return this.subtotal() >= this.FREE_SHIPPING_THRESHOLD ? 0 : this.STANDARD_SHIPPING_FEE;
  });

  readonly grandTotal = computed(() =>
    this.subtotal() + this.tax() + this.shippingFee()
  );

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items()));
      } catch (err) {
        console.warn('Could not persist cart to localStorage', err);
      }
    });
  }

  private loadInitialCart(): CartItem[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  addToCart(product: Product, quantity: number = 1): void {
    if (product.stock <= 0) return;

    this.items.update(currentItems => {
      const existingIndex = currentItems.findIndex(item => item.product.id === product.id);
      if (existingIndex > -1) {
        const item = currentItems[existingIndex];
        const newQuantity = Math.min(item.quantity + quantity, product.stock);
        const updated = [...currentItems];
        updated[existingIndex] = { ...item, quantity: newQuantity };
        return updated;
      } else {
        return [...currentItems, { product, quantity: Math.min(quantity, product.stock) }];
      }
    });

    this.openCart();
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    this.items.update(currentItems => 
      currentItems.map(item => {
        if (item.product.id === productId) {
          const validQty = Math.min(quantity, item.product.stock);
          return { ...item, quantity: validQty };
        }
        return item;
      })
    );
  }

  removeFromCart(productId: number): void {
    this.items.update(currentItems => 
      currentItems.filter(item => item.product.id !== productId)
    );
  }

  clearCart(): void {
    this.items.set([]);
  }

  openCart(): void {
    this.isCartOpen.set(true);
  }

  closeCart(): void {
    this.isCartOpen.set(false);
  }

  toggleCart(): void {
    this.isCartOpen.update(state => !state);
  }
}
