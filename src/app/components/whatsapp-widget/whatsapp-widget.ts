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
    { name: 'SEDE DUITAMA', number: '3134074884', display: '313 407 4884' },
    { name: 'SEDE BOGOTÁ', number: '3245830235', display: '324 583 0235' },
    { name: 'ASESOR', number: '3028342840', display: '302 834 2840' },
  ];

  toggleModal() {
    this.isModalOpen.update(v => !v);
  }

  getWhatsAppLink(number: string): string {
    return `https://wa.me/57${number}`;
  }
}
