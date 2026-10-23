import { Component, OnInit, signal, inject, Inject, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpErrorResponse } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { SeoService } from "../../services/seo.service";
import { ApiService } from "../../services/api.service";

@Component({
  selector: "app-contact",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./contact.html",
})
export class ContactComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private seo = inject(SeoService);
  private api = inject(ApiService);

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

  ngOnInit() {
    this.seo.setTitle("Contacto | Arfeseg - Comunícate con Nosotros");
    this.seo.setMeta("description", "Contáctanos para comprar equipos de protección personal. Sucursales en Duitama y Bogotá. Teléfono: +57 313 407 4884. Atención personalizada y asesoría en seguridad industrial.");
    this.seo.setOgMeta("og:title", "Contacto | Arfeseg - Equipos de Protección Personal");
    this.seo.setOgMeta("og:description", "Comunícate con Arfeseg. Estamos listos para ayudarte a proteger a tus trabajadores con los mejores equipos de seguridad industrial.");
    this.seo.setOgMeta("og:url", "https://arfeseg.com/contacto");
    this.seo.setCanonical("https://arfeseg.com/contacto");
    this.seo.setRobots("index, follow");

    this.injectLocalBusinessSchema();
  }

  private injectLocalBusinessSchema() {
    const schema = {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "mainEntity": [
        {
          "@type": "LocalBusiness",
          "name": "Arfeseg - Sede Principal Duitama",
          "image": "https://arfeseg.com/logoB.webp",
          "telephone": "+57-313-407-4884",
          "email": "info@arfeseg.com",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Calle 20 # 30-73 Av Camilo Torres",
            "addressLocality": "Duitama",
            "addressRegion": "Boyacá",
            "postalCode": "150001",
            "addressCountry": "CO"
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": "5.8276",
            "longitude": "-73.0348"
          },
          "openingHoursSpecification": [
            {
              "@type": "OpeningHoursSpecification",
              "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
              "opens": "08:00",
              "closes": "18:00"
            },
            {
              "@type": "OpeningHoursSpecification",
              "dayOfWeek": "Saturday",
              "opens": "09:00",
              "closes": "13:00"
            }
          ]
        },
        {
          "@type": "LocalBusiness",
          "name": "Arfeseg - Sede Bogotá",
          "telephone": "+57-601-702-2969",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Bogotá",
            "addressCountry": "CO"
          }
        }
      ]
    };

    if (isPlatformBrowser(this.platformId)) {
      const existing = document.getElementById("contact-json-ld");
      if (existing) existing.remove();

      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "contact-json-ld";
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }

  async submitForm() {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    try {
      const result = await firstValueFrom(
        this.api.sendContactForm({
          name: this.formData.name,
          email: this.formData.email,
          phone: this.formData.phone,
          subject: this.formData.subject,
          message: this.formData.message,
        }),
        { defaultValue: { success: false, message: "" } }
      );

      if (result.success) {
        this.submitted.set(true);
        this.pushDataLayerEvent("form_submit", { status: "success" });
      } else {
        this.errorMessage.set("Hubo un problema al enviar el mensaje. Por favor, intenta de nuevo.");
        this.pushDataLayerEvent("form_submit", { status: "error" });
      }
    } catch (error) {
      console.error("Error al enviar formulario:", error);
      const serverMessage =
        error instanceof HttpErrorResponse &&
        typeof error.error?.message === "string"
          ? error.error.message
          : null;
      this.errorMessage.set(
        serverMessage ?? "Error de conexión. Por favor, verifica tu internet e intenta nuevamente."
      );
      this.pushDataLayerEvent("form_submit", { status: "error" });
    } finally {
      this.isLoading.set(false);
    }
  }

  private pushDataLayerEvent(eventName: string, data: Record<string, unknown>) {
    if (!isPlatformBrowser(this.platformId)) return;
    const dataLayer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
    if (Array.isArray(dataLayer)) {
      dataLayer.push({ event: eventName, ...data });
    }
  }

  resetForm() {
    this.formData = { name: "", email: "", phone: "", subject: "", message: "" };
    this.submitted.set(false);
    this.errorMessage.set(null);
  }
}