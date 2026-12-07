import { TestBed, ComponentFixture } from "@angular/core/testing";
import { Router } from "@angular/router";
import { of, throwError } from "rxjs";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { AdminComponent } from "./admin";
import { ApiService } from "../../services/api.service";
import { PRODUCT_CATEGORIES } from "../../shared/constants/categories";

function createApiMock() {
	return {
		getCurrentUser: vi.fn(
			(): { id: number; role: string } | null => ({ id: 1, role: "admin" }),
		),
		isAdmin: vi.fn(() => true),
		signOut: vi.fn(),
		getAllProducts: vi.fn(() => of([])),
		getOrderStats: vi.fn(() => of({ total: 0, totalRevenue: 0 })),
		getAllOrders: vi.fn(() => of([])),
		deleteOrder: vi.fn(() => of(undefined)),
		deleteProduct: vi.fn(() => of(undefined)),
		getProduct: vi.fn(() => of({})),
		createProduct: vi.fn((_data: FormData) => of({})),
		updateProduct: vi.fn((_id: number, _data: FormData) => of({})),
	};
}

describe("AdminComponent", () => {
	let fixture: ComponentFixture<AdminComponent>;
	let component: AdminComponent;
	let api: ReturnType<typeof createApiMock>;
	let router: { navigate: ReturnType<typeof vi.fn> };

	beforeEach(() => {
		api = createApiMock();
		router = { navigate: vi.fn(() => Promise.resolve(true)) };

		TestBed.configureTestingModule({
			imports: [AdminComponent],
			providers: [
				{ provide: ApiService, useValue: api },
				{ provide: Router, useValue: router },
			],
		});

		fixture = TestBed.createComponent(AdminComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	describe("buildEmptyForm", () => {
		it("usa la primera categoría como valor por defecto", () => {
			component.resetForm();
			expect(component.formData.category).toBe(PRODUCT_CATEGORIES[0]?.id);
			expect(component.formData.category).toBe("DOT");
			expect(PRODUCT_CATEGORIES.length).toBeGreaterThan(0);
		});

		it("arranca sin precios variables ni variantes", () => {
			component.resetForm();
			expect(component.formData.has_variable_prices).toBe(false);
			expect(component.variants()).toEqual([]);
		});
	});

	describe("handleApiError", () => {
		it("limita el detalle a 3 mensajes y anuncia los ocultos", () => {
			const error = {
				status: 400,
				error: { message: ["a", "b", "c", "d", "e"] },
			};
			expect(component.handleApiError(error)).toBe(
				"Datos inválidos: a; b; c (+2 más)",
			);
		});

		it("muestra todos los mensajes cuando son 3 o menos", () => {
			const error = { status: 400, error: { message: ["a", "b"] } };
			expect(component.handleApiError(error)).toBe("Datos inválidos: a; b");
		});

		it("acepta un único mensaje en string", () => {
			const error = { status: 400, error: { message: "name no puede ir vacío" } };
			expect(component.handleApiError(error)).toBe(
				"Datos inválidos: name no puede ir vacío",
			);
		});

		it("mapea el primer mensaje de cada campo a fieldErrors", () => {
			const error = {
				status: 400,
				error: {
					message: [
						"name should not be empty",
						"price must be a number",
						"name is duplicated",
					],
				},
			};
			component.handleApiError(error);
			expect(component.fieldErrors()).toEqual({
				name: "name should not be empty",
				price: "price must be a number",
			});
		});

		it("devuelve un mensaje genérico cuando no es 400", () => {
			const error = { status: 500, error: { message: "boom" } };
			expect(component.handleApiError(error)).toBe(
				"Error al guardar el producto. Intenta de nuevo.",
			);
			expect(component.fieldErrors()).toEqual({});
		});
	});

	describe("generateVariants", () => {
		it("exige al menos una talla y un color", () => {
			component.formData.variantSizes = "S,M";
			component.formData.variantColors = "";
			component.generateVariants();
			expect(component.variants()).toEqual([]);
			expect(component.formError()).toContain(
				"Ingresa al menos una talla y un color",
			);
		});

		it("genera el producto cartesiano talla × color", () => {
			component.formData.variantSizes = "S, M";
			component.formData.variantColors = "Azul,Rojo";
			component.generateVariants();
			expect(
				component.variants().map((v) => `${v.size}/${v.color}`),
			).toEqual(["S/Azul", "M/Azul", "S/Rojo", "M/Rojo"]);
			expect(component.formError()).toBeNull();
		});

		it("conserva los precios ya cargados al regenerar", () => {
			component.formData.variantSizes = "S";
			component.formData.variantColors = "Azul";
			component.variants.set([{ size: "S", color: "Azul", price: 500 }]);
			component.generateVariants();
			expect(component.variants()[0].price).toBe(500);
		});
	});

	describe("onVariablePricesChange", () => {
		it("no hace nada si el valor no cambió", () => {
			component.formData.has_variable_prices = false;
			component.formData.size = "S";
			component.formData.color = "Azul";
			component.onVariablePricesChange(false);
			expect(component.formData.variantSizes).toBe("");
			expect(component.variants()).toEqual([]);
		});

		it("false → true copia los CSV y genera la matriz", () => {
			component.formData.has_variable_prices = false;
			component.formData.size = "S,M";
			component.formData.color = "Azul";
			component.onVariablePricesChange(true);

			expect(component.formData.has_variable_prices).toBe(true);
			expect(component.formData.variantSizes).toBe("S,M");
			expect(component.formData.variantColors).toBe("Azul");
			expect(component.variants().length).toBe(2);
			expect(component.variants()[0]).toEqual({
				size: "S",
				color: "Azul",
				price: 0,
				offer_price: undefined,
			});
		});

		it("true → false arrastra tallas/colores únicos y fija el precio mínimo", () => {
			component.formData.has_variable_prices = true;
			component.formData.price = 0;
			component.variants.set([
				{ size: "S", color: "Azul", price: 1000 },
				{ size: "M", color: "Rojo", price: 1500 },
				{ size: "S", color: "Rojo", price: 1200 },
			]);

			component.onVariablePricesChange(false);

			expect(component.formData.has_variable_prices).toBe(false);
			expect(component.formData.size).toBe("S,M");
			expect(component.formData.color).toBe("Azul,Rojo");
			expect(component.formData.price).toBe(1000);
		});

		it("true → false conserva el precio base si ya tenía uno", () => {
			component.formData.has_variable_prices = true;
			component.formData.price = 9999;
			component.variants.set([{ size: "S", color: "Azul", price: 1000 }]);

			component.onVariablePricesChange(false);

			expect(component.formData.price).toBe(9999);
		});
	});

	describe("validateProduct", () => {
		it("exige nombre, descripción y categoría", () => {
			component.resetForm();
			const error = component.validateProduct();
			expect(error).toContain("El nombre es obligatorio");
			expect(error).toContain("La descripción es obligatoria");
		});

		it("rechaza precio 0 en modo simple", () => {
			component.resetForm();
			component.formData.name = "P";
			component.formData.description = "D";
			component.formData.price = 0;
			expect(component.validateProduct()).toContain(
				"El precio debe ser mayor a 0",
			);
		});

		it("rechaza oferta mayor al precio normal", () => {
			component.resetForm();
			component.formData.name = "P";
			component.formData.description = "D";
			component.formData.price = 100;
			component.formData.offer_price = 200;
			expect(component.validateProduct()).toContain(
				"El precio oferta no puede ser mayor al precio normal",
			);
		});

		it("en modo variable exige variantes con precio", () => {
			component.resetForm();
			component.formData.name = "P";
			component.formData.description = "D";
			component.formData.has_variable_prices = true;
			expect(component.validateProduct()).toContain(
				"Genera y completa las variantes de precio",
			);

			component.variants.set([{ size: "S", color: "Azul", price: 0 }]);
			expect(component.validateProduct()).toContain("necesita un precio mayor a 0");
		});

		it("acepta un producto simple válido", () => {
			component.resetForm();
			component.formData.name = "P";
			component.formData.description = "D";
			component.formData.price = 100;
			expect(component.validateProduct()).toBeNull();
		});
	});

	describe("saveProduct", () => {
		beforeEach(() => {
			component.resetForm();
			component.formData.name = "Guante";
			component.formData.description = "Desc";
			component.formData.price = 100;
		});

		it("envía image_url solo al crear", () => {
			const captured: { data: FormData | null } = { data: null };
			api.createProduct.mockImplementation((data: FormData) => {
				captured.data = data;
				return of({});
			});
			component.formData.image_url = "https://cdn/a.jpg";

			component.saveProduct();

			expect(api.createProduct).toHaveBeenCalledTimes(1);
			expect(api.updateProduct).not.toHaveBeenCalled();
			expect(captured.data?.get("image_url")).toBe("https://cdn/a.jpg");
		});

		it("no envía image_url al editar sin archivos nuevos", () => {
			component.editingProduct.set({
				id: 7,
				name: "Guante",
				description: "Desc",
				price: 100,
				image_url: "https://cdn/a.jpg",
				category: "DOT",
			});
			const captured: { data: FormData | null } = { data: null };
			api.updateProduct.mockImplementation((_id: number, data: FormData) => {
				captured.data = data;
				return of({});
			});

			component.saveProduct();

			expect(api.updateProduct).toHaveBeenCalledTimes(1);
			expect(api.updateProduct).toHaveBeenCalledWith(7, expect.any(FormData));
			expect(captured.data?.has("image_url")).toBe(false);
			expect(api.createProduct).not.toHaveBeenCalled();
		});

		it("marca delete_image2/3 cuando se pide borrar", () => {
			component.editingProduct.set({
				id: 7,
				name: "Guante",
				description: "Desc",
				price: 100,
				image_url: "https://cdn/a.jpg",
				category: "DOT",
			});
			component.deleteImage2.set(true);
			component.deleteImage3.set(true);
			const captured: { data: FormData | null } = { data: null };
			api.updateProduct.mockImplementation((_id: number, data: FormData) => {
				captured.data = data;
				return of({});
			});

			component.saveProduct();

			expect(captured.data?.get("delete_image2")).toBe("true");
			expect(captured.data?.get("delete_image3")).toBe("true");
		});

		it("serializa las variantes como JSON en modo variable", () => {
			component.formData.has_variable_prices = true;
			component.variants.set([
				{ size: "S", color: "Azul", price: 1000 },
			]);
			const captured: { data: FormData | null } = { data: null };
			api.createProduct.mockImplementation((data: FormData) => {
				captured.data = data;
				return of({});
			});

			component.saveProduct();

			expect(captured.data?.get("variants")).toBe(
				JSON.stringify([{ size: "S", color: "Azul", price: 1000 }]),
			);
			expect(captured.data?.get("has_variable_prices")).toBe("true");
			expect(captured.data?.has("price")).toBe(false);
		});

		it("no llama a la API si la validación falla", () => {
			component.formData.name = "   ";
			component.saveProduct();
			expect(api.createProduct).not.toHaveBeenCalled();
			expect(component.formError()).toContain("El nombre es obligatorio");
			expect(component.savingProduct()).toBe(false);
		});

		it("muestra el error del backend en formError", () => {
			api.createProduct.mockImplementation(() =>
				throwError(() => ({ status: 400, error: { message: ["name es inválido"] } })),
			);
			component.saveProduct();
			expect(component.formError()).toBe("Datos inválidos: name es inválido");
		});
	});

	describe("editProduct", () => {
		it("extrae tallas y colores únicos de las variantes", () => {
			component.editProduct({
				id: 1,
				name: "P",
				description: "D",
				price: 10,
				image_url: "u",
				category: "EPP",
				has_variable_prices: true,
				variants: [
					{ size: "S", color: "Azul", price: 10 },
					{ size: "M", color: "Rojo", price: 20 },
					{ size: "S", color: "Rojo", price: 30 },
				],
			});

			expect(component.formData.variantSizes).toBe("S,M");
			expect(component.formData.variantColors).toBe("Azul,Rojo");
			expect(component.variants().length).toBe(3);
		});

		it("limpia variantes y flags de borrado", () => {
			component.deleteImage2.set(true);
			component.editProduct({
				id: 1,
				name: "P",
				description: "D",
				price: 10,
				image_url: "u",
				category: "DOT",
			});

			expect(component.variants()).toEqual([]);
			expect(component.formData.has_variable_prices).toBe(false);
			expect(component.deleteImage2()).toBe(false);
			expect(component.selectedFiles()).toEqual([]);
		});
	});

	describe("subcategorías", () => {
		it("devuelve las subcategorías de la categoría activa", () => {
			component.formData.category = "DOT";
			expect(component.getSubcategories().length).toBeGreaterThan(0);

			component.formData.category = "HOG";
			expect(component.getSubcategories().map((s) => s.id)).toContain("limpieza");
		});

		it("limpia la subcategoría al cambiar de categoría", () => {
			component.formData.category = "DOT";
			component.formData.subcategory = "calzado-de-trabajo";
			component.onCategoryChange();
			expect(component.formData.subcategory).toBe("");
		});
	});

	describe("sesión y estados", () => {
		it("isAdmin refleja el estado de la sesión", () => {
			expect(component.isAdmin()).toBe(true);
			api.isAdmin.mockReturnValue(false);
			expect(component.isAdmin()).toBe(false);
		});

		it("logout cierra sesión y navega al inicio", () => {
			component.logout();
			expect(api.signOut).toHaveBeenCalled();
			expect(router.navigate).toHaveBeenCalledWith(["/"]);
		});

		it("mapea los estados de orden", () => {
			expect(component.getStatusText("pending")).toBe("Pendiente");
			expect(component.getStatusText("processing")).toBe("Procesando");
			expect(component.getStatusText("completed")).toBe("Completado");
			expect(component.getStatusText("cancelled")).toBe("Cancelado");
			expect(component.getStatusText("failed")).toBe("Fallido");
			expect(component.getStatusText("otro")).toBe("otro");
		});

		it("aplica la clase de color según el estado", () => {
			expect(component.getStatusClass("completed")).toContain("green");
			expect(component.getStatusClass("processing")).toContain("blue");
			expect(component.getStatusClass("cancelled")).toContain("red");
			expect(component.getStatusClass("failed")).toContain("red");
			expect(component.getStatusClass("pending")).toContain("yellow");
		});

		it("redirige al login si no hay sesión", () => {
			api.getCurrentUser.mockReturnValue(null);
			component.ngOnInit();
			expect(router.navigate).toHaveBeenCalledWith(["/login"]);
			expect(api.getAllProducts).toHaveBeenCalledTimes(1);
		});

		it("redirige al home si no es administrador", () => {
			api.isAdmin.mockReturnValue(false);
			component.ngOnInit();
			expect(router.navigate).toHaveBeenCalledWith(["/"]);
		});
	});

	describe("carga y borrado", () => {
		it("carga productos y órdenes en el ngOnInit", () => {
			expect(api.getAllProducts).toHaveBeenCalled();
			expect(api.getAllOrders).toHaveBeenCalled();
			expect(api.getOrderStats).toHaveBeenCalled();
		});

		it("detiene el loading de productos si la petición falla", () => {
			api.getAllProducts.mockImplementation(() =>
				throwError(() => new Error("boom")),
			);
			component.loadProducts();
			expect(component.loadingProducts()).toBe(false);
		});

		it("detiene el loading de órdenes si la petición falla", () => {
			api.getAllOrders.mockImplementation(() =>
				throwError(() => new Error("boom")),
			);
			component.loadOrders();
			expect(component.loadingOrders()).toBe(false);
		});

		it("elimina producto solo si se confirma", () => {
			const confirmSpy = vi
				.spyOn(globalThis, "confirm")
				.mockReturnValue(true);
			component.deleteProduct(3);
			expect(api.deleteProduct).toHaveBeenCalledWith(3);

			confirmSpy.mockReturnValue(false);
			component.deleteProduct(4);
			expect(api.deleteProduct).toHaveBeenCalledTimes(1);
			confirmSpy.mockRestore();
		});

		it("elimina orden solo si se confirma", () => {
			const confirmSpy = vi
				.spyOn(globalThis, "confirm")
				.mockReturnValue(true);
			component.deleteOrder(9);
			expect(api.deleteOrder).toHaveBeenCalledWith(9);

			confirmSpy.mockReturnValue(false);
			component.deleteOrder(10);
			expect(api.deleteOrder).toHaveBeenCalledTimes(1);
			confirmSpy.mockRestore();
		});
	});

	describe("imprimirOrden", () => {
		it("carga la orden, imprime y limpia al cerrar el diálogo", () => {
			vi.useFakeTimers();
			const printSpy = vi
				.spyOn(window, "print")
				.mockImplementation(() => {});
			const order = { id: 5 } as Parameters<
				typeof component.imprimirOrden
			>[0];
			const orderCalls = api.getAllOrders.mock.calls.length;

			component.imprimirOrden(order);

			expect(component.printOrder()).toBe(order);
			expect(printSpy).not.toHaveBeenCalled();
			expect(api.getAllOrders.mock.calls.length).toBe(orderCalls);

			vi.runAllTimers();
			expect(printSpy).toHaveBeenCalledTimes(1);

			window.dispatchEvent(new Event("afterprint"));
			expect(component.printOrder()).toBeNull();

			vi.useRealTimers();
			printSpy.mockRestore();
		});
	});

	describe("render", () => {
		it("renderiza un solo input por nombre clave", () => {
			component.activeTab.set("products");
			fixture.detectChanges();

			const el: HTMLElement = fixture.nativeElement;
			expect(el.querySelectorAll('[name="subcategory"]').length).toBe(1);
			expect(el.querySelectorAll('[name="size"]').length).toBe(1);
			expect(el.querySelectorAll('[name="color"]').length).toBe(1);
			expect(el.querySelectorAll('[name="price"]').length).toBe(1);
			expect(el.querySelectorAll('[name="variantSizes"]').length).toBe(0);
			expect(el.querySelectorAll('[name="variantColors"]').length).toBe(0);
		});

		it("oculta talla/color simples y muestra la matriz en modo variable", () => {
			component.activeTab.set("products");
			component.formData.has_variable_prices = true;
			fixture.detectChanges();

			const el: HTMLElement = fixture.nativeElement;
			expect(el.querySelectorAll('[name="size"]').length).toBe(0);
			expect(el.querySelectorAll('[name="color"]').length).toBe(0);
			expect(el.querySelectorAll('[name="variantSizes"]').length).toBe(1);
			expect(el.querySelectorAll('[name="variantColors"]').length).toBe(1);
			expect(el.querySelectorAll('[name="price"]').length).toBe(0);
		});
	});
});
