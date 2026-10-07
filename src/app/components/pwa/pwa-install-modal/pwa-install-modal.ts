import {
	Component,
	OnDestroy,
	OnInit,
	inject,
	signal,
} from "@angular/core";
import { PwaService } from "../../../services/pwa.service";

const SHOW_DELAY_MS = 1800;

@Component({
	selector: "app-pwa-install-modal",
	standalone: true,
	templateUrl: "./pwa-install-modal.html",
})
export class PwaInstallModalComponent implements OnInit, OnDestroy {
	private pwa = inject(PwaService);
	private timer: ReturnType<typeof setTimeout> | undefined;

	visible = signal(false);
	showInstructions = signal(false);
	installing = signal(false);

	isInstalled = this.pwa.isInstalled;
	canPrompt = this.pwa.canPrompt;
	isIos = this.pwa.isIos;

	ngOnInit(): void {
		if (this.isInstalled()) return;

		this.timer = setTimeout(() => {
			if (!this.isInstalled()) this.visible.set(true);
		}, SHOW_DELAY_MS);
	}

	ngOnDestroy(): void {
		if (this.timer) clearTimeout(this.timer);
	}

	close(): void {
		this.visible.set(false);
	}

	async install(): Promise<void> {
		if (!this.canPrompt()) {
			this.showInstructions.set(true);
			return;
		}

		this.installing.set(true);
		try {
			const outcome = await this.pwa.promptInstall();
			if (outcome === "unavailable") {
				this.showInstructions.set(true);
				return;
			}
			this.visible.set(false);
		} finally {
			this.installing.set(false);
		}
	}
}