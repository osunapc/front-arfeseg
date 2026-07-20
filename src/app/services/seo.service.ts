import { Injectable, inject } from "@angular/core";
import { DOCUMENT } from "@angular/common";
import { Meta, Title } from "@angular/platform-browser";

@Injectable({ providedIn: "root" })
export class SeoService {
  private meta = inject(Meta);
  private title = inject(Title);
  private document = inject(DOCUMENT);

  setCanonical(url: string) {
    const head = this.document.querySelector("head");
    let canonical = head?.querySelector<HTMLLinkElement>("link[rel='canonical']");
    if (!canonical) {
      canonical = this.document.createElement("link");
      canonical.rel = "canonical";
      head?.appendChild(canonical);
    }
    canonical.href = url;
  }

  setTitle(title: string) {
    this.title.setTitle(title);
  }

  setMeta(name: string, content: string) {
    this.meta.updateTag({ name, content });
  }

  setOgMeta(property: string, content: string) {
    this.meta.updateTag({ property, content });
  }

  setRobots(content: string) {
    this.meta.updateTag({ name: "robots", content });
  }

  setJsonLd(id: string, schema: object) {
    const head = this.document.querySelector("head");
    const existing = head?.querySelector(`#${id}`);
    if (existing) existing.remove();
    const script = this.document.createElement("script");
    script.type = "application/ld+json";
    script.id = id;
    script.textContent = JSON.stringify(schema);
    head?.appendChild(script);
  }
}
