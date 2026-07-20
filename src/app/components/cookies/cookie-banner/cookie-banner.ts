import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { CookieConsentService } from "../../../services/cookie-consent.service";

@Component({
  selector: "app-cookie-banner",
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: "./cookie-banner.html",
})
export class CookieBannerComponent {
  private consentService = inject(CookieConsentService);

  showBanner = this.consentService.showBanner;
  showModal = signal(false);

  analytics = signal(false);
  marketing = signal(false);

  acceptAll() {
    this.consentService.acceptAll();
  }

  rejectAll() {
    this.consentService.rejectAll();
  }

  openConfig() {
    const prefs = this.consentService.preferences();
    this.analytics.set(prefs?.analytics ?? false);
    this.marketing.set(prefs?.marketing ?? false);
    this.showModal.set(true);
  }

  closeConfig() {
    this.showModal.set(false);
  }

  saveConfig() {
    this.consentService.savePreferences(this.analytics(), this.marketing());
    this.showModal.set(false);
  }
}
