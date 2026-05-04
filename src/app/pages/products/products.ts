import { Component, OnInit, inject, signal, computed } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";

import { ApiService } from "../../services/api.service";
import { CartService } from "../../services/cart.service";

import { PRODUCT_CATEGORIES } from "../../shared/constants/categories";

interface ProductVariant {
  size: string;
  color: string;
  price: number;
  offer_price?: number;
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
  category: string;
  subcategory?: string;
  has_variable_prices?: boolean;
  variants?: ProductVariant[];
  stock?: number;
}

@Component({
	selector: "app-products",
	standalone: true,
	imports: [RouterLink],
	templateUrl: "./products.html",
})
export class ProductsComponent implements OnInit {
	categories = PRODUCT_CATEGORIES;
	private api = inject(ApiService);
	private cartService = inject(CartService);
	private route = inject(ActivatedRoute);

	selectedCategory = signal<string | null>(null);
	selectedSubcategory = signal<string | null>(null);
	showMobileFilters = signal(false);

	products = signal<Product[]>([]);
	loading = signal(true);

	filteredProducts = computed(() => {
		const sub = this.selectedSubcategory();
		const prods = this.products();
		if (!sub) return prods;
		return prods.filter((p) => p.subcategory === sub);
	});

	isOfferActive(product: Product): boolean {
		if (!product.offer_price) return false;
		if (!product.offer_start_date && !product.offer_end_date) return false;
		const now = new Date();
		const start = product.offer_start_date ? new Date(product.offer_start_date) : null;
		const end = product.offer_end_date ? new Date(product.offer_end_date) : null;
		if (start && end) return now >= start && now <= end;
		if (start && !end) return now >= start;
		if (end && !start) return now <= end;
		return false;
	}

	getDiscountPercentage(product: Product): number {
		if (!product.offer_price || !this.isOfferActive(product)) return 0;
		return Math.round(((product.price - product.offer_price) / product.price) * 100);
	}

	/**
	 * Price shown in catalog.
	 * - Variable prices → minimum effective variant price.
	 *   Effective price = individual offer ?? global offer ?? base price.
	 * - Normal product  → offer_price if active, otherwise price.
	 */
	getDisplayPrice(product: Product): number {
		if (product.has_variable_prices && product.variants?.length) {
			const globalOffer =
				this.isOfferActive(product) && product.offer_price
					? product.offer_price
					: null;
			const effectivePrices = product.variants.map((v) => {
				if (v.offer_price) return v.offer_price;
				if (globalOffer) return globalOffer;
				return v.price;
			});
			return Math.min(...effectivePrices);
		}
		return this.isOfferActive(product) && product.offer_price
			? product.offer_price
			: product.price;
	}

	toggleFilters() {
		this.showMobileFilters.update((v) => !v);
	}

	ngOnInit() {
		this.route.queryParams.subscribe((params) => {
			const category = params["category"];
			if (category) {
				this.filterByCategory(category);
			} else {
				this.loadProducts();
			}
		});
	}

	loadProducts() {
		this.loading.set(true);
		this.api.getProducts().subscribe({
			next: (data: Product[]) => {
				this.products.set(data || []);
				this.loading.set(false);
			},
			error: (error: unknown) => {
				console.error("Error loading products:", error);
				this.loading.set(false);
			},
		});
	}

	filterByCategory(category: string | null) {
		this.selectedCategory.set(category);
		this.selectedSubcategory.set(null);
		this.loading.set(true);

		if (category) {
			this.api.getProductsByCategory(category).subscribe({
				next: (data: Product[]) => {
					this.products.set(data || []);
					this.loading.set(false);
				},
				error: (error: unknown) => {
					console.error("Error filtering products:", error);
					this.loading.set(false);
				},
			});
		} else {
			this.loadProducts();
		}
	}

	filterBySubcategory(subcategory: string | null) {
		this.selectedSubcategory.set(subcategory);
	}

	getSelectedCategorySubcategories() {
		const catId = this.selectedCategory();
		if (!catId) return [];
		const category = this.categories.find((c) => c.id === catId);
		return category?.subcategories || [];
	}

	addToCart(product: Product) {
		const price = this.getDisplayPrice(product);
		const productForCart = { ...product, price };
		this.cartService.addToCart(productForCart, '', '');
	}
}
