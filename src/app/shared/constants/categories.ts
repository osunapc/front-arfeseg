export interface Category {
	id: string;
	name: string;
	description?: string;
	image?: string;
	icon?: string;
	subcategories?: { id: string; name: string }[];
}

export const PRODUCT_CATEGORIES: Category[] = [
	{
		id: "SGI",
		name: "SGI - SEGURIDAD INDUSTRIAL",
		description: "Equipo de protección personal y seguridad industrial",
		image:
			"https://images.pexels.com/photos/2209529/pexels-photo-2209529.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
		subcategories: [
			{ id: "visual", name: "protección visual" },
			{ id: "auditiva", name: "protección auditiva" },
			{ id: "respiratoria", name: "protección respiratoria" },
			{ id: "cabeza", name: "protección de cabeza" },
			{ id: "manual", name: "protección manual o para manos" },
			{ id: "corporal", name: "protección corporal" },
			{ id: "dotaciones", name: "Dotaciones" },
			{ id: "calzado", name: "calzado industrial" },
			{ id: "alturas", name: "Alturas" },
			{ id: "señalizacion", name: "Señalizacion" },
			{ id: "ambiental", name: "seguridad ambiental" },
		],
	},
	{
		id: "HER",
		name: "HER - HERRAMIENTAS",
		description: "Herramientas manuales y eléctricas profesionales",
		image:
			"https://images.pexels.com/photos/3825527/pexels-photo-3825527.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11",
	},
	{
		id: "TOR",
		name: "TOR - ABRASIVOS Y TORNILLERIA",
		description: "Sujeción y acabados industriales",
		image:
			"https://images.pexels.com/photos/163508/work-boots-safety-boots-safety-shoes-work-shoes-163508.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
	},
	{
		id: "ELC",
		name: "ELC - ELECTRICOS",
		description: "Componentes y equipos eléctricos",
		image:
			"https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
	},
	{
		id: "FRR",
		name: "FRR - FERRETERIA",
		description: "Artículos generales de ferretería",
		image:
			"https://images.pexels.com/photos/3912944/pexels-photo-3912944.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
	},
];
