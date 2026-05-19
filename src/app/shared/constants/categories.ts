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
			"https://sinci.com/wp-content/uploads/2024/09/Seguridad-Industrial-1024x731.jpg",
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
			{ id: "ignifugas", name: "proteccion ignifuga" },
		],
	},
];
