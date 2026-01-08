import { Component, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";

@Component({
	selector: "app-contact",
	standalone: true,
	imports: [FormsModule],
	templateUrl: "./contact.html",
})
export class ContactComponent {
	// IMPORTANTE: Reemplaza 'TU_EMAIL_AQUI' con tu email real
	private readonly FORMSUBMIT_EMAIL = "docarfeseg@gmail.com";

	formData = {
		name: "",
		email: "",
		phone: "",
		subject: "",
		message: "",
	};

	submitted = signal(false);
	isLoading = signal(false);
	errorMessage = signal<string | null>(null);

	async submitForm() {
		this.isLoading.set(true);
		this.errorMessage.set(null);

		try {
			// Crear FormData para enviar a FormSubmit
			const formDataToSend = new FormData();
			formDataToSend.append("name", this.formData.name);
			formDataToSend.append("email", this.formData.email);
			formDataToSend.append("phone", this.formData.phone || "No proporcionado");
			formDataToSend.append("subject", this.formData.subject);
			formDataToSend.append("message", this.formData.message);

			// Campos especiales de FormSubmit
			formDataToSend.append(
				"_subject",
				`Nuevo mensaje de contacto - ${this.formData.subject}`
			);
			formDataToSend.append("_template", "table");
			formDataToSend.append("_captcha", "false"); // Cambiar a 'true' si quieres reCAPTCHA

			// Enviar a FormSubmit
			const response = await fetch(
				`https://formsubmit.co/ajax/${this.FORMSUBMIT_EMAIL}`,
				{
					method: "POST",
					headers: {
						Accept: "application/json",
					},
					body: formDataToSend,
				}
			);

			const result = await response.json();

			if (response.ok && result.success) {
				// Éxito: mostrar mensaje de confirmación
				this.submitted.set(true);
			} else {
				// Error del servidor
				this.errorMessage.set(
					"Hubo un problema al enviar el mensaje. Por favor, intenta de nuevo."
				);
			}
		} catch (error) {
			console.error("Error al enviar formulario:", error);
			this.errorMessage.set(
				"Error de conexión. Por favor, verifica tu internet e intenta nuevamente."
			);
		} finally {
			this.isLoading.set(false);
		}
	}

	resetForm() {
		this.formData = {
			name: "",
			email: "",
			phone: "",
			subject: "",
			message: "",
		};
		this.submitted.set(false);
		this.errorMessage.set(null);
	}
}
