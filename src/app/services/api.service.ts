import { Injectable, inject, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";
import { environment } from "../../environments/environment";

interface LoginResponse {
	access_token: string;
	user: any;
}

@Injectable({
	providedIn: "root",
})
export class ApiService {
	// Señal reactiva para el usuario actual
	currentUser = signal<any>(null);

	private http = inject(HttpClient);
	private baseUrl = environment.apiUrl;

	constructor() {
		// Inicializar la señal con el usuario del localStorage si existe
		const userStr = localStorage.getItem("user");
		if (userStr) {
			this.currentUser.set(JSON.parse(userStr));
		}
	}

	// Auth
	signIn(email: string, password: string): Observable<LoginResponse> {
		return this.http
			.post<LoginResponse>(`${this.baseUrl}/auth/login`, { email, password })
			.pipe(
				tap((response) => {
					if (response.access_token) {
						localStorage.setItem("access_token", response.access_token);
						localStorage.setItem("user", JSON.stringify(response.user));
						// Actualizar la señal reactiva
						this.currentUser.set(response.user);
					}
				})
			);
	}

	signUp(
		username: string,
		email: string,
		password: string,
		ciudad: string,
		name: string
	): Observable<any> {
		const url = `${this.baseUrl}/auth/register`;
		console.log("🟠 [FRONTEND] SignUp - Intentando conectar a:", url);
		console.log("🟠 [FRONTEND] SignUp - Datos:", {
			email,
			username,
			name,
			ciudad,
		});

		return this.http.post(url, {
			username,
			email,
			password,
			ciudad,
			name,
		});
	}

	forgotPassword(email: string): Observable<any> {
		const url = `${this.baseUrl}/auth/forgot-password`;
		console.log("🟡 [FRONTEND] ForgotPassword - URL completa:", url);
		console.log("🟡 [FRONTEND] ForgotPassword - baseUrl:", this.baseUrl);
		console.log("🟡 [FRONTEND] ForgotPassword - Email:", email);

		return this.http.post(url, { email }).pipe(
			tap({
				next: (response) =>
					console.log(
						"✅ [FRONTEND] ForgotPassword - Respuesta exitosa:",
						response
					),
				error: (error) => {
					console.error("❌ [FRONTEND] ForgotPassword - Error:", error);
					console.error(
						"❌ [FRONTEND] ForgotPassword - Error status:",
						error.status
					);
					console.error("❌ [FRONTEND] ForgotPassword - Error URL:", error.url);
				},
			})
		);
	}

	resetPassword(data: any): Observable<any> {
		return this.http.post(`${this.baseUrl}/auth/reset-password`, data);
	}

	signOut(): void {
		localStorage.removeItem("access_token");
		localStorage.removeItem("user");
		// Limpiar la señal reactiva
		this.currentUser.set(null);
	}

	getCurrentUser(): any {
		// Simplemente retorna el valor actual del signal
		return this.currentUser();
	}

	isAdmin(): boolean {
		// Verifica que el usuario esté logueado Y que tenga rol admin/superadmin
		const user = this.currentUser();
		if (!user) {
			return false; // Usuario no logueado
		}
		return user.role === "admin" || user.role === "superadmin";
	}

	// Products
	getProducts(): Observable<any[]> {
		return this.http.get<any[]>(`${this.baseUrl}/products`);
	}

	getProductsByCategory(category: string): Observable<any[]> {
		return this.http.get<any[]>(
			`${this.baseUrl}/products/category/${category}`
		);
	}

	getProduct(id: number): Observable<any> {
		return this.http.get<any>(`${this.baseUrl}/products/${id}`);
	}

	createProduct(productData: FormData): Observable<any> {
		return this.http.post<any>(`${this.baseUrl}/products`, productData);
	}

	updateProduct(id: number, productData: FormData): Observable<any> {
		return this.http.patch<any>(`${this.baseUrl}/products/${id}`, productData);
	}

	deleteProduct(id: number): Observable<void> {
		return this.http.delete<void>(`${this.baseUrl}/products/${id}`);
	}

	// Orders
	createOrder(orderData: any): Observable<any> {
		return this.http.post<any>(`${this.baseUrl}/orders`, orderData);
	}

	getUserOrders(userId: number): Observable<any[]> {
		return this.http.get<any[]>(`${this.baseUrl}/orders/user/${userId}`);
	}

	getOrderStats(): Observable<any> {
		return this.http.get<any>(`${this.baseUrl}/orders/stats/all`);
	}

	getAllOrders(): Observable<any[]> {
		return this.http.get<any[]>(`${this.baseUrl}/orders`);
	}

	deleteOrder(id: number): Observable<void> {
		return this.http.delete<void>(`${this.baseUrl}/orders/${id}`);
	}

	// Users
	getUserProfile(userId: number): Observable<any> {
		return this.http.get<any>(`${this.baseUrl}/users/${userId}`);
	}

	updateUserProfile(userId: number, profile: any): Observable<any> {
		return this.http.patch<any>(`${this.baseUrl}/users/${userId}`, profile);
	}

	// Payments
	getPaymentSignature(
		reference: string,
		amountInCents: number,
		currency: string
	): Observable<{ signature: string }> {
		return this.http.get<{ signature: string }>(
			`${this.baseUrl}/payments/signature`,
			{
				params: {
					reference,
					amountInCents: amountInCents.toString(),
					currency,
				},
			}
		);
	}
}
