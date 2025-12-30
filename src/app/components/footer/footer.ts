import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { ThemeService } from "../../services/theme.service";
import { PRODUCT_CATEGORIES } from "../../shared/constants/categories";

@Component({
	selector: "app-footer",
	standalone: true,
	imports: [RouterLink],
	templateUrl: "./footer.html",
})
export class FooterComponent {
	themeService = inject(ThemeService);
	categories = PRODUCT_CATEGORIES;

	currentYear = new Date().getFullYear();
}
