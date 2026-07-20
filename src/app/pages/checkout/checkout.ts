import { Component, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";

import { FormsModule } from "@angular/forms";
import { CurrencyFormatPipe } from "../../pipes/currency-format.pipe";
import { CartService } from "../../services/cart.service";
import { ApiService } from "../../services/api.service";
import { environment } from "../../../environments/environment";

@Component({
	selector: "app-checkout",
	standalone: true,
	imports: [FormsModule, RouterLink, CurrencyFormatPipe],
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

		const user = this.api.getCurrentUser();

		const orderData = {
			customer_name: this.customerData.name,
			customer_email: this.customerData.email,
			customer_phone: this.customerData.phone,
			customer_address: this.customerData.address,
			total_amount: this.cartService.totalPrice(),
			user_id: user ? user.id : null,
			items: this.cartService.items().map((item) => ({
				product_id: item.id,
				quantity: item.quantity,
				unit_price: item.price,
				size: item.selectedSize || null,
				color: item.selectedColor || null,
			})),
		};

		// 1. Crear orden
		this.api.createOrder(orderData).subscribe({
			next: (order) => {
				// 2. Obtener firma usando la referencia única
				const amountInCents = Math.round(order.total_amount * 100);

				this.api
					.getPaymentSignature(order.reference, amountInCents, "COP")
					.subscribe({
						next: (signatureResponse) => {
							// 3. Abrir Widget de Wompi
							this.openWompiWidget(
								order.reference,
								amountInCents,
								signatureResponse.signature
							);
						},
						error: (err) => {
							this.error.set("Error al procesar el pago. Intenta nuevamente.");
							this.processing.set(false);
						},
					});
			},
			error: (err) => {
				this.error.set("Ocurrió un error al procesar tu pedido.");
				this.processing.set(false);
			},
		});
	}

	private openWompiWidget(
		reference: string,
		amountInCents: number,
		integrity: string
	) {
		// Verificar que el script de Wompi esté cargado
		if (!(window as any).WidgetCheckout) {
			this.error.set("Error al cargar el sistema de pagos. Recarga la página.");
			this.processing.set(false);
			return;
		}

		const checkout = new (window as any).WidgetCheckout({
			currency: "COP",
			amountInCents: amountInCents,
			reference: reference,
			publicKey: environment.wompiPublicKey,
			signature: {
				integrity: integrity,
			},
		});

		checkout.open((result: any) => {
			if (result.transaction?.status === "APPROVED") {
				this.orderSuccess.set(true);
				this.cartService.clearCart();
			} else if (result.transaction?.status === "DECLINED") {
				this.error.set("El pago fue rechazado. Por favor intenta nuevamente.");
			}
			this.processing.set(false);
		});
	}

	closeSuccessModal() {
		this.orderSuccess.set(false);
		this.router.navigate(["/"]);
	}
}
