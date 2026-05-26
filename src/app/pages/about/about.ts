import { Component, OnInit, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-about",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./about.html",
})
export class AboutComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.setTitle("Sobre Nosotros | Arfeseg - Historia y Compromiso");
    this.seo.setMeta("description", "Conoce la historia de Arfeseg. Más de 10 años protegiendo trabajadores colombianos con equipos de seguridad industrial de la más alta calidad. Sucursales en Duitama y Bogotá.");
    this.seo.setOgMeta("og:title", "Sobre Nosotros | Arfeseg");
    this.seo.setOgMeta("og:description", "Más de 10 años de experiencia protegiendo trabajadores colombianos con equipos de protección personal de alta calidad.");
    this.seo.setOgMeta("og:url", "https://arfeseg.com/sobre-nosotros");
    this.seo.setCanonical("https://arfeseg.com/sobre-nosotros");
    this.seo.setRobots("index, follow");
  }
}