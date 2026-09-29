import { Component, OnInit, computed, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";

import { CurrencyFormatPipe } from "../../../pipes/currency-format.pipe";
import { ApiService } from "../../../services/api.service";
import { CartService } from "../../../services/cart.service";
import { PRODUCT_CATEGORIES } from "../../../shared/constants/categories";
import {
  Product,
  getDiscountPercentage,
  getDisplayPrice,
  getProductUrl,
  isOfferActive,
} from "../../../shared/utils/product-utils";

const MAX_PRODUCTS = 8;

interface SubcategoryOption {
  id: string;
  name: string;
  count: number;
}

@Component({
  selector: "app-productos-categoria",
  standalone: true,
  imports: [RouterLink, CurrencyFormatPipe],
  templateUrl: "./productos-categoria.html",
})
export class ProductosCategoria implements OnInit {
  private api = inject(ApiService);
  private cart = inject(CartService);

  categories = PRODUCT_CATEGORIES;
  loading = signal(true);
  products = signal<Product[]>([]);
  activeCategory = signal<string>("");
  activeSubcategory = signal<string | null>(null);

  categoryCounts = computed(() => {
    const counts = new Map<string, number>();
    for (const product of this.products()) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return counts;
  });

  subcategoryOptions = computed<SubcategoryOption[]>(() => {
    const category = this.categories.find((c) => c.id === this.activeCategory());
    if (!category?.subcategories) return [];

    const counts = new Map<string, number>();
    for (const product of this.products()) {
      if (product.category !== this.activeCategory() || !product.subcategory) continue;
      counts.set(product.subcategory, (counts.get(product.subcategory) ?? 0) + 1);
    }

    return category.subcategories
      .filter((sub) => counts.has(sub.id))
      .map((sub) => ({ ...sub, count: counts.get(sub.id) ?? 0 }));
  });

  visibleProducts = computed(() => {
    const category = this.activeCategory();
    const subcategory = this.activeSubcategory();
    if (!category) return [];
    return this.products()
      .filter(
        (product) =>
          product.category === category && (!subcategory || product.subcategory === subcategory),
      )
      .slice(0, MAX_PRODUCTS);
  });

  ngOnInit() {
    this.activeCategory.set(this.categories[0]?.id ?? "");

    this.api.getProducts().subscribe({
      next: (data) => {
        const list = (data ?? []) as Product[];
        this.products.set(list);
        const firstWithProducts = this.categories.find((category) =>
          list.some((product) => product.category === category.id),
        );
        this.activeCategory.set(firstWithProducts?.id ?? this.categories[0]?.id ?? "");
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error("Error loading products for home:", error);
        this.products.set([]);
        this.loading.set(false);
      },
    });
  }

  setCategory(categoryId: string) {
    if (this.activeCategory() === categoryId) return;
    this.activeCategory.set(categoryId);
    this.activeSubcategory.set(null);
  }

  setSubcategory(subcategoryId: string | null) {
    this.activeSubcategory.set(subcategoryId);
  }

  countFor(categoryId: string): number {
    return this.categoryCounts().get(categoryId) ?? 0;
  }

  addToCart(product: Product) {
    const price = getDisplayPrice(product);
    this.cart.addToCart({ ...product, price }, "", "");
  }

  getDisplayPrice(product: Product): number {
    return getDisplayPrice(product);
  }

  isOfferActive(product: Product): boolean {
    return isOfferActive(product);
  }

  getDiscountPercentage(product: Product): number {
    return getDiscountPercentage(product);
  }

  getProductUrl(product: Product): string {
    return getProductUrl(product);
  }
}
