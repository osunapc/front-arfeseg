export interface Category {
	id: string;
	name: string;
	description?: string;
	image?: string;
	icon?: string;
}

export const PRODUCT_CATEGORIES: Category[] = [
	{
		id: "helmets",
		name: "Cascos",
		description: "Protección craneal certificada",
		image:
			"https://images.pexels.com/photos/2209529/pexels-photo-2209529.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
	},
	{
		id: "gloves",
		name: "Guantes",
		description: "Seguridad manual avanzada",
		image:
			"https://images.pexels.com/photos/3825527/pexels-photo-3825527.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11",
	},
	{
		id: "boots",
		name: "Botas",
		description: "Soporte y resistencia",
		image:
			"https://images.pexels.com/photos/163508/work-boots-safety-boots-safety-shoes-work-shoes-163508.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
	},
	{
		id: "vests",
		name: "Chalecos",
		description: "Visibilidad y confort",
		image:
			"https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
	},
	{
		id: "glasses",
		name: "Gafas",
		description: "Protección visual",
		image:
			"https://images.pexels.com/photos/3912944/pexels-photo-3912944.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
	},
	{
		id: "masks",
		name: "Mascarillas",
		description: "Protección respiratoria",
		image:
			"https://images.pexels.com/photos/3951881/pexels-photo-3951881.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
		icon: "M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
	},
];
