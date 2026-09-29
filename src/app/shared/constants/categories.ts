export interface Subcategory {
	id: string;
	name: string;
}

export interface Category {
	id: string;
	name: string;
	description?: string;
	image?: string;
	imageMobile?: string;
	icon?: string;
	subcategories?: Subcategory[];
}

export const PRODUCT_CATEGORIES: Category[] = [
	{
		id: "DOT",
		name: "Dotaciones",
		description: "Dotaciones y uniformes para trabajo y empresas",
		image: "/categorias/dotaciones.webp",
		imageMobile: "/categorias/dotaciones_movil.webp",
		icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
		subcategories: [
			{ id: "dotaciones", name: "Dotaciones" },
			{ id: "uniformes-empresariales", name: "Uniformes empresariales" },
			{ id: "overoles-industriales", name: "Overoles industriales" },
			{ id: "dotaciones-especializadas", name: "Dotaciones especializadas" },
			{ id: "calzado-de-trabajo", name: "Calzado de trabajo" },
		],
	},
	{
		id: "EPP",
		name: "Elementos de protección personal",
		description: "Equipos de protección para seguridad industrial",
		image: "/categorias/epp.webp",
		imageMobile: "/categorias/epp_movil.webp",
		icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z",
		subcategories: [
			{ id: "epp", name: "EPP" },
			{ id: "proteccion-de-cabeza", name: "Protección de cabeza" },
			{ id: "proteccion-visual", name: "Protección visual" },
			{ id: "proteccion-respiratoria", name: "Protección respiratoria" },
			{ id: "proteccion-de-manos", name: "Protección de manos" },
			{ id: "senalizacion", name: "Señalización" },
		],
	},
	{
		id: "FER",
		name: "Ferretería",
		description: "Herramientas, accesorios y suministros de ferretería",
		image: "/categorias/ferreteria.webp",
		imageMobile: "/categorias/ferreteria_movil.webp",
		icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z",
		subcategories: [
			{ id: "ferreteria", name: "Ferretería" },
			{ id: "herramientas-electricas", name: "Herramientas eléctricas" },
			{ id: "herramientas-manuales", name: "Herramientas manuales" },
			{ id: "accesorios", name: "Accesorios" },
			{ id: "discos", name: "Discos" },
			{ id: "brocas", name: "Brocas" },
			{ id: "fijaciones", name: "Fijaciones" },
		],
	},
	{
		id: "HOG",
		name: "Productos para el hogar",
		description:
			"Artículos de limpieza, iluminación y herramientas para el hogar",
		image: "/categorias/hogar.webp",
		imageMobile: "/categorias/hogar_movil.webp",
		icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
		subcategories: [
			{ id: "hogar", name: "Hogar" },
			{ id: "limpieza", name: "Limpieza" },
			{ id: "iluminacion", name: "Iluminación" },
			{ id: "herramientas-para-el-hogar", name: "Herramientas para el hogar" },
		],
	},
];
