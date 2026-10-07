import { Injectable, PLATFORM_ID, inject, signal } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";

const INSTALLED_KEY = "pwa_installed";
const PROMPT_TIMEOUT_MS = 10000;

interface PromptChoice {
	outcome: "accepted" | "dismissed";
}

interface BeforeInstallPromptEvent extends Event {
	prompt(): Promise<void>;
	userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type InstallOutcome = "accepted" | "dismissed" | "unavailable";

declare global {
	interface Navigator {
		standalone?: boolean;
	}
}

@Injectable({ providedIn: "root" })
export class PwaService {
	private platformId = inject(PLATFORM_ID);

	isInstalled = signal(false);
	canPrompt = signal(false);
	isIos = signal(false);

	private deferredPrompt: BeforeInstallPromptEvent | null = null;

	constructor() {
		if (!isPlatformBrowser(this.platformId)) return;

		if (this.detectInstalled()) {
			this.isInstalled.set(true);
			return;
		}

		this.isIos.set(this.detectIos());

		window.addEventListener("beforeinstallprompt", this.onBeforeInstallPrompt);
		window.addEventListener("appinstalled", this.onAppInstalled);
	}

	private onBeforeInstallPrompt = (event: Event): void => {
		event.preventDefault();
		this.deferredPrompt = event as BeforeInstallPromptEvent;
		this.canPrompt.set(true);
	};

	private onAppInstalled = (): void => {
		this.deferredPrompt = null;
		this.canPrompt.set(false);
		this.isInstalled.set(true);
		this.rememberInstalled();
	};

	private detectInstalled(): boolean {
		if (this.readInstalledFlag()) return true;

		const displayMode = window.matchMedia("(display-mode: standalone)").matches
			|| window.matchMedia("(display-mode: fullscreen)").matches
			|| window.matchMedia("(display-mode: minimal-ui)").matches;

		return displayMode || window.navigator.standalone === true;
	}

	private detectIos(): boolean {
		const userAgent = window.navigator.userAgent;
		const isAppleMobile = /iPad|iPhone|iPod/.test(userAgent);
		const isIpadOs = window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1;
		return isAppleMobile || isIpadOs;
	}

	private readInstalledFlag(): boolean {
		try {
			return localStorage.getItem(INSTALLED_KEY) === "true";
		} catch {
			return false;
		}
	}

	private rememberInstalled(): void {
		try {
			localStorage.setItem(INSTALLED_KEY, "true");
		} catch {
			// localStorage no disponible: la deteccion por display-mode sigue funcionando
		}
	}

	async promptInstall(): Promise<InstallOutcome> {
		const prompt = this.deferredPrompt;
		if (!prompt) return "unavailable";

		this.deferredPrompt = null;
		this.canPrompt.set(false);

		try {
			// prompt() no tiene garantia de resolver: si el navegador lo descarta
			// el modal se quedaria bloqueado, asi que se acota la espera.
			const choice = await Promise.race([
				prompt.prompt().then(() => prompt.userChoice),
				new Promise<PromptChoice>((resolve) =>
					setTimeout(() => resolve({ outcome: "dismissed" }), PROMPT_TIMEOUT_MS),
				),
			]);

			if (choice.outcome === "accepted") {
				this.isInstalled.set(true);
				this.rememberInstalled();
			}
			return choice.outcome;
		} catch {
			return "unavailable";
		}
	}
}