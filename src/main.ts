import { Component } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { appConfig } from "./app/app.config";
import { HeaderComponent } from "./app/components/header/header";
import { FooterComponent } from "./app/components/footer/footer";
import { RouterOutlet } from "@angular/router";

@Component({
	selector: "app-root",
	standalone: true,
	imports: [RouterOutlet, HeaderComponent, FooterComponent],
	template: `
		<div class="min-h-screen bg-white dark:bg-gray-900">
			<app-header />
			<main>
				<router-outlet />
			</main>
			<app-footer />
		</div>
	`,
})
export class App {}

bootstrapApplication(App, appConfig);
