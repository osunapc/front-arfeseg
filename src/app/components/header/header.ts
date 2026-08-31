import { Component, inject, signal } from "@angular/core";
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
export class HeaderComponent {
	themeService = inject(ThemeService);
	cartService = inject(CartService);
	api = inject(ApiService);
	router = inject(Router);

  isMenuOpen = signal(false);
  searchQuery = signal("");
  searchExpanded = signal(false);

  toggleMenu() {
    this.isMenuOpen.update((val) => !val);
  }

  closeMenu() {
    this.isMenuOpen.set(false);
  }

  toggleSearch() {
    this.searchExpanded.update((val) => !val);
  }

  onSearch() {
    const q = this.searchQuery().trim();
    if (q) {
      this.router.navigate(["/productos"], { queryParams: { q } });
    } else {
      this.router.navigate(["/productos"]);
    }
    this.searchExpanded.set(false);
  }

	handleThemeToggle() {
		console.log("Theme toggle button clicked");
		this.themeService.toggleTheme();
	}

	logout() {
		this.api.signOut();
		this.router.navigate(["/"]);
	}

	isAdmin(): boolean {
		console.log(this.api.currentUser());
		return this.api.isAdmin();
	}
}
