import { Component } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { appConfig } from "./app/app.config";
import { HeaderComponent } from "./app/components/header/header";
import { FooterComponent } from "./app/components/footer/footer";
import { WhatsAppWidgetComponent } from "./app/components/whatsapp-widget/whatsapp-widget";
import { RouterOutlet } from "@angular/router";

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

bootstrapApplication(App, appConfig);
