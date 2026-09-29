import { Component, OnInit, inject } from "@angular/core";
import { Hero } from "../../components/home/hero/hero";
import { Features } from "../../components/home/features/features";
import { Categorias } from "../../components/home/categorias/categorias";
import { ProductosCategoria } from "../../components/home/productos-categoria/productos-categoria";
import { Cta } from "../../components/home/cta/cta";
import { Valores } from "../../components/home/valores/valores";
import { Certificaciones } from "../../components/home/certificaciones/certificaciones";
import { Faq } from "../../components/home/faq/faq";
import { SeoService } from "../../services/seo.service";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [Hero, Features, Categorias, ProductosCategoria, Cta, Valores, Certificaciones, Faq],
  templateUrl: "./home.html",
})
export class HomeComponent implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.setTitle("Arfeseg - Equipos de Protección Personal | Seguridad Industrial Colombia");
    this.seo.setMeta("description", "Arfeseg: Líderes en equipos de protección personal y seguridad industrial en Colombia. Más de 10 años protegiendo trabajadores. Sucursales en Duitama y Bogotá.");
    this.seo.setOgMeta("og:title", "Arfeseg - Equipos de Protección Personal Colombia");
    this.seo.setOgMeta("og:description", "Líderes en distribución de equipos de protección personal y seguridad industrial. Más de 10 años protegiendo trabajadores.");
    this.seo.setOgMeta("og:url", "https://arfeseg.com");
    this.seo.setCanonical("https://arfeseg.com");
    this.seo.setRobots("index, follow");
  }
}
