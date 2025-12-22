import { Component, OnInit, inject, signal, computed } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";

import { ApiService } from "../../services/api.service";
import { CartService } from "../../services/cart.service";

import { PRODUCT_CATEGORIES } from "../../shared/constants/categories";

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

	products = signal<any[]>([]);
	loading = signal(true);

	filteredProducts = computed(() => {
		const sub = this.selectedSubcategory();
		const prods = this.products();
		if (!sub) return prods;
		return prods.filter((p) => p.subcategory === sub);
	});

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
			next: (data) => {
				this.products.set(data || []);
				this.loading.set(false);
			},
			error: (error) => {
				console.error("Error loading products:", error);
				this.loading.set(false);
			},
		});
	}

	filterByCategory(category: string | null) {
		this.selectedCategory.set(category);
		this.selectedSubcategory.set(null); // Reset subcategory when changing category
		this.loading.set(true);

		if (category) {
			this.api.getProductsByCategory(category).subscribe({
				next: (data) => {
					this.products.set(data || []);
					this.loading.set(false);
				},
				error: (error) => {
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

	addToCart(product: any) {
		this.cartService.addToCart(product);
	}
}
