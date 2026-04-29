import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-whatsapp-widget',
  standalone: true,
  templateUrl: './whatsapp-widget.html',
})
export class WhatsAppWidgetComponent {
  isModalOpen = signal(false);

  contacts = [
    { name: 'SEDE GENERAL', number: '3218429172', display: '321 842 9172' },
    { name: 'SEDE DUITAMA', number: '3103029597', display: '310 302 9597' },
    { name: 'SEDE BOGOTÁ', number: '3107773360', display: '310 777 3360' },
    { name: 'ASESOR', number: '3028342840', display: '302 834 2840' },
  ];

  toggleModal() {
    this.isModalOpen.update(v => !v);
  }

  getWhatsAppLink(number: string): string {
    return `https://wa.me/57${number}`;
  }
}
