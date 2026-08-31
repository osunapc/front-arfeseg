import { Component, OnInit, inject, signal, computed } from "@angular/core";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";

import { CurrencyFormatPipe } from "../../pipes/currency-format.pipe";
import { ApiService } from "../../services/api.service";
import { CartService } from "../../services/cart.service";
import { SeoService } from "../../services/seo.service";

import { PRODUCT_CATEGORIES } from "../../shared/constants/categories";
import { slugify, generateProductSlug } from "../../shared/utils/slugify";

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
  imports: [RouterLink, CurrencyFormatPipe],
  templateUrl: "./products.html",
})
export class ProductsComponent implements OnInit {
  categories = PRODUCT_CATEGORIES;
  private api = inject(ApiService);
  private cartService = inject(CartService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private seo = inject(SeoService);

  selectedCategory = signal<string | null>(null);
  selectedSubcategory = signal<string | null>(null);
  searchTerm = signal<string | null>(null);
  showMobileFilters = signal(false);

  products = signal<Product[]>([]);
  loading = signal(true);

  filteredProducts = computed(() => {
    const sub = this.selectedSubcategory();
    const prods = this.products();
    if (!sub) return prods;
    return prods.filter((p) => p.subcategory === sub);
  });

  getProductUrl(product: Product): string {
    return `/productos/${generateProductSlug(product.name, product.id)}`;
  }

  private updateSeoMeta(category: string | null, subcategory: string | null = null) {
    let pageTitle = "Equipos de Protección Personal | Fabricantes al por Mayor";
    let pageDescription = "Arfeseg: Fabricantes de equipos de protección personal y dotaciones industriales al por mayor en Colombia. Más de 10 años protegiendo trabajadores. Envío a toda Colombia.";
    let canonicalUrl = "https://arfeseg.com/productos";
    let keywords = "fabricantes equipos protección personal, dotaciones industriales, EPP Colombia, seguridad industrial";

    if (category) {
      const categoryInfo = this.categories.find((c) => c.id === category);
      if (categoryInfo) {
        pageTitle = `${categoryInfo.name} | Arfeseg - Fabricantes al por Mayor`;
        pageDescription = `Compra ${categoryInfo.name.toLowerCase()} directamente de fabricante. Los mejores precios al por mayor. Envío a toda Colombia.`;
        canonicalUrl = `https://arfeseg.com/productos?category=${category}`;
        keywords = `fabricantes ${categoryInfo.name.toLowerCase()}, dotaciones industriales al por mayor, EPP Colombia`;
      }
    }

    if (subcategory) {
      const categoryInfo = this.categories.find((c) => c.id === category);
      const subcatInfo = categoryInfo?.subcategories?.find((s) => s.id === subcategory);

      if (subcategory === "ignifugas") {
        pageTitle = "Dotaciones Ignifugas Industriales | Arfeseg - Certificadas";
        pageDescription = "Dotaciones ignifugas certificadas para industrias. Overoles, chaquetas y guantes ignifugas certificados EN ISO 11612. Fabricantes al por mayor con envío a toda Colombia.";
        keywords = "dotaciones ignifugas, ropa ignifuga industrial, overol ignifugo, equipos ignifugas, fabricante dotaciones ignifugas Colombia";
      } else if (subcatInfo) {
        pageTitle = `${subcatInfo.name} | ${categoryInfo?.name || 'Arfeseg'} - Fabricantes`;
        pageDescription = `Descubre nuestra línea de ${subcatInfo.name}. Equipos de protección de alta calidad con garantía. Fabricantes al por mayor con envío a toda Colombia.`;
        keywords = `fabricantes ${subcatInfo.name}, equipos protección industrial, dotaciones ${subcatInfo.name}`;
      }

      canonicalUrl = `https://arfeseg.com/productos?category=${category}&subcategory=${subcategory}`;
    }

    this.seo.setTitle(pageTitle);
    this.seo.setMeta("description", pageDescription);
    this.seo.setMeta("keywords", keywords);
    this.seo.setOgMeta("og:title", pageTitle);
    this.seo.setOgMeta("og:description", pageDescription);
    this.seo.setOgMeta("og:url", canonicalUrl);
    this.seo.setCanonical(canonicalUrl);
    this.seo.setRobots("index, follow");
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

  getDiscountPercentage(product: Product): number {
    if (!product.offer_price || !this.isOfferActive(product)) return 0;
    return Math.round(((product.price - product.offer_price) / product.price) * 100);
  }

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
      const q = params["q"]?.trim();
      const category = params["category"];
      const subcategory = params["subcategory"];
      this.searchTerm.set(q || null);
      if (q) {
        this.searchProducts(q);
      } else if (category) {
        this.filterByCategory(category);
        if (subcategory) {
          this.filterBySubcategory(subcategory);
        }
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
        this.updateSeoMeta(null);
      },
      error: (error: unknown) => {
        console.error("Error loading products:", error);
        this.loading.set(false);
      },
    });
  }

  searchProducts(query: string) {
    this.loading.set(true);
    this.selectedCategory.set(null);
    this.selectedSubcategory.set(null);
    this.api.searchProducts(query).subscribe({
      next: (data: Product[]) => {
        this.products.set(data || []);
        this.loading.set(false);
        this.seo.setTitle(`Búsqueda: ${query} | Arfeseg`);
        this.seo.setMeta(
          "description",
          `Resultados de búsqueda para "${query}" en Arfeseg. Equipos de protección personal al por mayor.`
        );
        this.seo.setRobots("noindex, follow");
        this.seo.setCanonical(`https://arfeseg.com/productos?q=${encodeURIComponent(query)}`);
      },
      error: (error: unknown) => {
        console.error("Error searching products:", error);
        this.loading.set(false);
      },
    });
  }

  clearSearch() {
    this.searchTerm.set(null);
    this.router.navigate(["/productos"]);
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
          this.updateSeoMeta(category);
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
    this.updateSeoMeta(this.selectedCategory(), subcategory);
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
    this.cartService.addToCart(productForCart, "", "");
  }
}