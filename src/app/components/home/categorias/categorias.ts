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

	scrollNext() {
		if (!isPlatformBrowser(this.platformId)) return;
		if (!this.carouselContainer || this.isScrolling) return;

		this.isScrolling = true;
		const container = this.carouselContainer.nativeElement;
		const cardWidth = 320 + 24;

		this.currentIndex = (this.currentIndex + 1) % this.categories.length;

		container.scrollTo({
			left: this.currentIndex * cardWidth,
			behavior: "smooth",
		});

		setTimeout(() => {
			this.isScrolling = false;
		}, 600);
	}

	scrollPrev() {
		if (!isPlatformBrowser(this.platformId)) return;
		if (!this.carouselContainer || this.isScrolling) return;

		this.isScrolling = true;
		const container = this.carouselContainer.nativeElement;
		const cardWidth = 320 + 24;

		this.currentIndex =
			this.currentIndex === 0
				? this.categories.length - 1
				: this.currentIndex - 1;

		container.scrollTo({
			left: this.currentIndex * cardWidth,
			behavior: "smooth",
		});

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
		const container = this.carouselContainer.nativeElement;
		const cardWidth = 320 + 24;

		this.currentIndex = index;

		container.scrollTo({
			left: index * cardWidth,
			behavior: "smooth",
		});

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
}
