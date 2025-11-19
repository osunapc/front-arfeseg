import { Component, inject, OnInit } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { CommonModule } from "@angular/common";
import { ThemeService } from "../../services/theme.service";
import { CartService } from "../../services/cart.service";
import { SupabaseService } from "../../services/supabase.service";

@Component({
	selector: "app-header",
	standalone: true,
	imports: [RouterLink, RouterLinkActive, CommonModule],
	templateUrl: './header.html',
})
export class HeaderComponent implements OnInit {
	themeService = inject(ThemeService);
	cartService = inject(CartService);
	supabase = inject(SupabaseService);

	currentUser: any = () => null;

	async ngOnInit() {
		try {
			const session = await this.supabase.getSession();
			this.currentUser = () => session?.user;
		} catch (error) {
			console.error("Error loading user session:", error);
		}
	}
}
