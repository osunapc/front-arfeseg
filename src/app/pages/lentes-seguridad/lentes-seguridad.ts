import { Component, OnInit, inject } from "@angular/core";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-lentes-seguridad",
  standalone: true,
  imports: [],
  templateUrl: "./lentes-seguridad.html",
})
export class LentesSeguridadComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.setTitle("Importancia de los Lentes de Seguridad | Arfeseg");
    this.seo.setMeta("description", "Protege tu visión con lentes de seguridad industrial. Conoce su importancia contra partículas, químicos y radiación. Cumplimiento normativo y cultura de seguridad.");
    this.seo.setOgMeta("og:title", "Importancia de los Lentes de Seguridad | Arfeseg");
    this.seo.setOgMeta("og:description", "Los lentes de seguridad son una herramienta esencial en la protección ocular diaria de los trabajadores. Conoce por qué.");
    this.seo.setOgMeta("og:url", "https://arfeseg.com/lentes-de-seguridad");
    this.seo.setCanonical("https://arfeseg.com/lentes-de-seguridad");
    this.seo.setRobots("index, follow");
    this.seo.setJsonLd("lentes-seguridad-json-ld", {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Importancia de los Lentes de Seguridad",
      description: "Protege tu visión con lentes de seguridad industrial. Conoce su importancia contra partículas, químicos y radiación. Cumplimiento normativo y cultura de seguridad.",
      author: { "@type": "Organization", name: "Arfeseg S.A.S." },
      publisher: { "@type": "Organization", name: "Arfeseg S.A.S." },
      url: "https://arfeseg.com/lentes-de-seguridad",
    });
  }
}
