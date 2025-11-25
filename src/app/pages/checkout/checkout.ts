import { Component, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";

import { FormsModule } from "@angular/forms";
import { CartService } from "../../services/cart.service";
import { ApiService } from "../../services/api.service";

@Component({
	selector: "app-checkout",
	standalone: true,
	imports: [FormsModule, RouterLink],
	templateUrl: "./checkout.html",
})
export class CheckoutComponent {
	cartService = inject(CartService);
	private api = inject(ApiService);
	private router = inject(Router);

	customerData = {
		name: "",
		email: "",
		phone: "",
		address: "",
	};

	processing = signal(false);
	error = signal("");
	orderSuccess = signal(false);

	submitOrder() {
		if (this.cartService.items().length === 0) return;

		this.processing.set(true);
		this.error.set("");

		const orderData = {
			customer_name: this.customerData.name,
			customer_email: this.customerData.email,
			customer_phone: this.customerData.phone,
			customer_address: this.customerData.address,
			total_amount: this.cartService.totalPrice(),
			items: this.cartService.items().map((item) => ({
				product_id: item.id,
				quantity: item.quantity,
				unit_price: item.price,
			})),
		};

		this.api.createOrder(orderData).subscribe({
			next: () => {
				this.orderSuccess.set(true);
				this.cartService.clearCart();
				this.processing.set(false);
			},
			error: (err) => {
				this.error.set(
					"Ocurrió un error al procesar tu pedido. Por favor intenta nuevamente."
				);
				console.error("Error creating order:", err);
				this.processing.set(false);
			},
		});
	}

	closeSuccessModal() {
		this.orderSuccess.set(false);
		this.router.navigate(["/"]);
	}
}
