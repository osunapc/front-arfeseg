import { Component, OnInit, inject, signal } from "@angular/core";

import { ActivatedRoute, RouterLink } from "@angular/router";
import { ApiService } from "../../services/api.service";
import { CartService } from "../../services/cart.service";

@Component({
	selector: "app-product-detail",
	standalone: true,
	imports: [RouterLink],
	templateUrl: "./product-detail.html",
})
export class ProductDetailComponent implements OnInit {
	private route = inject(ActivatedRoute);
	private api = inject(ApiService);
	private cartService = inject(CartService);

	product = signal<any>(null);
	loading = signal(true);

	ngOnInit() {
		this.route.params.subscribe((params) => {
			const id = params["id"];
			if (id) {
				this.loadProduct(+id);
			}
		});
	}

	loadProduct(id: number) {
		this.loading.set(true);
		this.api.getProduct(id).subscribe({
			next: (data) => {
				this.product.set(data);
				this.loading.set(false);
			},
			error: (error) => {
				console.error("Error loading product:", error);
				this.loading.set(false);
			},
		});
	}

	addToCart() {
		const p = this.product();
		if (p) {
			this.cartService.addToCart(p);
		}
	}
}
