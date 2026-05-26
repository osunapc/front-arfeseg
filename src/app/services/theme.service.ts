import { Injectable, signal, Inject, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";

@Injectable({
	providedIn: "root",
})
export class ThemeService {
	isDarkMode = signal<boolean>(false);

	constructor(@Inject(PLATFORM_ID) private platformId: object) {
		if (isPlatformBrowser(this.platformId)) {
			this.initializeTheme();
		}
	}

	private initializeTheme() {
		const savedTheme = localStorage.getItem("theme");
		const systemDark = window.matchMedia(
			"(prefers-color-scheme: dark)"
		).matches;
		const isDark = savedTheme === "dark" || (!savedTheme && systemDark);
		this.isDarkMode.set(isDark);
		this.applyTheme(isDark);
	}

	toggleTheme() {
		const newMode = !this.isDarkMode();
		this.isDarkMode.set(newMode);
		if (isPlatformBrowser(this.platformId)) {
			this.applyTheme(newMode);
		}
	}

	private applyTheme(isDark: boolean) {
		if (isDark) {
			document.documentElement.classList.add("dark");
			localStorage.setItem("theme", "dark");
		} else {
			document.documentElement.classList.remove("dark");
			localStorage.setItem("theme", "light");
		}
	}
}
