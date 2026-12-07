import {
	Component,
	OnInit,
	inject,
	signal,
	computed,
	PLATFORM_ID,
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { Router, RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { DatePipe } from "@angular/common";
import { CurrencyFormatPipe } from "../../pipes/currency-format.pipe";
import { ApiService } from "../../services/api.service";
import { PRODUCT_CATEGORIES } from "../../shared/constants/categories";

interface ProductVariant {
	size: string;
	color: string;
	price: number;
	offer_price?: number;
}

interface ProductFormData {
	name: string;
	description: string;
	price: number;
	offer_price: number;
	offer_start_date: string;
	offer_end_date: string;
	image_url: string;
	category: string;
	subcategory: string;
	size: string;
	color: string;
	has_variable_prices: boolean;
	active: boolean;
	variantSizes: string;
	variantColors: string;
}

interface Product {
	id: number;
	name: string;
	description: string;
	price: number;
	offer_price?: number;
	offer_start_date?: string;
	offer_end_date?: string;
	image_url: string;
	image_url2?: string;
	image_url3?: string;
	category: string;
	subcategory?: string;
	size?: string;
	color?: string;
	has_variable_prices?: boolean;
	active?: boolean;
	variants?: ProductVariant[];
}

interface Order {
	id: number;
	reference?: string;
	created_at?: string;
	customer_name: string;
	customer_email: string;
	customer_phone: string;
	customer_address: string;
	customer_document?: string | null;
	customer_city?: string | null;
	customer_department?: string | null;
	total_amount: number;
	status: string;
	transaction_id?: string;
	payment_method?: string;
	order_items?: OrderItem[];
}

interface OrderItem {
	id: number;
	quantity: number;
	size?: string;
	color?: string;
	unit_price?: number;
	product?: { name: string; size?: string };
}

interface OrderStats {
	total: number;
	totalRevenue: number;
}

@Component({
	selector: "app-admin",
	standalone: true,
  imports: [FormsModule, RouterLink, CurrencyFormatPipe, DatePipe],
	templateUrl: "./admin.html",
})
export class AdminComponent implements OnInit {
	categories = PRODUCT_CATEGORIES;
	private api = inject(ApiService);
	private router = inject(Router);
	private platformId = inject(PLATFORM_ID);

	activeTab = signal<"orders" | "products">("orders");

	products = signal<Product[]>([]);
	orders = signal<Order[]>([]);
	editingProduct = signal<Product | null>(null);
	printOrder = signal<Order | null>(null);

	loadingProducts = signal(false);
	loadingOrders = signal(false);
	savingProduct = signal(false);

	formError = signal<string | null>(null);
	fieldErrors = signal<Record<string, string>>({});

	totalProducts = signal(0);
	totalOrders = signal(0);
	totalSales = signal(0);

	productPage = signal(1);
	orderPage = signal(1);
	itemsPerPage = 10;

	/** Variantes generadas para el formulario */
	variants = signal<ProductVariant[]>([]);

	totalProductPages = computed(() =>
		Math.ceil(this.products().length / this.itemsPerPage),
	);

	paginatedProducts = computed(() => {
		const start = (this.productPage() - 1) * this.itemsPerPage;
		const end = start + this.itemsPerPage;
		return this.products().slice(start, end);
	});

	totalOrderPages = computed(() =>
		Math.ceil(this.orders().length / this.itemsPerPage),
	);

	paginatedOrders = computed(() => {
		const start = (this.orderPage() - 1) * this.itemsPerPage;
		const end = start + this.itemsPerPage;
		return this.orders().slice(start, end);
	});

	formData: ProductFormData = this.buildEmptyForm();

	selectedFiles = signal<File[]>([]);
	deleteImage2 = signal(false);
	deleteImage3 = signal(false);

	private buildEmptyForm(): ProductFormData {
		return {
			name: "",
			description: "",
			price: 0,
			offer_price: 0,
			offer_start_date: "",
			offer_end_date: "",
			image_url: "",
			category: PRODUCT_CATEGORIES[0]?.id ?? "",
			subcategory: "",
			size: "",
			color: "",
			has_variable_prices: false,
			active: true,
			variantSizes: "",
			variantColors: "",
		};
	}

	onFilesSelected(event: Event) {
		const input = event.target as HTMLInputElement;
		const files = Array.from(input.files ?? []).slice(0, 3);
		this.selectedFiles.set(files);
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
		this.api.getAllProducts().subscribe({
			next: (data) => {
				this.products.set(data || []);
				this.totalProducts.set(data?.length || 0);
				this.loadingProducts.set(false);
			},
			error: (error: unknown) => {
				console.error("Error loading products:", error);
				this.loadingProducts.set(false);
			},
		});
	}

	loadOrders() {
		this.loadingOrders.set(true);

		this.api.getOrderStats().subscribe({
			next: (stats: OrderStats) => {
				if (stats) {
					this.totalOrders.set(stats.total || 0);
					this.totalSales.set(stats.totalRevenue || 0);
				}
			},
			error: (error: unknown) => {
				console.error("Error loading stats:", error);
			},
		});

		this.api.getAllOrders().subscribe({
			next: (orders: Order[]) => {
				this.orders.set(orders || []);
				this.loadingOrders.set(false);
			},
			error: (error: unknown) => {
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
			error: (error: unknown) => {
				console.error("Error deleting order:", error);
				alert("Error al eliminar la orden");
			},
		});
	}

	imprimirOrden(order: Order) {
		if (!isPlatformBrowser(this.platformId)) return;

		this.printOrder.set(order);
		window.onafterprint = () => {
			this.printOrder.set(null);
			window.onafterprint = null;
		};
		setTimeout(() => window.print(), 0);
	}

	editProduct(product: Product) {
		this.editingProduct.set(product);

		// Extract variantSizes / variantColors from existing variants
		let variantSizes = "";
		let variantColors = "";
		if (product.has_variable_prices && product.variants?.length) {
			variantSizes = [...new Set(product.variants.map((v) => v.size))].join(
				",",
			);
			variantColors = [...new Set(product.variants.map((v) => v.color))].join(
				",",
			);
			this.variants.set([...product.variants]);
		} else {
			this.variants.set([]);
		}

		this.formData = {
			name: product.name,
			description: product.description,
			price: product.price,
			offer_price: product.offer_price ?? 0,
			offer_start_date:
				product.offer_start_date ?
					this.formatDateForInput(product.offer_start_date)
				:	"",
			offer_end_date:
				product.offer_end_date ?
					this.formatDateForInput(product.offer_end_date)
				:	"",
			image_url: product.image_url,
			category: product.category,
			subcategory: product.subcategory ?? "",
			size: product.size ?? "",
			color: product.color ?? "",
			has_variable_prices: product.has_variable_prices ?? false,
			active: product.active ?? true,
			variantSizes,
			variantColors,
		};

		this.selectedFiles.set([]);
		this.deleteImage2.set(false);
		this.deleteImage3.set(false);
	}

	cancelEdit() {
		this.editingProduct.set(null);
		this.resetForm();
	}

	/** Genera la matriz talla × color a partir de los inputs del formulario */
	generateVariants() {
		const sizes = this.formData.variantSizes
			.split(",")
			.map((s) => s.trim())
			.filter((s) => s.length > 0);

		const colors = this.formData.variantColors
			.split(",")
			.map((c) => c.trim())
			.filter((c) => c.length > 0);

		if (sizes.length === 0 || colors.length === 0) {
			this.formError.set(
				"Ingresa al menos una talla y un color para generar combinaciones.",
			);
			return;
		}

		const existing = this.variants();
		const combinations: ProductVariant[] = [];

		for (const color of colors) {
			for (const size of sizes) {
				const prev = existing.find((v) => v.size === size && v.color === color);
				combinations.push({
					size,
					color,
					price: prev?.price ?? 0,
					offer_price: prev?.offer_price,
				});
			}
		}

		this.variants.set(combinations);
		this.formError.set(null);
	}

	updateVariantPrice(
		index: number,
		field: "price" | "offer_price",
		rawValue: string,
	) {
		const value = rawValue === "" ? undefined : Number(rawValue);
		const updated = this.variants().map((v, i) => {
			if (i !== index) return v;
			return { ...v, [field]: value };
		});
		this.variants.set(updated);
	}

	/** Arrastra los datos entre modos al alternar "precios variables" */
	onVariablePricesChange(next: boolean) {
		const previous = this.formData.has_variable_prices;
		this.formData.has_variable_prices = next;
		if (next === previous) return;

		if (next) {
			this.formData.variantSizes = this.formData.size;
			this.formData.variantColors = this.formData.color;
			if (this.formData.variantSizes && this.formData.variantColors) {
				this.generateVariants();
			}
			return;
		}

		const current = this.variants();
		this.formData.size = [
			...new Set(current.map((v) => v.size)),
		].join(",");
		this.formData.color = [
			...new Set(current.map((v) => v.color)),
		].join(",");

		if (!this.formData.price || this.formData.price <= 0) {
			const prices = current
				.map((v) => v.price)
				.filter((price) => price > 0);
			if (prices.length > 0) {
				this.formData.price = Math.min(...prices);
			}
		}
	}

	validateProduct(): string | null {
		const errors: string[] = [];

		if (!this.formData.name?.trim()) {
			errors.push("El nombre es obligatorio");
		}
		if (!this.formData.description?.trim()) {
			errors.push("La descripción es obligatoria");
		}
		if (!this.formData.category) {
			errors.push("La categoría es obligatoria");
		}

		if (this.formData.has_variable_prices) {
			if (this.variants().length === 0) {
				errors.push("Genera y completa las variantes de precio");
			} else {
				const invalid = this.variants().find((v) => !v.price || v.price <= 0);
				if (invalid) {
					errors.push(
						`La variante "${invalid.size} / ${invalid.color}" necesita un precio mayor a 0`,
					);
				}
			}
		} else {
			if (!this.formData.price || this.formData.price <= 0) {
				errors.push("El precio debe ser mayor a 0");
			}
			if (
				this.formData.offer_price &&
				this.formData.offer_price > this.formData.price
			) {
				errors.push("El precio oferta no puede ser mayor al precio normal");
			}
			if (this.formData.offer_start_date && this.formData.offer_end_date) {
				const start = new Date(this.formData.offer_start_date);
				const end = new Date(this.formData.offer_end_date);
				if (start > end) {
					errors.push("La fecha de inicio no puede ser mayor a la fecha fin");
				}
			}
		}

		return errors.length > 0 ? errors.join(", ") : null;
	}

	formatDateForInput(dateStr: string): string {
		if (!dateStr) return "";
		const date = new Date(dateStr);
		return date.toISOString().slice(0, 16);
	}

	isOfferActive(product: Product): boolean {
		if (!product.offer_price) return false;
		if (!product.offer_start_date && !product.offer_end_date) return false;
		const now = new Date();
		const start =
			product.offer_start_date ? new Date(product.offer_start_date) : null;
		const end =
			product.offer_end_date ? new Date(product.offer_end_date) : null;
		if (start && end) return now >= start && now <= end;
		if (start && !end) return now >= start;
		if (end && !start) return now <= end;
		return false;
	}

	getDiscountPercentage(product: Product): number {
		if (!product.offer_price || !this.isOfferActive(product)) return 0;
		return Math.round(
			((product.price - product.offer_price) / product.price) * 100,
		);
	}

	handleApiError(error: unknown): string {
		const err = error as {
			error?: { message?: string | string[]; error?: string };
			status?: number;
		};

		const fieldMap: Record<string, string> = {
			name: "name",
			description: "description",
			price: "price",
			category: "category",
			image_url: "image_url",
			offer_price: "offer_price",
			offer_start_date: "offer_start_date",
			offer_end_date: "offer_end_date",
			subcategory: "subcategory",
			size: "size",
			color: "color",
			variants: "variants",
		};

		const messages: string[] = Array.isArray(err?.error?.message)
			? err.error.message
			: typeof err?.error?.message === "string"
				? [err.error.message]
				: typeof err?.error?.error === "string"
					? [err.error.error]
					: [];

		const newFieldErrors: Record<string, string> = {};

		for (const msg of messages) {
			const lower = msg.toLowerCase();
			for (const [keyword, fieldName] of Object.entries(fieldMap)) {
				if (lower.includes(keyword)) {
					if (!newFieldErrors[fieldName]) {
						newFieldErrors[fieldName] = msg;
					}
					break;
				}
			}
		}

		if (Object.keys(newFieldErrors).length > 0) {
			this.fieldErrors.set(newFieldErrors);
		}

		if (err?.status === 400) {
			const shown = messages.slice(0, 3);
			const hidden = messages.length - shown.length;
			const details =
				shown.join("; ") + (hidden > 0 ? ` (+${hidden} más)` : "");
			return `Datos inválidos: ${details || "Por favor revisa los campos obligatorios."}`;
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
		this.fieldErrors.set({});
		this.savingProduct.set(true);

		const data = new FormData();
		data.append("name", this.formData.name.trim());
		data.append("description", this.formData.description.trim());
		data.append("category", this.formData.category);
		data.append(
			"has_variable_prices",
			this.formData.has_variable_prices.toString(),
		);
		data.append("active", this.formData.active.toString());

		if (this.formData.subcategory) {
			data.append("subcategory", this.formData.subcategory);
		}

		if (this.formData.has_variable_prices) {
			data.append("variants", JSON.stringify(this.variants()));
		} else {
			data.append("price", this.formData.price.toString());
			if (this.formData.size) data.append("size", this.formData.size);
			if (this.formData.color) data.append("color", this.formData.color);
			if (this.formData.offer_price && this.formData.offer_price > 0) {
				data.append("offer_price", this.formData.offer_price.toString());
			}
		}

		// Fechas de oferta se guardan de forma global (aplican a variantes si existen)
		if (this.formData.offer_start_date) {
			data.append("offer_start_date", this.formData.offer_start_date);
		}
		if (this.formData.offer_end_date) {
			data.append("offer_end_date", this.formData.offer_end_date);
		}

		const currentProduct = this.editingProduct();

		const files = this.selectedFiles();
		if (files.length > 0) {
			files.forEach((file) => {
				data.append("images", file);
			});
		} else if (!currentProduct && this.formData.image_url) {
			data.append("image_url", this.formData.image_url);
		}

		if (this.deleteImage2()) data.append("delete_image2", "true");
		if (this.deleteImage3()) data.append("delete_image3", "true");

		if (currentProduct) {
			this.api.updateProduct(currentProduct.id, data).subscribe({
				next: () => {
					this.resetForm();
					this.editingProduct.set(null);
					this.loadProducts();
					this.savingProduct.set(false);
				},
				error: (error: unknown) => {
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
				error: (error: unknown) => {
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
			error: (error: unknown) => {
				console.error("Error deleting product:", error);
			},
		});
	}

	resetForm() {
		this.formData = this.buildEmptyForm();
		this.variants.set([]);
		this.selectedFiles.set([]);
		this.deleteImage2.set(false);
		this.deleteImage3.set(false);
		this.formError.set(null);
		this.fieldErrors.set({});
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
			(c) => c.id === this.formData.category,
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
