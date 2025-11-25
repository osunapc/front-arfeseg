import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { ApiService } from "../services/api.service";

export const adminGuard = () => {
	const api = inject(ApiService);
	const router = inject(Router);

	if (api.isAdmin()) {
		return true;
	}

	// Si no es admin, redirigir al home
	router.navigate(["/"]);
	return false;
};
