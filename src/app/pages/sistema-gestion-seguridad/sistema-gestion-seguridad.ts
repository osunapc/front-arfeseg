import { Component, OnInit, inject } from "@angular/core";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-sistema-gestion-seguridad",
  standalone: true,
  imports: [],
  templateUrl: "./sistema-gestion-seguridad.html",
})
export class SistemaGestionSeguridadComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.setTitle("Sistema de Gestión de Seguridad y Salud en el Trabajo | Arfeseg");
    this.seo.setMeta("description", "Conoce el SG-SST de Arfeseg S.A.S. Política, planeación, implementación, verificación y revisión. Compromiso con la seguridad laboral.");
    this.seo.setOgMeta("og:title", "SG-SST | Arfeseg - Seguridad y Salud en el Trabajo");
    this.seo.setOgMeta("og:description", "Sistema de Gestión de Seguridad y Salud en el Trabajo de Arfeseg S.A.S. alineado con el Decreto 1072 de 2015.");
    this.seo.setOgMeta("og:url", "https://arfeseg.com/sistema-gestion-seguridad");
    this.seo.setCanonical("https://arfeseg.com/sistema-gestion-seguridad");
    this.seo.setRobots("index, follow");
    this.seo.setJsonLd("sst-json-ld", {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Sistema de Gestión de Seguridad y Salud en el Trabajo",
      description: "Conoce el SG-SST de Arfeseg S.A.S. Política, planeación, implementación, verificación y revisión. Compromiso con la seguridad laboral.",
      author: { "@type": "Organization", name: "Arfeseg S.A.S." },
      publisher: { "@type": "Organization", name: "Arfeseg S.A.S." },
      url: "https://arfeseg.com/sistema-gestion-seguridad",
    });
  }
}
