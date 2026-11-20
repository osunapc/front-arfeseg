import { Routes } from "@angular/router";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { HomeComponent } from "./pages/home/home";
import { CartComponent } from "./pages/cart/cart";
import { CheckoutComponent } from "./pages/checkout/checkout";
import { AboutComponent } from "./pages/about/about";
import { ContactComponent } from "./pages/contact/contact";
import { AdminComponent } from "./pages/admin/admin";
import { ProductsComponent } from "./pages/products/products";
import { LoginComponent } from "./pages/login/login";
import { RegisterComponent } from "./pages/register/register";
import { ProfileComponent } from "./pages/profile/profile";
import { ForgotPasswordComponent } from "./pages/forgot-password/forgot-password";
import { ResetPasswordComponent } from "./pages/reset-password/reset-password";
import { FactoresRiesgoComponent } from "./pages/factores-riesgo/factores-riesgo";
import { LentesSeguridadComponent } from "./pages/lentes-seguridad/lentes-seguridad";
import { PoliticaPrivacidadComponent } from "./pages/politica-privacidad/politica-privacidad";
import { PoliticaReembolsoComponent } from "./pages/politica-reembolso/politica-reembolso";
import { PoliticasEnvioComponent } from "./pages/politicas-envio/politicas-envio";
import { SistemaGestionSeguridadComponent } from "./pages/sistema-gestion-seguridad/sistema-gestion-seguridad";
import { TerminosCondicionesComponent } from "./pages/terminos-condiciones/terminos-condiciones";
import { NotFoundComponent } from "./pages/not-found/not-found";
import { ApiService } from "./services/api.service";

export const routes: Routes = [
	{ path: "", component: HomeComponent },
	{ path: "productos", component: ProductsComponent },
	{
		path: "productos/:id",
		loadComponent: () =>
			import("./pages/product-detail/product-detail").then(
				(m) => m.ProductDetailComponent
			),
	},
	{ path: "carrito", component: CartComponent },
	{ path: "checkout", component: CheckoutComponent },
	{ path: "sobre-nosotros", component: AboutComponent },
	{ path: "about", redirectTo: "/sobre-nosotros", pathMatch: "full" },
	{ path: "contacto", component: ContactComponent },
	{ path: "login", component: LoginComponent },
	{ path: "registro", component: RegisterComponent },
	{ path: "forgot-password", component: ForgotPasswordComponent },
	{ path: "reset-password", component: ResetPasswordComponent },
	{ path: "perfil", component: ProfileComponent },
	{ path: "factores-de-riesgo", component: FactoresRiesgoComponent },
	{ path: "lentes-de-seguridad", component: LentesSeguridadComponent },
	{ path: "politica-de-privacidad", component: PoliticaPrivacidadComponent },
	{ path: "politica-de-reembolso", component: PoliticaReembolsoComponent },
	{ path: "politicas-de-envio", component: PoliticasEnvioComponent },
	{ path: "sistema-gestion-seguridad", component: SistemaGestionSeguridadComponent },
	{ path: "terminos-y-condiciones", component: TerminosCondicionesComponent },
	{
		path: "admin",
		component: AdminComponent,
		canActivate: [
			() => {
				const api = inject(ApiService);
				const router = inject(Router);
				if (!api.isAdmin()) {
					router.navigate(["/"]);
					return false;
				}
				return true;
			},
		],
	},
	{ path: "**", component: NotFoundComponent },
];
