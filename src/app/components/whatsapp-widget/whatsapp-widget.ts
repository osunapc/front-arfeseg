import { Component, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-whatsapp-widget',
  standalone: true,
  templateUrl: './whatsapp-widget.html',
})
export class WhatsAppWidgetComponent {
  private platformId = inject(PLATFORM_ID);

  isModalOpen = signal(false);

  contacts = [
    { name: 'SEDE GENERAL', number: '3218429172', display: '321 842 9172' },
    { name: 'SEDE DUITAMA', number: '3134074884', display: '313 407 4884' },
    { name: 'SEDE BOGOTÁ', number: '3245830235', display: '324 583 0235' },
    { name: 'ASESOR', number: '3028342840', display: '302 834 2840' },
  ];

  toggleModal() {
    this.isModalOpen.update(v => !v);
  }

  onFloatingClick() {
    const defaultContact = this.contacts[0];
    this.pushDataLayerEvent('whatsapp_click', {
      location: 'float',
      contact: defaultContact.name,
      phone: defaultContact.number,
      link: this.getWhatsAppLink(defaultContact.number),
    });
    this.toggleModal();
  }

  onContactClick(name: string, number: string) {
    this.pushDataLayerEvent('whatsapp_click', {
      location: 'modal',
      contact: name,
      phone: number,
      link: this.getWhatsAppLink(number),
    });
  }

  getWhatsAppLink(number: string): string {
    return `https://wa.me/57${number}`;
  }

  private pushDataLayerEvent(eventName: string, data: Record<string, unknown>) {
    if (!isPlatformBrowser(this.platformId)) return;
    const dataLayer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
    if (Array.isArray(dataLayer)) {
      dataLayer.push({ event: eventName, ...data });
    }
  }
}
