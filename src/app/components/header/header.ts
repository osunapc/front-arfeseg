import { Component, inject, OnInit, signal } from "@angular/core";
import { RouterLink, RouterLinkActive, Router } from "@angular/router";

import { ThemeService } from "../../services/theme.service";
import { CartService } from "../../services/cart.service";
import { ApiService } from "../../services/api.service";

@Component({
	selector: "app-header",
	standalone: true,
	imports: [RouterLink, RouterLinkActive],
	templateUrl: "./header.html",
})
export class HeaderComponent implements OnInit {
	themeService = inject(ThemeService);
	cartService = inject(CartService);
	api = inject(ApiService);
	router = inject(Router);

	currentUser = signal<any>(null);
	isMenuOpen = signal(false);

	ngOnInit() {
		// Obtener usuario actual de localStorage
		const user = this.api.getCurrentUser();
		this.currentUser.set(user);
	}

	toggleMenu() {
		this.isMenuOpen.update((val) => !val);
	}

	closeMenu() {
		this.isMenuOpen.set(false);
	}

	handleThemeToggle() {
		console.log("Theme toggle button clicked");
		this.themeService.toggleTheme();
	}

	logout() {
		this.api.signOut();
		this.currentUser.set(null);
		this.router.navigate(["/"]);
	}

	isAdmin(): boolean {
		return this.api.isAdmin();
	}
}
