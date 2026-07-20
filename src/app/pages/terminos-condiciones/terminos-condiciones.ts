import { Component, OnInit, inject } from "@angular/core";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-terminos-condiciones",
  standalone: true,
  imports: [],
  templateUrl: "./terminos-condiciones.html",
})
export class TerminosCondicionesComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.setTitle("Términos y Condiciones | Arfeseg");
    this.seo.setMeta("description", "Términos y condiciones de uso del sitio web de Arfeseg S.A.S. Regulación del uso, propiedad intelectual, protección de datos y legislación aplicable.");
    this.seo.setOgMeta("og:title", "Términos y Condiciones | Arfeseg");
    this.seo.setOgMeta("og:description", "Conoce los términos y condiciones de uso del sitio web de Arfeseg S.A.S.");
    this.seo.setOgMeta("og:url", "https://arfeseg.com/terminos-y-condiciones");
    this.seo.setCanonical("https://arfeseg.com/terminos-y-condiciones");
    this.seo.setRobots("index, follow");
    this.seo.setJsonLd("terminos-json-ld", {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Términos y Condiciones",
      description: "Términos y condiciones de uso del sitio web de Arfeseg S.A.S. Regulación del uso, propiedad intelectual, protección de datos y legislación aplicable.",
      publisher: { "@type": "Organization", name: "Arfeseg S.A.S." },
      url: "https://arfeseg.com/terminos-y-condiciones",
    });
  }
}
