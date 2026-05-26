import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { HeaderComponent } from "./components/header/header";
import { FooterComponent } from "./components/footer/footer";
import { WhatsAppWidgetComponent } from "./components/whatsapp-widget/whatsapp-widget";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, WhatsAppWidgetComponent],
  template: `
    <div class="min-h-screen bg-white dark:bg-gray-900">
      <app-header />
      <main>
        <router-outlet />
      </main>
      <app-footer />
      <app-whatsapp-widget />
    </div>
  `,
})
export class App {}
