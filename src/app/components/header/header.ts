import { Component, inject, OnInit, signal } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { CommonModule } from "@angular/common";
import { ThemeService } from "../../services/theme.service";
import { CartService } from "../../services/cart.service";
import { SupabaseService } from "../../services/supabase.service";

@Component({
	selector: "app-header",
	standalone: true,
	imports: [RouterLink, RouterLinkActive, CommonModule],
	templateUrl: "./header.html",
})
export class HeaderComponent implements OnInit {
	themeService = inject(ThemeService);
	cartService = inject(CartService);
	supabase = inject(SupabaseService);

	currentUser = signal<any>(null);
	isMenuOpen = signal(false);

	async ngOnInit() {
		try {
			const session = await this.supabase.getSession();
			this.currentUser.set(session?.user || null);

			// Listen for auth changes if needed, but for now just initial load
		} catch (error) {
			console.error("Error loading user session:", error);
		}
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
}
