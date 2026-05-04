import { Component, OnInit, inject, signal, computed } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { ApiService } from "../../services/api.service";
import { CartService } from "../../services/cart.service";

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
  image_url2?: string;
  image_url3?: string;
  category: string;
  subcategory?: string;
  size?: string;
  color?: string;
  has_variable_prices?: boolean;
  variants?: ProductVariant[];
  stock?: number;
}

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

  product = signal<Product | null>(null);
  loading = signal(true);
  selectedSize = signal<string>("");
  selectedColor = signal<string>("");
  imageTransition = signal<boolean>(false);

  /** Tallas disponibles: desde variants (precios variables) o desde el campo size */
  sizes = computed<string[]>(() => {
    const p = this.product();
    if (!p) return [];
    if (p.has_variable_prices && p.variants?.length) {
      return [...new Set(p.variants.map((v) => v.size))];
    }
    if (!p.size) return [];
    return p.size.split(",").map((s) => s.trim()).filter((s) => s.length > 0);
  });

  /** Colores disponibles: desde variants o desde el campo color */
  colors = computed<string[]>(() => {
    const p = this.product();
    if (!p) return [];
    if (p.has_variable_prices && p.variants?.length) {
      return [...new Set(p.variants.map((v) => v.color))];
    }
    if (!p.color) return [];
    return p.color.split(",").map((c) => c.trim()).filter((c) => c.length > 0);
  });

  /** Variante actualmente seleccionada (solo para productos con precios variables) */
  selectedVariant = computed<ProductVariant | null>(() => {
    const p = this.product();
    if (!p?.has_variable_prices || !p.variants?.length) return null;
    const size = this.selectedSize();
    const color = this.selectedColor();
    if (!size || !color) return null;
    return p.variants.find((v) => v.size === size && v.color === color) ?? null;
  });

  hasSizesOrColors = computed<boolean>(() =>
    this.sizes().length > 0 || this.colors().length > 0
  );

  /** Precio final a mostrar (oferta o normal, de variante o del producto base) */
  displayPrice = computed<number | null>(() => {
    const p = this.product();
    if (!p) return null;
    if (p.has_variable_prices && p.variants?.length) {
      const variant = this.selectedVariant();
      if (!variant) return null; // espera selección
      // 1) oferta individual de la variante
      if (variant.offer_price) return variant.offer_price;
      // 2) oferta global del producto como fallback
      const globalOffer = this.isOfferActive(p) && p.offer_price ? p.offer_price : null;
      if (globalOffer) return globalOffer;
      return variant.price;
    }
    return this.isOfferActive(p) && p.offer_price ? p.offer_price : p.price;
  });

  /** Precio original tachado (solo si hay algún descuento activo) */
  displayOriginalPrice = computed<number | null>(() => {
    const p = this.product();
    if (!p) return null;
    if (p.has_variable_prices && p.variants?.length) {
      const variant = this.selectedVariant();
      if (!variant) return null;
      const hasDiscount =
        !!variant.offer_price ||
        (this.isOfferActive(p) && !!p.offer_price);
      return hasDiscount ? variant.price : null;
    }
    return this.isOfferActive(p) && p.offer_price ? p.price : null;
  });

  /** Porcentaje de descuento activo */
  discountPercentage = computed<number>(() => {
    const p = this.product();
    if (!p) return 0;
    if (p.has_variable_prices && p.variants?.length) {
      const variant = this.selectedVariant();
      if (!variant) return 0;
      const effectiveOffer =
        variant.offer_price ??
        (this.isOfferActive(p) && p.offer_price ? p.offer_price : null);
      if (!effectiveOffer) return 0;
      return Math.round(((variant.price - effectiveOffer) / variant.price) * 100);
    }
    if (!this.isOfferActive(p) || !p.offer_price) return 0;
    return Math.round(((p.price - p.offer_price) / p.price) * 100);
  });

  canAddToCart = computed<boolean>(() => {
    const p = this.product();
    if (!p) return false;
    if (p.has_variable_prices) {
      // Variantes configuradas: requiere selección
      if (p.variants?.length) return this.selectedVariant() !== null;
      // Sin variantes configuradas (edge case): permite agregar con precio base
      return true;
    }
    if (this.hasSizesOrColors()) {
      return this.selectedSize() !== "" && this.selectedColor() !== "";
    }
    return true;
  });

  ngOnInit() {
    this.route.params.subscribe((params) => {
      const id = params["id"];
      if (id) this.loadProduct(+id);
    });
  }

  loadProduct(id: number) {
    this.loading.set(true);
    this.api.getProduct(id).subscribe({
      next: (data: Product) => {
        this.product.set(data);
        this.selectedSize.set("");
        this.selectedColor.set("");
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error("Error loading product:", error);
        this.loading.set(false);
      },
    });
  }

  addToCart() {
    const p = this.product();
    if (!p) return;

    // Resolve the correct price to use
    let finalPrice = p.price;
    if (p.has_variable_prices) {
      const variant = this.selectedVariant();
      if (!variant) return;
      finalPrice = variant.offer_price ?? variant.price;
    } else if (this.isOfferActive(p) && p.offer_price) {
      finalPrice = p.offer_price;
    }

    const productForCart = { ...p, price: finalPrice };
    this.cartService.addToCart(productForCart, this.selectedSize(), this.selectedColor());
  }

  swapImage(imgNum: number) {
    const p = this.product();
    if (!p) return;
    this.imageTransition.set(true);
    setTimeout(() => {
      if (imgNum === 2 && p.image_url2) {
        this.product.set({ ...p, image_url: p.image_url2 });
      } else if (imgNum === 3 && p.image_url3) {
        this.product.set({ ...p, image_url: p.image_url3 });
      }
      setTimeout(() => this.imageTransition.set(false), 50);
    }, 200);
  }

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
}
