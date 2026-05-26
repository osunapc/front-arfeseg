import { Component, OnInit, signal, inject, Inject, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-contact",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./contact.html",
})
export class ContactComponent implements OnInit {
  private readonly FORMSUBMIT_EMAIL = "docarfeseg@gmail.com";

  private platformId = inject(PLATFORM_ID);
  private seo = inject(SeoService);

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
      const formDataToSend = new FormData();
      formDataToSend.append("name", this.formData.name);
      formDataToSend.append("email", this.formData.email);
      formDataToSend.append("phone", this.formData.phone || "No proporcionado");
      formDataToSend.append("subject", this.formData.subject);
      formDataToSend.append("message", this.formData.message);
      formDataToSend.append("_subject", `Nuevo mensaje de contacto - ${this.formData.subject}`);
      formDataToSend.append("_template", "table");
      formDataToSend.append("_captcha", "false");

      const response = await fetch(`https://formsubmit.co/ajax/${this.FORMSUBMIT_EMAIL}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formDataToSend,
      });

      const result = await response.json();
      if (response.ok && result.success) {
        this.submitted.set(true);
      } else {
        this.errorMessage.set("Hubo un problema al enviar el mensaje. Por favor, intenta de nuevo.");
      }
    } catch (error) {
      console.error("Error al enviar formulario:", error);
      this.errorMessage.set("Error de conexión. Por favor, verifica tu internet e intenta nuevamente.");
    } finally {
      this.isLoading.set(false);
    }
  }

  resetForm() {
    this.formData = { name: "", email: "", phone: "", subject: "", message: "" };
    this.submitted.set(false);
    this.errorMessage.set(null);
  }
}