import { Injectable, signal } from "@angular/core";

@Injectable({
	providedIn: "root",
})
export class ThemeService {
	isDarkMode = signal<boolean>(false);

	constructor() {
		this.initializeTheme();
	}

	private initializeTheme() {
		// 1. Check localStorage
		const savedTheme = localStorage.getItem("theme");

		// 2. Check System Preference
		const systemDark = window.matchMedia(
			"(prefers-color-scheme: dark)"
		).matches;

		// 3. Determine initial state
		// If saved is 'dark', or no saved and system is dark -> Dark Mode
		const isDark = savedTheme === "dark" || (!savedTheme && systemDark);

		// 4. Set State
		this.isDarkMode.set(isDark);
		this.applyTheme(isDark);
	}

	toggleTheme() {
		const newMode = !this.isDarkMode();
		this.isDarkMode.set(newMode);
		this.applyTheme(newMode);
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
