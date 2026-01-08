import { Component, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";

import { FormsModule } from "@angular/forms";
import { ApiService } from "../../services/api.service";

@Component({
	selector: "app-register",
	standalone: true,
	imports: [FormsModule, RouterLink],
	templateUrl: "./register.html",
})
export class RegisterComponent {
	private api = inject(ApiService);
	private router = inject(Router);

	name = "";
	email = "";
	password = "";
	confirmPassword = "";
	loading = signal(false);
	error = signal("");

	register() {
		if (!this.name || !this.email || !this.password || !this.confirmPassword) {
			this.error.set("Por favor completa todos los campos");
			return;
		}

		if (this.password !== this.confirmPassword) {
			this.error.set("Las contraseñas no coinciden");
			return;
		}

		if (this.password.length < 6) {
			this.error.set("La contraseña debe tener al menos 6 caracteres");
			return;
		}

		this.loading.set(true);
		this.error.set("");

		this.api
			.signUp(this.email, this.email, this.password, "default", this.name)
			.subscribe({
				next: () => {
					this.router.navigate(["/login"]);
				},
				error: (err) => {
					console.error("Registration error:", err);
					const errorMessage =
						err.error?.message || err.message || "Error desconocido";
					this.error.set(`Error (${err.status}): ${errorMessage}`);
					this.loading.set(false);
				},
				complete: () => {
					this.loading.set(false);
				},
			});
	}
}
