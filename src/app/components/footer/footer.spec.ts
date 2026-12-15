import { TestBed, ComponentFixture } from "@angular/core/testing";
import { ActivatedRoute } from "@angular/router";
import { of } from "rxjs";
import { describe, it, expect, beforeEach } from "vitest";
import { FooterComponent } from "./footer";
import { ThemeService } from "../../services/theme.service";

const APK_URL =
	"https://github.com/osunapc/front-arfeseg/releases/download/v1.0.0/arfeseg-1.0.0.apk";

describe("FooterComponent", () => {
	let fixture: ComponentFixture<FooterComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [FooterComponent],
			providers: [
				{
					provide: ThemeService,
					useValue: { isDarkMode: () => false },
				},
				{ provide: ActivatedRoute, useValue: { params: of({}) } },
			],
		}).compileComponents();

		fixture = TestBed.createComponent(FooterComponent);
		fixture.detectChanges();
	});

	it("renders the APK download link in both footers", () => {
		const links: HTMLAnchorElement[] = Array.from(
			fixture.nativeElement.querySelectorAll(`a[href="${APK_URL}"]`),
		);

		expect(links).toHaveLength(2);
		for (const link of links) {
			expect(link.textContent).toContain("Descargar App");
		}
	});

	it("points the download link to the v1.0.0 release asset", () => {
		expect(fixture.componentInstance.appDownloadUrl).toBe(APK_URL);
	});

	it("shows the current year in the copyright", () => {
		const text: string = fixture.nativeElement.textContent;
		expect(text).toContain(String(new Date().getFullYear()));
	});
});
