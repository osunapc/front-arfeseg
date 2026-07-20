import { Component, OnInit, inject } from "@angular/core";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-politicas-envio",
  standalone: true,
  imports: [],
  templateUrl: "./politicas-envio.html",
})
export class PoliticasEnvioComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.setTitle("Políticas de Envío | Arfeseg");
    this.seo.setMeta("description", "Conoce las políticas de envío de Arfeseg S.A.S. Envíos a nivel nacional en Colombia. Plazos de entrega, costos y seguimiento de pedidos.");
    this.seo.setOgMeta("og:title", "Políticas de Envío | Arfeseg");
    this.seo.setOgMeta("og:description", "Información detallada sobre métodos de envío, plazos de entrega y costos de Arfeseg S.A.S.");
    this.seo.setOgMeta("og:url", "https://arfeseg.com/politicas-de-envio");
    this.seo.setCanonical("https://arfeseg.com/politicas-de-envio");
    this.seo.setRobots("index, follow");
    this.seo.setJsonLd("envio-json-ld", {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Políticas de Envío",
      description: "Conoce las políticas de envío de Arfeseg S.A.S. Envíos a nivel nacional en Colombia. Plazos de entrega, costos y seguimiento de pedidos.",
      publisher: { "@type": "Organization", name: "Arfeseg S.A.S." },
      url: "https://arfeseg.com/politicas-de-envio",
    });
  }
}
