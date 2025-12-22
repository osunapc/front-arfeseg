import { Component, OnInit, inject, signal } from "@angular/core";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { ApiService } from "../../services/api.service";

@Component({
	selector: "app-reset-password",
	standalone: true,
	imports: [FormsModule, RouterLink],
	templateUrl: "./reset-password.html",
})
export class ResetPasswordComponent implements OnInit {
	private api = inject(ApiService);
	private route = inject(ActivatedRoute);
	private router = inject(Router);

	token = "";
	password = "";
	confirmPassword = "";
	loading = signal(false);
	error = signal<string | null>(null);
	success = signal(false);

	ngOnInit() {
		this.token = this.route.snapshot.queryParams["token"];
		if (!this.token) {
			this.error.set("Token de recuperación no encontrado o inválido.");
		}
	}

	onSubmit() {
		if (this.password !== this.confirmPassword) {
			this.error.set("Las contraseñas no coinciden.");
			return;
		}

		if (this.password.length < 6) {
			this.error.set("La contraseña debe tener al menos 6 caracteres.");
			return;
		}

		this.loading.set(true);
		this.error.set(null);

		this.api
			.resetPassword({
				token: this.token,
				password: this.password,
				confirmPassword: this.confirmPassword,
			})
			.subscribe({
				next: () => {
					this.loading.set(false);
					this.success.set(true);
					// Redirigir al login después de 3 segundos
					setTimeout(() => {
						this.router.navigate(["/login"]);
					}, 3000);
				},
				error: (err) => {
					this.loading.set(false);
					this.error.set(
						err.error?.message ||
							"Ocurrió un error al restablecer la contraseña."
					);
				},
			});
	}
}
