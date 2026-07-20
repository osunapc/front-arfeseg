import { Component, OnInit, inject } from "@angular/core";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-factores-riesgo",
  standalone: true,
  imports: [],
  templateUrl: "./factores-riesgo.html",
})
export class FactoresRiesgoComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.setTitle("Factores de Riesgo Laborales | Arfeseg - Seguridad Industrial");
    this.seo.setMeta("description", "Conoce los principales factores de riesgo laborales: físicos, químicos, biológicos, ergonómicos, psicosociales y de seguridad. Medidas preventivas para un entorno laboral seguro.");
    this.seo.setOgMeta("og:title", "Factores de Riesgo Laborales | Arfeseg");
    this.seo.setOgMeta("og:description", "Identifica y gestiona los factores de riesgo laborales para garantizar un entorno de trabajo seguro y eficiente.");
    this.seo.setOgMeta("og:url", "https://arfeseg.com/factores-de-riesgo");
    this.seo.setCanonical("https://arfeseg.com/factores-de-riesgo");
    this.seo.setRobots("index, follow");
    this.seo.setJsonLd("factores-riesgo-json-ld", {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Factores de Riesgo Laborales",
      description: "Conoce los principales factores de riesgo laborales: físicos, químicos, biológicos, ergonómicos, psicosociales y de seguridad. Medidas preventivas para un entorno laboral seguro.",
      author: { "@type": "Organization", name: "Arfeseg S.A.S." },
      publisher: { "@type": "Organization", name: "Arfeseg S.A.S." },
      url: "https://arfeseg.com/factores-de-riesgo",
    });
  }
}
