import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../services/theme.service';

@Component({
	selector: "app-footer",
	standalone: true,
	imports: [RouterLink],
	templateUrl: "./footer.html",
})
export class FooterComponent {
	themeService = inject(ThemeService);

	currentYear = new Date().getFullYear();
}
