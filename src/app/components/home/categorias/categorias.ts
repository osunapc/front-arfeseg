import {
	Component,
	ElementRef,
	ViewChild,
	OnInit,
	OnDestroy,
	AfterViewInit,
	inject,
	PLATFORM_ID,
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { RouterLink } from "@angular/router";
import { CommonModule } from "@angular/common";

import { PRODUCT_CATEGORIES } from "../../../shared/constants/categories";

@Component({
	selector: "app-categorias",
	imports: [RouterLink, CommonModule],
	templateUrl: "./categorias.html",
})
export class Categorias implements OnInit, AfterViewInit, OnDestroy {
	categories = PRODUCT_CATEGORIES;
	@ViewChild("carouselContainer")
	carouselContainer!: ElementRef<HTMLDivElement>;

	private platformId = inject(PLATFORM_ID);
	private autoScrollInterval: any;
	currentIndex = 0;
	private isScrolling = false;

	ngOnInit() {
		// Auto-scroll will start after view init
	}

	ngAfterViewInit() {
		if (!isPlatformBrowser(this.platformId)) return;
		setTimeout(() => {
			this.startAutoScroll();
		}, 1000);
	}

	ngOnDestroy() {
		this.stopAutoScroll();
	}

	startAutoScroll() {
		if (!isPlatformBrowser(this.platformId)) return;
		this.autoScrollInterval = setInterval(() => {
			if (!this.isScrolling) {
				this.scrollNext();
			}
		}, 4000);
	}

	stopAutoScroll() {
		if (this.autoScrollInterval) {
			clearInterval(this.autoScrollInterval);
		}
	}

	private scrollToElement(index: number) {
		if (!this.carouselContainer) return;
		const container = this.carouselContainer.nativeElement;
		const element = container.children[index] as HTMLElement | undefined;
		if (!element) return;

		const left =
			element.getBoundingClientRect().left -
			container.getBoundingClientRect().left +
			container.scrollLeft;

		container.scrollTo({ left, behavior: "smooth" });
	}

	scrollNext() {
		if (!isPlatformBrowser(this.platformId)) return;
		if (!this.carouselContainer || this.isScrolling) return;

		this.isScrolling = true;
		this.currentIndex = (this.currentIndex + 1) % this.categories.length;
		this.scrollToElement(this.currentIndex);

		setTimeout(() => {
			this.isScrolling = false;
		}, 600);
	}

	scrollPrev() {
		if (!isPlatformBrowser(this.platformId)) return;
		if (!this.carouselContainer || this.isScrolling) return;

		this.isScrolling = true;
		this.currentIndex =
			this.currentIndex === 0
				? this.categories.length - 1
				: this.currentIndex - 1;
		this.scrollToElement(this.currentIndex);

		setTimeout(() => {
			this.isScrolling = false;
		}, 600);

		this.stopAutoScroll();
		this.startAutoScroll();
	}

	scrollToIndex(index: number) {
		if (!isPlatformBrowser(this.platformId)) return;
		if (!this.carouselContainer || this.isScrolling) return;

		this.isScrolling = true;
		this.currentIndex = index;
		this.scrollToElement(this.currentIndex);

		setTimeout(() => {
			this.isScrolling = false;
		}, 600);

		this.stopAutoScroll();
		this.startAutoScroll();
	}

	pauseAutoScroll() {
		this.stopAutoScroll();
	}

	resumeAutoScroll() {
		this.startAutoScroll();
	}

	handlePrevClick(event: Event) {
		event.preventDefault();
		event.stopPropagation();
		this.scrollPrev();
	}

	handleNextClick(event: Event) {
		event.preventDefault();
		event.stopPropagation();
		this.scrollNext();
	}

	handleDotClick(event: Event, index: number) {
		event.preventDefault();
		event.stopPropagation();
		this.scrollToIndex(index);
	}

	onImageError(event: Event) {
		const img = event.target as HTMLImageElement;
		img.style.display = "none";
	}
}
