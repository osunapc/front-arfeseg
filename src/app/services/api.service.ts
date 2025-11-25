import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";

interface LoginResponse {
	access_token: string;
	user: any;
}

@Injectable({
	providedIn: "root",
})
export class ApiService {
	private http = inject(HttpClient);
	private baseUrl = "http://localhost:3000/api/v1";

	// Auth
	signIn(email: string, password: string): Observable<LoginResponse> {
		return this.http
			.post<LoginResponse>(`${this.baseUrl}/login`, { email, password })
			.pipe(
				tap((response) => {
					if (response.access_token) {
						localStorage.setItem("access_token", response.access_token);
						localStorage.setItem("user", JSON.stringify(response.user));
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
		return this.http.post(`${this.baseUrl}/auth/register`, {
			username,
			email,
			password,
			ciudad,
			name,
		});
	}

	signOut(): void {
		localStorage.removeItem("access_token");
		localStorage.removeItem("user");
	}

	getCurrentUser(): any {
		const userStr = localStorage.getItem("user");
		return userStr ? JSON.parse(userStr) : null;
	}

	isAdmin(): boolean {
		const user = this.getCurrentUser();
		return user?.role === "admin" || user?.role === "superadmin";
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

	createProduct(product: any): Observable<any> {
		return this.http.post<any>(`${this.baseUrl}/products`, product);
	}

	updateProduct(id: number, product: any): Observable<any> {
		return this.http.patch<any>(`${this.baseUrl}/products/${id}`, product);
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

	// Users
	getUserProfile(userId: number): Observable<any> {
		return this.http.get<any>(`${this.baseUrl}/users/${userId}`);
	}

	updateUserProfile(userId: number, profile: any): Observable<any> {
		return this.http.patch<any>(`${this.baseUrl}/users/${userId}`, profile);
	}
}
