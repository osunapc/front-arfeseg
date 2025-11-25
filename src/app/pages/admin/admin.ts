import { Component, OnInit, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";

import { FormsModule } from "@angular/forms";
import { ApiService } from "../../services/api.service";

@Component({
	selector: "app-admin",
	standalone: true,
	imports: [FormsModule, RouterLink],
	templateUrl: "./admin.html",
})
export class AdminComponent implements OnInit {
	private api = inject(ApiService);
	private router = inject(Router);

	products = signal<any[]>([]);
	orders = signal<any[]>([]);
	editingProduct = signal<any>(null);
	loadingProducts = signal(false);
	loadingOrders = signal(false);
	savingProduct = signal(false);
	totalProducts = signal(0);
	totalOrders = signal(0);
	totalSales = signal(0);

	formData = {
		name: "",
		description: "",
		price: 0,
		image_url: "",
		category: "helmets",
		stock: 0,
	};

	ngOnInit() {
		const user = this.api.getCurrentUser();

		if (!user) {
			this.router.navigate(["/login"]);
			return;
		}

		if (!this.api.isAdmin()) {
			this.router.navigate(["/"]);
			return;
		}

		this.loadProducts();
		this.loadOrders();
	}

	isAdmin(): boolean {
		return this.api.isAdmin();
	}

	loadProducts() {
		this.loadingProducts.set(true);
		this.api.getProducts().subscribe({
			next: (data) => {
				this.products.set(data || []);
				this.totalProducts.set(data?.length || 0);
				this.loadingProducts.set(false);
			},
			error: (error) => {
				console.error("Error loading products:", error);
				this.loadingProducts.set(false);
			},
		});
	}

	loadOrders() {
		this.loadingOrders.set(true);
		this.api.getOrderStats().subscribe({
			next: (stats) => {
				const orders = stats || [];
				this.orders.set(orders);
				this.totalOrders.set(orders.length);
				this.totalSales.set(
					orders.reduce(
						(sum: number, order: any) => sum + order.total_amount,
						0
					)
				);
				this.loadingOrders.set(false);
			},
			error: (error) => {
				console.error("Error loading orders:", error);
				this.loadingOrders.set(false);
			},
		});
	}

	editProduct(product: any) {
		this.editingProduct.set(product);
		this.formData = {
			name: product.name,
			description: product.description,
			price: product.price,
			image_url: product.image_url,
			category: product.category,
			stock: product.stock,
		};
	}

	cancelEdit() {
		this.editingProduct.set(null);
		this.resetForm();
	}

	saveProduct() {
		this.savingProduct.set(true);

		if (this.editingProduct()) {
			this.api
				.updateProduct(this.editingProduct().id, this.formData)
				.subscribe({
					next: () => {
						this.resetForm();
						this.editingProduct.set(null);
						this.loadProducts();
						this.savingProduct.set(false);
					},
					error: (error) => {
						console.error("Error updating product:", error);
						this.savingProduct.set(false);
					},
				});
		} else {
			this.api.createProduct(this.formData).subscribe({
				next: () => {
					this.resetForm();
					this.editingProduct.set(null);
					this.loadProducts();
					this.savingProduct.set(false);
				},
				error: (error) => {
					console.error("Error creating product:", error);
					this.savingProduct.set(false);
				},
			});
		}
	}

	deleteProduct(id: number) {
		if (!confirm("¿Estás seguro de que deseas eliminar este producto?")) return;

		this.api.deleteProduct(id).subscribe({
			next: () => {
				this.loadProducts();
			},
			error: (error) => {
				console.error("Error deleting product:", error);
			},
		});
	}

	resetForm() {
		this.formData = {
			name: "",
			description: "",
			price: 0,
			image_url: "",
			category: "helmets",
			stock: 0,
		};
	}

	logout() {
		this.api.signOut();
		this.router.navigate(["/"]);
	}

	getStatusText(status: string): string {
		const statusMap: Record<string, string> = {
			pending: "Pendiente",
			processing: "Procesando",
			completed: "Completado",
			cancelled: "Cancelado",
		};
		return statusMap[status] || status;
	}

	getStatusClass(status: string): string {
		switch (status) {
			case "completed":
				return "bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400";
			case "processing":
				return "bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400";
			case "cancelled":
				return "bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400";
			default:
				return "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400";
		}
	}
}
