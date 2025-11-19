import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.html',
})
export class CheckoutComponent {
  cartService = inject(CartService);
  private supabase = inject(SupabaseService);
  private router = inject(Router);

  customerData = {
    name: '',
    email: '',
    phone: '',
    address: ''
  };

  processing = signal(false);
  error = signal('');
  orderSuccess = signal(false);

  async submitOrder() {
    if (this.cartService.items().length === 0) return;

    this.processing.set(true);
    this.error.set('');

    try {
      const orderData = {
        customer_name: this.customerData.name,
        customer_email: this.customerData.email,
        customer_phone: this.customerData.phone,
        customer_address: this.customerData.address,
        total_amount: this.cartService.totalPrice(),
        items: this.cartService.items().map(item => ({
          product_id: item.id,
          quantity: item.quantity,
          unit_price: item.price
        }))
      };

      await this.supabase.createOrder(orderData);
      this.orderSuccess.set(true);
      this.cartService.clearCart();
    } catch (err: any) {
      this.error.set('Ocurrió un error al procesar tu pedido. Por favor intenta nuevamente.');
      console.error('Error creating order:', err);
    } finally {
      this.processing.set(false);
    }
  }

  closeSuccessModal() {
    this.orderSuccess.set(false);
    this.router.navigate(['/']);
  }
}
