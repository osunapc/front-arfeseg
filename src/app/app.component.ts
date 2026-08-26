import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { HeaderComponent } from "./components/header/header";
import { FooterComponent } from "./components/footer/footer";
import { WhatsAppWidgetComponent } from "./components/whatsapp-widget/whatsapp-widget";
import { CookieBannerComponent } from "./components/cookies/cookie-banner/cookie-banner";
import { ChatbotComponent } from "./components/chatbot/chatbot";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, WhatsAppWidgetComponent, CookieBannerComponent, ChatbotComponent],
  template: `
    <div class="min-h-screen bg-white dark:bg-gray-900">
      <app-header />
      <main>
        <router-outlet />
      </main>
      <app-footer />
      <app-whatsapp-widget />
      <app-chatbot />
      <app-cookie-banner />
    </div>
  `,
})
export class App {}
