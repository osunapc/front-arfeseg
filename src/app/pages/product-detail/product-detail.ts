import { Component, OnInit, inject, signal, computed, Inject, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { CurrencyFormatPipe } from "../../pipes/currency-format.pipe";
import { ApiService } from "../../services/api.service";
import { CartService } from "../../services/cart.service";
import { SeoService } from "../../services/seo.service";
import { extractIdFromSlug } from "../../shared/utils/slugify";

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
  imports: [RouterLink, CurrencyFormatPipe],
  templateUrl: "./product-detail.html",
})
export class ProductDetailComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private cartService = inject(CartService);
  private seo = inject(SeoService);

  product = signal<Product | null>(null);
  loading = signal(true);
  selectedSize = signal<string>("");
  selectedColor = signal<string>("");
  imageTransition = signal<boolean>(false);

  sizes = computed<string[]>(() => {
    const p = this.product();
    if (!p) return [];
    if (p.has_variable_prices && p.variants?.length) {
      return [...new Set(p.variants.map((v) => v.size))];
    }
    if (!p.size) return [];
    return p.size.split(",").map((s) => s.trim()).filter((s) => s.length > 0);
  });

  colors = computed<string[]>(() => {
    const p = this.product();
    if (!p) return [];
    if (p.has_variable_prices && p.variants?.length) {
      return [...new Set(p.variants.map((v) => v.color))];
    }
    if (!p.color) return [];
    return p.color.split(",").map((c) => c.trim()).filter((c) => c.length > 0);
  });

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

  displayPrice = computed<number | null>(() => {
    const p = this.product();
    if (!p) return null;
    if (p.has_variable_prices && p.variants?.length) {
      const variant = this.selectedVariant();
      if (!variant) return null;
      if (variant.offer_price) return variant.offer_price;
      const globalOffer = this.isOfferActive(p) && p.offer_price ? p.offer_price : null;
      if (globalOffer) return globalOffer;
      return variant.price;
    }
    return this.isOfferActive(p) && p.offer_price ? p.offer_price : p.price;
  });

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
      if (p.variants?.length) return this.selectedVariant() !== null;
      return true;
    }
    if (this.hasSizesOrColors()) {
      return this.selectedSize() !== "" && this.selectedColor() !== "";
    }
    return true;
  });

  private updateSeoMeta(product: Product) {
    const categoryDisplay = this.getCategoryDisplay(product.category);
    const isIgnifuga = product.category === "ignifugas" || product.subcategory === "ignifugas";

    let pageTitle = `${product.name} | ${categoryDisplay} | Arfeseg - Fabricantes`;
    let pageDescription = `${product.name} - ${product.description.substring(0, 120)}... Fabricantes de equipos de protección personal al por mayor. Envío a toda Colombia.`;

    if (isIgnifuga) {
      pageTitle = `${product.name} | Dotación Industrial Ignifuga - Arfeseg`;
      pageDescription = `${product.name} - Dotación ignifuga industrial certificada. Fabricantes al por mayor con los mejores precios. Envío a toda Colombia.`;
    }

    this.seo.setTitle(pageTitle);
    this.seo.setMeta("description", pageDescription);
    this.seo.setMeta("keywords", `fabricantes ${categoryDisplay.toLowerCase()}, dotaciones industriales, EPP Colombia, ${product.name}`);
    this.seo.setRobots("index, follow");
    this.seo.setOgMeta("og:title", pageTitle);
    this.seo.setOgMeta("og:description", pageDescription);
    this.seo.setOgMeta("og:image", product.image_url);
    this.seo.setOgMeta("og:url", `https://arfeseg.com/productos/${product.id}`);
    this.seo.setOgMeta("og:type", "product");
    this.seo.setOgMeta("product:price:amount", String(this.displayPrice() || product.price));
    this.seo.setOgMeta("product:price:currency", "COP");
    this.seo.setCanonical(`https://arfeseg.com/productos/${product.id}`);

    const productSchema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      image: [product.image_url, product.image_url2, product.image_url3].filter(Boolean),
      url: `https://arfeseg.com/productos/${product.id}`,
      brand: {
        "@type": "Brand",
        name: "Arfeseg"
      },
      category: isIgnifuga ? "Dotación Industrial Ignifuga" : categoryDisplay,
      manufacturer: {
        "@type": "Organization",
        name: "Arfeseg"
      },
      offers: {
        "@type": "Offer",
        price: this.displayPrice() || product.price,
        priceCurrency: "COP",
        availability: "https://schema.org/InStock",
        seller: {
          "@type": "Organization",
          name: "Arfeseg"
        }
      }
    };

    if (isPlatformBrowser(this.platformId)) {
      this.removeJsonLdScript();
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "product-json-ld";
      script.textContent = JSON.stringify(productSchema);
      document.head.appendChild(script);
    }
  }

  private removeJsonLdScript() {
    const existing = document.getElementById("product-json-ld");
    if (existing) existing.remove();
  }

  private getCategoryDisplay(category: string): string {
    const categoryMap: Record<string, string> = {
      "SGI": "Seguridad Industrial",
      "visual": "Protección Visual",
      "auditiva": "Protección Auditiva",
      "respiratoria": "Protección Respiratoria",
      "cabeza": "Protección de Cabeza",
      "manual": "Protección Manual",
      "corporal": "Protección Corporal",
      "dotaciones": "Dotaciones Industriales",
      "calzado": "Calzado Industrial",
      "alturas": "Trabajo en Alturas",
      "señalizacion": "Señalización",
      "ambiental": "Seguridad Ambiental",
      "ignifugas": "Dotación Ignifuga"
    };
    return categoryMap[category] || category;
  }

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) return;
    this.route.params.subscribe((params) => {
      const slugOrId = params["id"];
      if (slugOrId) {
        const id = extractIdFromSlug(slugOrId);
        if (id) {
          this.loadProduct(id);
        } else {
          const numericId = parseInt(slugOrId, 10);
          if (!isNaN(numericId)) {
            this.loadProduct(numericId);
          } else {
            console.error("Invalid product ID");
            this.loading.set(false);
          }
        }
      }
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
        this.updateSeoMeta(data);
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