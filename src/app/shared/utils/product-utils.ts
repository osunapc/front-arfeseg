import { generateProductSlug } from "./slugify";

export interface ProductVariant {
	size: string;
	color: string;
	price: number;
	offer_price?: number;
}

export interface Product {
	id: number;
	name: string;
	description: string;
	price: number | string;
	offer_price?: number | string | null;
	offer_start_date?: string | null;
	offer_end_date?: string | null;
	image_url: string;
	category: string;
	subcategory?: string | null;
	has_variable_prices?: boolean;
	variants?: ProductVariant[] | null;
	stock?: number;
}

export function toNumber(value: unknown): number {
	if (typeof value === "number") return value;
	if (typeof value === "string") {
		const parsed = parseFloat(value);
		return isNaN(parsed) ? 0 : parsed;
	}
	return 0;
}

export function isOfferActive(product: Product): boolean {
	if (!product.offer_price) return false;
	if (!product.offer_start_date && !product.offer_end_date) return false;
	const now = new Date();
	const start = product.offer_start_date ? new Date(product.offer_start_date) : null;
	const end = product.offer_end_date ? new Date(product.offer_end_date) : null;
	if (start && end) return now >= start && now <= end;
	if (start && !end) return now >= start;
	if (end && !start) return now <= end;
	return false;
}

export function getDiscountPercentage(product: Product): number {
	const price = toNumber(product.price);
	const offerPrice = toNumber(product.offer_price);
	if (!offerPrice || !isOfferActive(product) || !price) return 0;
	return Math.round(((price - offerPrice) / price) * 100);
}

export function getDisplayPrice(product: Product): number {
	if (product.has_variable_prices && product.variants?.length) {
		const globalOffer =
			isOfferActive(product) && product.offer_price ? toNumber(product.offer_price) : null;
		const effectivePrices = product.variants.map((variant) => {
			if (variant.offer_price) return variant.offer_price;
			if (globalOffer) return globalOffer;
			return variant.price;
		});
		return Math.min(...effectivePrices);
	}
	return isOfferActive(product) && product.offer_price
		? toNumber(product.offer_price)
		: toNumber(product.price);
}

export function getProductUrl(product: Product): string {
	return `/productos/${generateProductSlug(product.name, product.id)}`;
}
