import { Component, OnInit, inject, signal, computed } from "@angular/core";
import { Router, RouterLink } from "@angular/router";

import { FormsModule } from "@angular/forms";
import { ApiService } from "../../services/api.service";

import { PRODUCT_CATEGORIES } from "../../shared/constants/categories";

@Component({
	selector: "app-admin",
	standalone: true,
	imports: [FormsModule, RouterLink],
	templateUrl: "./admin.html",
})
export class AdminComponent implements OnInit {
	categories = PRODUCT_CATEGORIES;
	private api = inject(ApiService);
	private router = inject(Router);

	// Tabs
	activeTab = signal<"orders" | "products">("orders");

	// Data
	products = signal<any[]>([]);
	orders = signal<any[]>([]);
	editingProduct = signal<any>(null);

	// Loading states
	loadingProducts = signal(false);
	loadingOrders = signal(false);
	savingProduct = signal(false);

	// Error messages
	formError = signal<string | null>(null);

	// Stats
	totalProducts = signal(0);
	totalOrders = signal(0);
	totalSales = signal(0);

	// Pagination
	productPage = signal(1);
	orderPage = signal(1);
	itemsPerPage = 10;

	// Computed - Paginación de productos
	totalProductPages = computed(() =>
		Math.ceil(this.products().length / this.itemsPerPage)
	);

	paginatedProducts = computed(() => {
		const start = (this.productPage() - 1) * this.itemsPerPage;
		const end = start + this.itemsPerPage;
		return this.products().slice(start, end);
	});

	// Computed - Paginación de órdenes
	totalOrderPages = computed(() =>
		Math.ceil(this.orders().length / this.itemsPerPage)
	);

	paginatedOrders = computed(() => {
		const start = (this.orderPage() - 1) * this.itemsPerPage;
		const end = start + this.itemsPerPage;
		return this.orders().slice(start, end);
	});

	formData = {
		name: "",
		description: "",
		price: 0,
		offer_price: 0,
		offer_start_date: "",
		offer_end_date: "",
		image_url: "",
		category: "SGI",
		subcategory: "",
		size: "",
		color: "",
		stock: 0,
	};

	selectedFile = signal<File | null>(null);

	onFileSelected(event: any) {
		const file = event.target.files[0];
		if (file) {
			this.selectedFile.set(file);
		}
	}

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

		// Cargar estadísticas
		this.api.getOrderStats().subscribe({
			next: (stats) => {
				if (stats) {
					this.totalOrders.set(stats.total || 0);
					this.totalSales.set(stats.totalRevenue || 0);
				}
			},
			error: (error) => {
				console.error("Error loading stats:", error);
			},
		});

		// Cargar lista de órdenes
		this.api.getAllOrders().subscribe({
			next: (orders) => {
				this.orders.set(orders || []);
				this.loadingOrders.set(false);
			},
			error: (error) => {
				console.error("Error loading orders:", error);
				this.loadingOrders.set(false);
			},
		});
	}

	deleteOrder(id: number) {
		if (!confirm("¿Estás seguro de que deseas eliminar esta orden?")) return;

		this.api.deleteOrder(id).subscribe({
			next: () => {
				this.loadOrders();
			},
			error: (error) => {
				console.error("Error deleting order:", error);
				alert("Error al eliminar la orden");
			},
		});
	}

	editProduct(product: any) {
		this.editingProduct.set(product);
		this.formData = {
			name: product.name,
			description: product.description,
			price: product.price,
			offer_price: product.offer_price || 0,
			offer_start_date: product.offer_start_date ? this.formatDateForInput(product.offer_start_date) : "",
			offer_end_date: product.offer_end_date ? this.formatDateForInput(product.offer_end_date) : "",
			image_url: product.image_url,
			category: product.category,
			subcategory: product.subcategory || "",
			size: product.size || "",
			color: product.color || "",
			stock: product.stock,
		};
	}

	cancelEdit() {
		this.editingProduct.set(null);
		this.resetForm();
	}

	validateProduct(): string | null {
		const errors: string[] = [];

		if (!this.formData.name?.trim()) {
			errors.push("El nombre es obligatorio");
		}
		if (!this.formData.description?.trim()) {
			errors.push("La descripción es obligatoria");
		}
		if (!this.formData.price || this.formData.price <= 0) {
			errors.push("El precio debe ser mayor a 0");
		}
		if (this.formData.offer_price && this.formData.offer_price > this.formData.price) {
			errors.push("El precio oferta no puede ser mayor al precio normal");
		}
		if (this.formData.offer_start_date && this.formData.offer_end_date) {
			const start = new Date(this.formData.offer_start_date);
			const end = new Date(this.formData.offer_end_date);
			if (start > end) {
				errors.push("La fecha de inicio no puede ser mayor a la fecha fin");
			}
		}
		if (!this.formData.category) {
			errors.push("La categoría es obligatoria");
		}
		if (this.formData.stock === undefined || this.formData.stock === null || this.formData.stock < 0) {
			errors.push("El stock debe ser 0 o mayor");
		}

		return errors.length > 0 ? errors.join(", ") : null;
	}

	formatDateForInput(dateStr: string): string {
		if (!dateStr) return "";
		const date = new Date(dateStr);
		return date.toISOString().slice(0, 16);
	}

	isOfferActive(product: any): boolean {
		if (!product.offer_price) return false;
		if (!product.offer_start_date && !product.offer_end_date) return false;
		const now = new Date();
		const start = product.offer_start_date ? new Date(product.offer_start_date) : null;
		const end = product.offer_end_date ? new Date(product.offer_end_date) : null;
		if (start && end) {
			return now >= start && now <= end;
		}
		if (start && !end) {
			return now >= start;
		}
		if (end && !start) {
			return now <= end;
		}
		return false;
	}

	getDiscountPercentage(product: any): number {
		if (!product.offer_price || !this.isOfferActive(product)) return 0;
		return Math.round(((product.price - product.offer_price) / product.price) * 100);
	}

	handleApiError(error: any): string {
		if (error?.error?.message && Array.isArray(error.error.message)) {
			const fieldErrors = error.error.message.map((msg: string) => {
				if (msg.includes("name")) return "El nombre es obligatorio";
				if (msg.includes("description")) return "La descripción es obligatoria";
				if (msg.includes("price")) return "El precio es obligatorio y debe ser mayor a 0";
				if (msg.includes("category")) return "La categoría es obligatoria";
				if (msg.includes("stock")) return "El stock es obligatorio";
				return msg;
			});
			return "Error de validación: " + fieldErrors.join(", ");
		}
		if (error?.status === 400) {
			return "Datos inválidos. Por favor revisa los campos obligatorios.";
		}
		return "Error al guardar el producto. Intenta de nuevo.";
	}

	saveProduct() {
		const validationError = this.validateProduct();
		if (validationError) {
			this.formError.set(validationError);
			return;
		}
		this.formError.set(null);
		this.savingProduct.set(true);

		const data = new FormData();
		data.append("name", this.formData.name.trim());
		data.append("description", this.formData.description.trim());
		data.append("price", this.formData.price.toString());
		data.append("category", this.formData.category);
		if (this.formData.subcategory) {
			data.append("subcategory", this.formData.subcategory);
		}
		data.append("size", this.formData.size || "");
		data.append("color", this.formData.color || "");
		data.append("stock", this.formData.stock.toString());

		if (this.formData.offer_price && this.formData.offer_price > 0) {
			data.append("offer_price", this.formData.offer_price.toString());
		}
		if (this.formData.offer_start_date) {
			data.append("offer_start_date", this.formData.offer_start_date);
		}
		if (this.formData.offer_end_date) {
			data.append("offer_end_date", this.formData.offer_end_date);
		}

		if (this.selectedFile()) {
			data.append("image", this.selectedFile()!);
		} else if (this.formData.image_url) {
			data.append("image_url", this.formData.image_url);
		}

		if (this.editingProduct()) {
			this.api.updateProduct(this.editingProduct().id, data).subscribe({
				next: () => {
					this.resetForm();
					this.editingProduct.set(null);
					this.loadProducts();
					this.savingProduct.set(false);
				},
				error: (error) => {
					console.error("Error updating product:", error);
					this.formError.set(this.handleApiError(error));
					this.savingProduct.set(false);
				},
			});
		} else {
			this.api.createProduct(data).subscribe({
				next: () => {
					this.resetForm();
					this.editingProduct.set(null);
					this.loadProducts();
					this.savingProduct.set(false);
				},
				error: (error) => {
					console.error("Error creating product:", error);
					this.formError.set(this.handleApiError(error));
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
			offer_price: 0,
			offer_start_date: "",
			offer_end_date: "",
			image_url: "",
			category: "SGI",
			subcategory: "",
			size: "",
			color: "",
			stock: 0,
		};
		this.selectedFile.set(null);
		this.formError.set(null);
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
			failed: "Fallido",
		};
		return statusMap[status] || status;
	}

	getSubcategories() {
		const category = this.categories.find(
			(c) => c.id === this.formData.category
		);
		return category?.subcategories || [];
	}

	onCategoryChange() {
		this.formData.subcategory = "";
	}

	getStatusClass(status: string): string {
		switch (status) {
			case "completed":
				return "bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400";
			case "processing":
				return "bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400";
			case "cancelled":
			case "failed":
				return "bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400";
			default:
				return "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400";
		}
	}
}
