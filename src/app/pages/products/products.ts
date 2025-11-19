import { Component, OnInit, inject, signal } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { CommonModule } from "@angular/common";
import { SupabaseService } from "../../services/supabase.service";
import { CartService } from "../../services/cart.service";

@Component({
	selector: "app-products",
	standalone: true,
	imports: [CommonModule, RouterLink],
	templateUrl: "./products.html",
})
export class ProductsComponent implements OnInit {
	private supabase = inject(SupabaseService);
	private cartService = inject(CartService);
	private route = inject(ActivatedRoute);

	products = signal<any[]>([]);
	loading = signal(true);
	selectedCategory = signal<string | null>(null);
	showMobileFilters = signal(false);

	toggleFilters() {
		this.showMobileFilters.update((v) => !v);
	}

	async ngOnInit() {
		this.route.queryParams.subscribe((params) => {
			const category = params["category"];
			if (category) {
				this.filterByCategory(category);
			} else {
				this.loadProducts();
			}
		});
	}

	async loadProducts() {
		this.loading.set(true);
		try {
			const data = await this.supabase.getProducts();
			this.products.set(data || []);
		} catch (error) {
			console.error("Error loading products:", error);
		} finally {
			this.loading.set(false);
		}
	}

	async filterByCategory(category: string | null) {
		this.selectedCategory.set(category);
		this.loading.set(true);
		try {
			if (category) {
				const data = await this.supabase.getProductsByCategory(category);
				this.products.set(data || []);
			} else {
				await this.loadProducts();
			}
		} catch (error) {
			console.error("Error filtering products:", error);
		} finally {
			this.loading.set(false);
		}
	}

	addToCart(product: any) {
		this.cartService.addToCart(product);
	}
}
