import { Component, OnInit, inject } from "@angular/core";
import { Meta, Title } from "@angular/platform-browser";
import { Hero } from "../../components/home/hero/hero";
import { Features } from "../../components/home/features/features";
import { Categorias } from "../../components/home/categorias/categorias";
import { Cta } from "../../components/home/cta/cta";
import { Valores } from "../../components/home/valores/valores";
import { Certificaciones } from "../../components/home/certificaciones/certificaciones";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [Hero, Features, Categorias, Cta, Valores, Certificaciones],
  templateUrl: "./home.html",
})
export class HomeComponent implements OnInit {
  private meta = inject(Meta);
  private title = inject(Title);

  ngOnInit() {
    this.title.setTitle("Arfeseg - Equipos de Protección Personal | Seguridad Industrial Colombia");
    this.meta.updateTag({
      name: "description",
      content: "Arfeseg: Líderes en equipos de protección personal y seguridad industrial en Colombia. Más de 10 años protegiendo trabajadores. Sucursales en Duitama y Bogotá."
    });
    this.meta.updateTag({ property: "og:title", content: "Arfeseg - Equipos de Protección Personal Colombia" });
    this.meta.updateTag({ property: "og:description", content: "Líderes en distribución de equipos de protección personal y seguridad industrial. Más de 10 años protegiendo trabajadores." });
    this.meta.updateTag({ property: "og:url", content: "https://arfeseg.com" });
    this.meta.updateTag({ name: "robots", content: "index, follow" });
  }
}