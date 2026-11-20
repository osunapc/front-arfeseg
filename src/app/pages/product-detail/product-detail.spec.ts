import { TestBed, ComponentFixture } from "@angular/core/testing";
import { ActivatedRoute } from "@angular/router";
import { of, throwError } from "rxjs";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { ProductDetailComponent } from "./product-detail";
import { ApiService } from "../../services/api.service";
import { CartService } from "../../services/cart.service";
import { SeoService } from "../../services/seo.service";
import { PRODUCT_CATEGORIES } from "../../shared/constants/categories";

interface ProductInput {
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
	variants?: { size: string; color: string; price: number; offer_price?: number }[];
}

function simpleProduct(overrides: Partial<ProductInput> = {}): ProductInput {
	return {
		id: 1,
		name: "Guante de nitrilo",
		description: "Guante de protección",
		price: 1000,
		image_url: "https://cdn/a.jpg",
		category: "DOT",
		...overrides,
	};
}

function createApiMock(product: ProductInput | null = null) {
	return {
		getProduct: vi.fn(() =>
			product ? of(product) : throwError(() => new Error("404")),
		),
	};
}

describe("ProductDetailComponent", () => {
	let fixture: ComponentFixture<ProductDetailComponent>;
	let component: ProductDetailComponent;
	let api: ReturnType<typeof createApiMock>;
	let cart: { addToCart: ReturnType<typeof vi.fn> };
	let seo: {
		setTitle: ReturnType<typeof vi.fn>;
		setMeta: ReturnType<typeof vi.fn>;
		setRobots: ReturnType<typeof vi.fn>;
		setOgMeta: ReturnType<typeof vi.fn>;
		setCanonical: ReturnType<typeof vi.fn>;
		setJsonLd: ReturnType<typeof vi.fn>;
	};

	function setup(product: ProductInput | null = null) {
		api = createApiMock(product);
		cart = { addToCart: vi.fn() };
		seo = {
			setTitle: vi.fn(),
			setMeta: vi.fn(),
			setRobots: vi.fn(),
			setOgMeta: vi.fn(),
			setCanonical: vi.fn(),
			setJsonLd: vi.fn(),
		};

		TestBed.resetTestingModule();
		TestBed.configureTestingModule({
			imports: [ProductDetailComponent],
			providers: [
				{ provide: ApiService, useValue: api },
				{ provide: CartService, useValue: cart },
				{ provide: SeoService, useValue: seo },
				{ provide: ActivatedRoute, useValue: { params: of({}) } },
			],
		});

		fixture = TestBed.createComponent(ProductDetailComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
		if (product) {
			component.loadProduct(product.id);
		}
	}

	beforeEach(() => {
		setup();
	});

	function setupWithRoute(id: string) {
		api = createApiMock(simpleProduct());
		cart = { addToCart: vi.fn() };
		seo = {
			setTitle: vi.fn(),
			setMeta: vi.fn(),
			setRobots: vi.fn(),
			setOgMeta: vi.fn(),
			setCanonical: vi.fn(),
			setJsonLd: vi.fn(),
		};

		TestBed.resetTestingModule();
		TestBed.configureTestingModule({
			imports: [ProductDetailComponent],
			providers: [
				{ provide: ApiService, useValue: api },
				{ provide: CartService, useValue: cart },
				{ provide: SeoService, useValue: seo },
				{ provide: ActivatedRoute, useValue: { params: of({ id }) } },
			],
		});

		fixture = TestBed.createComponent(ProductDetailComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}

	describe("sizes / colors", () => {
		it("lee la lista CSV cuando no hay precios variables", () => {
			setup(simpleProduct({ size: "S, M ,L", color: "Azul ,Rojo" }));
			expect(component.sizes()).toEqual(["S", "M", "L"]);
			expect(component.colors()).toEqual(["Azul", "Rojo"]);
		});

		it("lee las variantes cuando hay precios variables", () => {
			setup(
				simpleProduct({
					has_variable_prices: true,
					size: "",
					color: "",
					variants: [
						{ size: "S", color: "Azul", price: 1000 },
						{ size: "M", color: "Rojo", price: 1200 },
						{ size: "S", color: "Rojo", price: 1100 },
					],
				}),
			);
			expect(component.sizes()).toEqual(["S", "M"]);
			expect(component.colors()).toEqual(["Azul", "Rojo"]);
		});

		it("devuelve listas vacías sin producto", () => {
			expect(component.sizes()).toEqual([]);
			expect(component.colors()).toEqual([]);
		});
	});

	describe("canAddToCart", () => {
		it("es false sin producto", () => {
			expect(component.canAddToCart()).toBe(false);
		});

		it("es true para un producto sin talla ni color", () => {
			setup(simpleProduct({ size: "", color: "" }));
			expect(component.canAddToCart()).toBe(true);
		});

		it("exige seleccionar talla cuando la lista no está vacía", () => {
			setup(simpleProduct({ size: "S,M", color: "" }));
			expect(component.canAddToCart()).toBe(false);

			component.selectedSize.set("S");
			expect(component.canAddToCart()).toBe(true);
		});

		it("exige seleccionar color cuando la lista no está vacía", () => {
			setup(simpleProduct({ size: "", color: "Azul,Rojo" }));
			expect(component.canAddToCart()).toBe(false);

			component.selectedColor.set("Azul");
			expect(component.canAddToCart()).toBe(true);
		});

		it("exige una variante coincidente en modo de precios variables", () => {
			setup(
				simpleProduct({
					has_variable_prices: true,
					variants: [
						{ size: "S", color: "Azul", price: 1000 },
						{ size: "M", color: "Rojo", price: 1200 },
					],
				}),
			);
			expect(component.canAddToCart()).toBe(false);

			component.selectedSize.set("S");
			component.selectedColor.set("Azul");
			expect(component.canAddToCart()).toBe(true);

			component.selectedColor.set("Rojo");
			expect(component.canAddToCart()).toBe(false);
		});
	});

	describe("precios", () => {
		it("usa el precio de la variante seleccionada", () => {
			setup(
				simpleProduct({
					has_variable_prices: true,
					variants: [
						{ size: "S", color: "Azul", price: 1000, offer_price: 800 },
						{ size: "M", color: "Rojo", price: 1200 },
					],
				}),
			);
			component.selectedSize.set("S");
			component.selectedColor.set("Azul");
			expect(component.displayPrice()).toBe(800);
			expect(component.displayOriginalPrice()).toBe(1000);
			expect(component.discountPercentage()).toBe(20);
		});

		it("devuelve null mientras no haya variante seleccionada", () => {
			setup(
				simpleProduct({
					has_variable_prices: true,
					variants: [
						{ size: "S", color: "Azul", price: 1000 },
						{ size: "M", color: "Rojo", price: 1200 },
					],
				}),
			);
			expect(component.selectedSize()).toBe("");
			expect(component.displayPrice()).toBeNull();
			expect(component.canAddToCart()).toBe(false);
		});

		it("aplica la oferta global en modo simple", () => {
			setup(
				simpleProduct({
					price: 1000,
					offer_price: 700,
					offer_start_date: "2000-01-01T00:00:00",
					offer_end_date: "2100-01-01T00:00:00",
				}),
			);
			expect(component.displayPrice()).toBe(700);
			expect(component.displayOriginalPrice()).toBe(1000);
			expect(component.discountPercentage()).toBe(30);
		});

		it("ignora la oferta fuera de rango", () => {
			setup(
				simpleProduct({
					price: 1000,
					offer_price: 700,
					offer_start_date: "2000-01-01T00:00:00",
					offer_end_date: "2000-02-01T00:00:00",
				}),
			);
			expect(component.displayPrice()).toBe(1000);
			expect(component.isOfferActive(simpleProduct())).toBe(false);
		});
	});

	describe("loadProduct", () => {
		it("auto-selecciona cuando hay una sola talla y un solo color", () => {
			setup(simpleProduct({ size: "M", color: "Negro" }));
			component.loadProduct(1);

			expect(component.loading()).toBe(false);
			expect(component.selectedSize()).toBe("M");
			expect(component.selectedColor()).toBe("Negro");
			expect(component.canAddToCart()).toBe(true);
		});

		it("no auto-selecciona cuando hay varias opciones", () => {
			setup(simpleProduct({ size: "S,M", color: "Azul,Rojo" }));
			component.loadProduct(1);

			expect(component.selectedSize()).toBe("");
			expect(component.selectedColor()).toBe("");
			expect(component.canAddToCart()).toBe(false);
		});

		it("detiene el loading si la petición falla", () => {
			setup(null);
			component.loadProduct(1);
			expect(component.loading()).toBe(false);
			expect(component.product()).toBeNull();
		});

		it("actualiza los metadatos SEO del producto", () => {
			setup(simpleProduct());
			component.loadProduct(1);

			expect(seo.setTitle).toHaveBeenCalledWith(
				expect.stringContaining("Guante de nitrilo"),
			);
			expect(seo.setCanonical).toHaveBeenCalledWith(
				"https://arfeseg.com/productos/guante-de-nitrilo-1",
			);
			expect(seo.setJsonLd).toHaveBeenCalledWith(
				"product-json-ld",
				expect.objectContaining({ "@type": "Product" }),
			);
		});
	});

	describe("addToCart", () => {
		it("no agrega nada si no hay variante seleccionada", () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			setup(
				simpleProduct({
					has_variable_prices: true,
					variants: [
						{ size: "S", color: "Azul", price: 1000 },
						{ size: "M", color: "Rojo", price: 1200 },
					],
				}),
			);

			component.addToCart();

			expect(cart.addToCart).not.toHaveBeenCalled();
			expect(warn).toHaveBeenCalled();
			warn.mockRestore();
		});

		it("agrega la variante con su precio de oferta", () => {
			setup(
				simpleProduct({
					has_variable_prices: true,
					variants: [
						{ size: "S", color: "Azul", price: 1000, offer_price: 850 },
					],
				}),
			);
			component.selectedSize.set("S");
			component.selectedColor.set("Azul");

			component.addToCart();

			expect(cart.addToCart).toHaveBeenCalledTimes(1);
			const [product, size, color] = cart.addToCart.mock.calls[0];
			expect(product.price).toBe(850);
			expect(size).toBe("S");
			expect(color).toBe("Azul");
		});

		it("usa la oferta global en modo simple", () => {
			setup(
				simpleProduct({
					price: 1000,
					offer_price: 700,
					offer_start_date: "2000-01-01T00:00:00",
					offer_end_date: "2100-01-01T00:00:00",
				}),
			);
			component.addToCart();
			expect(cart.addToCart.mock.calls[0][0].price).toBe(700);
		});

		it("no hace nada sin producto", () => {
			component.addToCart();
			expect(cart.addToCart).not.toHaveBeenCalled();
		});
	});

	describe("swapImage", () => {
		it("cambia a la imagen secundaria al terminar la transición", () => {
			setup(simpleProduct({ image_url2: "https://cdn/b.jpg" }));
			vi.useFakeTimers();
			try {
				component.swapImage(2);
				expect(component.imageTransition()).toBe(true);
				vi.advanceTimersByTime(300);
			} finally {
				vi.useRealTimers();
			}
			expect(component.product()?.image_url).toBe("https://cdn/b.jpg");
			expect(component.imageTransition()).toBe(false);
		});

		it("ignora la imagen secundaria si no existe", () => {
			setup(simpleProduct());
			vi.useFakeTimers();
			try {
				component.swapImage(2);
				vi.advanceTimersByTime(300);
			} finally {
				vi.useRealTimers();
			}
			expect(component.product()?.image_url).toBe("https://cdn/a.jpg");
		});
	});

	describe("ngOnInit", () => {
		it("marca el loading como false con un slug inválido", () => {
			const errorSpy = vi
				.spyOn(console, "error")
				.mockImplementation(() => undefined);
			setupWithRoute("guante");
			expect(component.loading()).toBe(false);
			expect(component.product()).toBeNull();
			expect(errorSpy).toHaveBeenCalled();
			errorSpy.mockRestore();
		});

		it("carga el producto cuando la ruta trae un slug válido", () => {
			setupWithRoute("guante-de-nitrilo-1");
			expect(api.getProduct).toHaveBeenCalledWith(1);
			expect(component.product()?.id).toBe(1);
		});
	});

	describe("getCategoryDisplay", () => {
		const display = (c: ProductDetailComponent, id: string) =>
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			(c as any).getCategoryDisplay(id) as string;

		it("resuelve una categoría principal", () => {
			expect(display(component, "EPP")).toBe(
				PRODUCT_CATEGORIES.find((c) => c.id === "EPP")?.name,
			);
		});

		it("resuelve una subcategoría", () => {
			expect(display(component, "proteccion-de-manos")).toBe(
				"Protección de manos",
			);
		});

		it("devuelve el id crudo si no existe", () => {
			expect(display(component, "SGI")).toBe("SGI");
		});
	});
});
