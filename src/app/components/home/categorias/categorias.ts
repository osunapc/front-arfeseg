import {
	Component,
	ElementRef,
	ViewChild,
	OnInit,
	OnDestroy,
	AfterViewInit,
} from "@angular/core";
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

	private autoScrollInterval: any;
	currentIndex = 0;
	private isScrolling = false;

	ngOnInit() {
		// Auto-scroll will start after view init
	}

	ngAfterViewInit() {
		// Start auto-scroll after view is ready
		setTimeout(() => {
			this.startAutoScroll();
		}, 1000);
	}

	ngOnDestroy() {
		this.stopAutoScroll();
	}

	startAutoScroll() {
		this.autoScrollInterval = setInterval(() => {
			if (!this.isScrolling) {
				this.scrollNext();
			}
		}, 4000); // Increased to 4 seconds for better viewing time
	}

	stopAutoScroll() {
		if (this.autoScrollInterval) {
			clearInterval(this.autoScrollInterval);
		}
	}

	scrollNext() {
		if (!this.carouselContainer || this.isScrolling) return;

		this.isScrolling = true;
		const container = this.carouselContainer.nativeElement;
		const cardWidth = 320 + 24; // card width + gap

		this.currentIndex = (this.currentIndex + 1) % this.categories.length;

		container.scrollTo({
			left: this.currentIndex * cardWidth,
			behavior: "smooth",
		});

		// Reset scrolling flag after animation completes
		setTimeout(() => {
			this.isScrolling = false;
		}, 600);
	}

	scrollPrev() {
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

		// Reset scrolling flag after animation completes
		setTimeout(() => {
			this.isScrolling = false;
		}, 600);

		// Restart auto-scroll
		this.stopAutoScroll();
		this.startAutoScroll();
	}

	scrollToIndex(index: number) {
		if (!this.carouselContainer || this.isScrolling) return;

		this.isScrolling = true;
		const container = this.carouselContainer.nativeElement;
		const cardWidth = 320 + 24;

		this.currentIndex = index;

		container.scrollTo({
			left: index * cardWidth,
			behavior: "smooth",
		});

		// Reset scrolling flag after animation completes
		setTimeout(() => {
			this.isScrolling = false;
		}, 600);

		// Restart auto-scroll timer
		this.stopAutoScroll();
		this.startAutoScroll();
	}

	// Pause auto-scroll on hover
	pauseAutoScroll() {
		this.stopAutoScroll();
	}

	// Resume auto-scroll on mouse leave
	resumeAutoScroll() {
		this.startAutoScroll();
	}

	// Handle navigation button clicks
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
