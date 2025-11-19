import { Component } from "@angular/core";
import { Hero } from "../../components/home/hero/hero";
import { Features } from "../../components/home/features/features";
import { Categorias } from "../../components/home/categorias/categorias";
import { Cta } from "../../components/home/cta/cta";

@Component({
	selector: "app-home",
	standalone: true,
	imports: [Hero, Features, Categorias, Cta],
	templateUrl: "./home.html",
})
export class HomeComponent {}
