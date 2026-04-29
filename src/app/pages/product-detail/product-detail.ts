import { Component, OnInit, inject, signal, computed } from "@angular/core";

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
	selectedSize = signal<string>("");
	selectedColor = signal<string>("");
	imageTransition = signal<boolean>(false);

	sizes = computed(() => {
		const p = this.product();
		if (!p?.size) return [];
		return p.size.split(",").map((s: string) => s.trim()).filter((s: string) => s);
	});

	colors = computed(() => {
		const p = this.product();
		if (!p?.color) return [];
		return p.color.split(",").map((c: string) => c.trim()).filter((c: string) => c);
	});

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
				this.selectedSize.set("");
				this.selectedColor.set("");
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
			this.cartService.addToCart(p, this.selectedSize(), this.selectedColor());
		}
	}

	swapImage(product: any, imgNum: number) {
		if (!product) return;
		this.imageTransition.set(true);
		setTimeout(() => {
			const main = product.image_url;
			if (imgNum === 2) {
				product.image_url = product.image_url2;
				product.image_url2 = main;
			} else if (imgNum === 3) {
				product.image_url = product.image_url3;
				product.image_url3 = main;
			}
			this.product.set({ ...product });
			setTimeout(() => this.imageTransition.set(false), 50);
		}, 200);
	}

	isOfferActive(product: any): boolean {
		if (!product?.offer_price) return false;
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
		if (!product?.offer_price || !this.isOfferActive(product)) return 0;
		return Math.round(((product.price - product.offer_price) / product.price) * 100);
	}

	getDisplayPrice(product: any): number {
		return this.isOfferActive(product) && product.offer_price ? product.offer_price : product.price;
	}

	hasSizesOrColors = computed(() => {
		return this.sizes().length > 0 || this.colors().length > 0;
	});

	canAddToCart = computed(() => {
		if (!this.product()) return false;
		if (this.hasSizesOrColors()) {
			return this.selectedSize() !== '' && this.selectedColor() !== '';
		}
		return true;
	});
}
