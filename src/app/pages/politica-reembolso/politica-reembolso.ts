import { Component, OnInit, inject } from "@angular/core";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-politica-reembolso",
  standalone: true,
  imports: [],
  templateUrl: "./politica-reembolso.html",
})
export class PoliticaReembolsoComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.setTitle("Política de Reembolso | Arfeseg");
    this.seo.setMeta("description", "Conoce la política de reembolso de Arfeseg S.A.S. Derecho de retracto, condiciones, proceso y plazos conforme a la Ley 1480 de 2011.");
    this.seo.setOgMeta("og:title", "Política de Reembolso | Arfeseg");
    this.seo.setOgMeta("og:description", "Conoce los términos y condiciones para solicitar un reembolso en Arfeseg S.A.S.");
    this.seo.setOgMeta("og:url", "https://arfeseg.com/politica-de-reembolso");
    this.seo.setCanonical("https://arfeseg.com/politica-de-reembolso");
    this.seo.setRobots("index, follow");
    this.seo.setJsonLd("reembolso-json-ld", {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Política de Reembolso",
      description: "Conoce la política de reembolso de Arfeseg S.A.S. Derecho de retracto, condiciones, proceso y plazos conforme a la Ley 1480 de 2011.",
      publisher: { "@type": "Organization", name: "Arfeseg S.A.S." },
      url: "https://arfeseg.com/politica-de-reembolso",
    });
  }
}
