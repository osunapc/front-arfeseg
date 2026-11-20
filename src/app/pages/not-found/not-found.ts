import { Component, OnInit, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-not-found",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./not-found.html",
})
export class NotFoundComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.setTitle("Página no encontrada | Arfeseg");
    this.seo.setMeta(
      "description",
      "La página que buscas no existe. Explora nuestros equipos de protección personal y dotaciones industriales.",
    );
    this.seo.setRobots("noindex, follow");
    this.seo.setCanonical("https://arfeseg.com/404");
    this.seo.setOgMeta("og:title", "Página no encontrada | Arfeseg");
    this.seo.setOgMeta("og:url", "https://arfeseg.com/404");
  }
}
