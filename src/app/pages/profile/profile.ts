import { Component, OnInit, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { CommonModule } from "@angular/common";
import { ApiService } from "../../services/api.service";

@Component({
	selector: "app-profile",
	standalone: true,
	imports: [CommonModule, RouterLink],
	templateUrl: "./profile.html",
})
export class ProfileComponent implements OnInit {
	private api = inject(ApiService);
	private router = inject(Router);

	currentUser = signal<any>(null);
	userProfile = signal<any>(null);
	orders = signal<any[]>([]);
	loading = signal(true);

	ngOnInit() {
		const user = this.api.getCurrentUser();

		if (!user) {
			this.router.navigate(["/login"]);
			return;
		}

		this.currentUser.set(user);

		// Cargar perfil y órdenes
		this.api.getUserProfile(user.id).subscribe({
			next: (profile) => {
				this.userProfile.set(profile);
				console.log(this.userProfile());
			},
			error: (error) => {
				console.error("Error loading profile:", error);
			},
		});

		this.api.getUserOrders(user.id).subscribe({
			next: (userOrders) => {
				this.orders.set(userOrders || []);
				this.loading.set(false);
			},
			error: (error) => {
				console.error("Error loading orders:", error);
				this.loading.set(false);
			},
		});
	}

	logout() {
		this.api.signOut();
		this.router.navigate(["/"]);
	}

	getStatusText(status: string): string {
		const statusMap: Record<string, string> = {
			pending: "Pendiente",
			processing: "Procesando",
			completed: "Completado",
			cancelled: "Cancelado",
		};
		return statusMap[status] || status;
	}

	getStatusClass(status: string): string {
		switch (status) {
			case "pending":
				return "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400";
			case "processing":
				return "bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400";
			case "completed":
				return "bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400";
			case "cancelled":
				return "bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400";
			default:
				return "bg-gray-100 dark:bg-gray-900/20 text-gray-600 dark:text-gray-400";
		}
	}
}
