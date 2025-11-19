import { Component, OnInit, inject, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { SupabaseService } from "../../services/supabase.service";
import { CartService } from "../../services/cart.service";

@Component({
	selector: "app-product-detail",
	standalone: true,
	imports: [CommonModule, RouterLink],
	templateUrl: "./product-detail.html",
})
export class ProductDetailComponent implements OnInit {
	private route = inject(ActivatedRoute);
	private supabase = inject(SupabaseService);
	private cartService = inject(CartService);

	product = signal<any>(null);
	loading = signal(true);

	async ngOnInit() {
		this.route.params.subscribe(async (params) => {
			const id = params["id"];
			if (id) {
				await this.loadProduct(id);
			}
		});
	}

	async loadProduct(id: string) {
		this.loading.set(true);
		try {
			const data = await this.supabase.getProduct(id);
			this.product.set(data);
		} catch (error) {
			console.error("Error loading product:", error);
		} finally {
			this.loading.set(false);
		}
	}

	addToCart() {
		const p = this.product();
		if (p) {
			this.cartService.addToCart(p);
		}
	}
}
