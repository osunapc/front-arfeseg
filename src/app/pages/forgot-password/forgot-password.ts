import { Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { ApiService } from "../../services/api.service";

@Component({
	selector: "app-forgot-password",
	standalone: true,
	imports: [FormsModule, RouterLink],
	templateUrl: "./forgot-password.html",
})
export class ForgotPasswordComponent {
	private api = inject(ApiService);

	email = "";
	loading = signal(false);
	error = signal<string | null>(null);
	success = signal(false);

	onSubmit() {
		if (!this.email) return;

		this.loading.set(true);
		this.error.set(null);

		this.api.forgotPassword(this.email).subscribe({
			next: () => {
				this.loading.set(false);
				this.success.set(true);
			},
			error: (err) => {
				this.loading.set(false);
				this.error.set(
					err.error?.message || "Ocurrió un error al procesar tu solicitud."
				);
			},
		});
	}
}
