import { Injectable, inject, signal, PLATFORM_ID, effect } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";

export interface ConsentPreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

const STORAGE_KEY = "cookie_consent";

@Injectable({ providedIn: "root" })
export class CookieConsentService {
  private platformId = inject(PLATFORM_ID);

  preferences = signal<ConsentPreferences | null>(null);
  showBanner = signal(true);

  constructor() {
    this.loadSavedConsent();
  }

  private loadSavedConsent() {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const prefs = JSON.parse(saved) as ConsentPreferences;
        this.preferences.set(prefs);
        this.showBanner.set(false);
      }
    } catch {
      this.showBanner.set(true);
    }
  }

  acceptAll() {
    const prefs: ConsentPreferences = { necessary: true, analytics: true, marketing: true };
    this.saveAndApply(prefs);
  }

  rejectAll() {
    const prefs: ConsentPreferences = { necessary: true, analytics: false, marketing: false };
    this.saveAndApply(prefs);
  }

  savePreferences(analytics: boolean, marketing: boolean) {
    const prefs: ConsentPreferences = { necessary: true, analytics, marketing };
    this.saveAndApply(prefs);
  }

  private saveAndApply(prefs: ConsentPreferences) {
    if (!isPlatformBrowser(this.platformId)) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    this.preferences.set(prefs);
    this.showBanner.set(false);
    this.updateGtagConsent(prefs);
  }

  private updateGtagConsent(prefs: ConsentPreferences) {
    if (!isPlatformBrowser(this.platformId)) return;
    if (typeof window.gtag !== "function") return;
    window.gtag("consent", "update", {
      ad_storage: prefs.marketing ? "granted" : "denied",
      ad_user_data: prefs.marketing ? "granted" : "denied",
      ad_personalization: prefs.marketing ? "granted" : "denied",
      analytics_storage: prefs.analytics ? "granted" : "denied",
    });
  }
}
