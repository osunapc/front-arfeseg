import { Component, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";

import { FormsModule } from "@angular/forms";
import { CartService } from "../../services/cart.service";
import { ApiService } from "../../services/api.service";
import { environment } from "../../../environments/environment";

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

		// 1. Crear orden
		this.api.createOrder(orderData).subscribe({
			next: (order) => {
				console.log("✅ Orden creada:", order);

				// 2. Obtener firma
				const amountInCents = Math.round(order.total_amount * 100);
				console.log("💰 Solicitando firma para:", {
					orderId: order.id,
					amountInCents,
					currency: "COP",
				});

				this.api
					.getPaymentSignature(order.id.toString(), amountInCents, "COP")
					.subscribe({
						next: (signatureResponse) => {
							console.log("🔐 Firma recibida:", signatureResponse);

							// 3. Abrir Widget de Wompi
							console.log("🚀 Abriendo Widget de Wompi...");
							this.openWompiWidget(
								order.id,
								amountInCents,
								signatureResponse.signature
							);
						},
						error: (err) => {
							console.error("❌ Error al obtener firma:", err);
							this.error.set("Error al procesar el pago. Intenta nuevamente.");
							this.processing.set(false);
						},
					});
			},
			error: (err) => {
				console.error("❌ Error al crear orden:", err);
				this.error.set("Ocurrió un error al procesar tu pedido.");
				this.processing.set(false);
			},
		});
	}

	private openWompiWidget(
		orderId: number,
		amountInCents: number,
		integrity: string
	) {
		console.log("📦 Configurando Widget con:", {
			orderId,
			amountInCents,
			integrity,
			publicKey: environment.wompiPublicKey,
		});

		// Verificar que el script de Wompi esté cargado
		if (!(window as any).WidgetCheckout) {
			console.error(
				"❌ WidgetCheckout no está disponible. Verifica que el script de Wompi esté cargado."
			);
			this.error.set("Error al cargar el sistema de pagos. Recarga la página.");
			this.processing.set(false);
			return;
		}

		const checkout = new (window as any).WidgetCheckout({
			currency: "COP",
			amountInCents: amountInCents,
			reference: orderId.toString(),
			publicKey: environment.wompiPublicKey,
			signature: {
				integrity: integrity,
			},
		});

		console.log("✅ Widget creado, abriendo...");
		checkout.open((result: any) => {
			console.log("📊 Resultado del pago:", result);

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
