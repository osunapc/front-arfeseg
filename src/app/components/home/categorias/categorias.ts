import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";

import { PRODUCT_CATEGORIES } from "../../../shared/constants/categories";

@Component({
	selector: "app-categorias",
	imports: [RouterLink],
	templateUrl: "./categorias.html",
})
export class Categorias {
	categories = PRODUCT_CATEGORIES;
}
