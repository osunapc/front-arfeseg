import { Component, OnInit } from "@angular/core";
import { RouterLink } from "@angular/router";
import { Meta, Title } from "@angular/platform-browser";

@Component({
  selector: "app-about",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./about.html",
})
export class AboutComponent implements OnInit {
  constructor(private meta: Meta, private title: Title) {}

  ngOnInit() {
    this.title.setTitle("Sobre Nosotros | Arfeseg - Historia y Compromiso");
    this.meta.updateTag({
      name: "description",
      content: "Conoce la historia de Arfeseg. Más de 10 años protegiendo trabajadores colombianos con equipos de seguridad industrial de la más alta calidad. Sucursales en Duitama y Bogotá."
    });
    this.meta.updateTag({ property: "og:title", content: "Sobre Nosotros | Arfeseg" });
    this.meta.updateTag({ property: "og:description", content: "Más de 10 años de experiencia protegiendo trabajadores colombianos con equipos de protección personal de alta calidad." });
    this.meta.updateTag({ property: "og:url", content: "https://arfeseg.com/sobre-nosotros" });
    this.meta.updateTag({ name: "robots", content: "index, follow" });
  }
}