import { Component, OnInit, inject } from "@angular/core";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-politica-privacidad",
  standalone: true,
  imports: [],
  templateUrl: "./politica-privacidad.html",
})
export class PoliticaPrivacidadComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.setTitle("Política de Privacidad | Arfeseg - Protección de Datos");
    this.seo.setMeta("description", "Conoce la política de privacidad de Arfeseg S.A.S. Protegemos tus datos personales conforme a la Ley 1581 de 2012 y el Decreto 1377 de 2013.");
    this.seo.setOgMeta("og:title", "Política de Privacidad | Arfeseg");
    this.seo.setOgMeta("og:description", "Protección de datos personales en Arfeseg S.A.S. Conoce cómo recopilamos, usamos y protegemos tu información.");
    this.seo.setOgMeta("og:url", "https://arfeseg.com/politica-de-privacidad");
    this.seo.setCanonical("https://arfeseg.com/politica-de-privacidad");
    this.seo.setRobots("index, follow");
    this.seo.setJsonLd("privacidad-json-ld", {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Política de Privacidad",
      description: "Conoce la política de privacidad de Arfeseg S.A.S. Protegemos tus datos personales conforme a la Ley 1581 de 2012 y el Decreto 1377 de 2013.",
      publisher: { "@type": "Organization", name: "Arfeseg S.A.S." },
      url: "https://arfeseg.com/politica-de-privacidad",
    });
  }
}
