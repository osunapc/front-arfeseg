import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { CurrencyFormatPipe } from '../../pipes/currency-format.pipe';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, CurrencyFormatPipe],
  templateUrl: './cart.html',
})
export class CartComponent {
  cartService = inject(CartService);
  private router = inject(Router);

  updateQuantity(cartItemId: string, quantity: number) {
    this.cartService.updateQuantity(cartItemId, quantity);
  }

  removeItem(cartItemId: string) {
    this.cartService.removeFromCart(cartItemId);
  }

  goToCheckout() {
    this.router.navigate(['/checkout']);
  }
}
