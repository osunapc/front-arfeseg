import { Component } from "@angular/core";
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
export class HomeComponent {}
