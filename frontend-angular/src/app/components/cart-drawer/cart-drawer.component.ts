import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart-drawer.component.html',
  styleUrls: ['./cart-drawer.component.scss']
})
export class CartDrawerComponent {
  cartService = inject(CartService);

  step: 'cart' | 'shipping' | 'confirmed' = 'cart';
  isProcessing = false;
  orderNumber = '';

  // Regional Indian Checkout Form
  shippingForm = {
    fullName: 'Jayasimha Imdapur',
    email: 'jayasimhaimdapur1312@gmail.com',
    address: '12th Main, 100 Feet Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    paymentMethod: 'upi' as 'upi' | 'netbanking' | 'card' | 'cod',
    upiApp: 'gpay' as 'gpay' | 'phonepe' | 'paytm',
    upiId: 'jayasimha@okhdfcbank',
    selectedBank: 'HDFC'
  };

  onIncrement(productId: number, currentQty: number): void {
    this.cartService.updateQuantity(productId, currentQty + 1);
  }

  onDecrement(productId: number, currentQty: number): void {
    this.cartService.updateQuantity(productId, currentQty - 1);
  }

  onRemove(productId: number): void {
    this.cartService.removeFromCart(productId);
  }

  goToShipping(): void {
    this.step = 'shipping';
  }

  backToCart(): void {
    this.step = 'cart';
  }

  onPlaceOrder(): void {
    this.isProcessing = true;
    setTimeout(() => {
      this.isProcessing = false;
      this.orderNumber = 'APX-IN-' + Math.floor(100000 + Math.random() * 900000);
      this.step = 'confirmed';
      this.cartService.clearCart();
    }, 1200);
  }

  resetCheckout(): void {
    this.step = 'cart';
    this.orderNumber = '';
    this.cartService.closeCart();
  }
}
