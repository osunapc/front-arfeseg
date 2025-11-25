import { Component, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";

import { FormsModule } from "@angular/forms";
import { ApiService } from "../../services/api.service";

@Component({
	selector: "app-login",
	standalone: true,
	imports: [FormsModule, RouterLink],
	templateUrl: "./login.html",
})
export class LoginComponent {
	private api = inject(ApiService);
	private router = inject(Router);

	email = "";
	password = "";
	loading = signal(false);
	error = signal("");

	login() {
		if (!this.email || !this.password) {
			this.error.set("Por favor completa todos los campos");
			return;
		}

		this.loading.set(true);
		this.error.set("");

		this.api.signIn(this.email, this.password).subscribe({
			next: (response) => {
				this.router.navigate(["/perfil"]);
			},
			error: (err) => {
				this.error.set(err.error?.message || "Error al iniciar sesión");
				this.loading.set(false);
			},
			complete: () => {
				this.loading.set(false);
			},
		});
	}
}
