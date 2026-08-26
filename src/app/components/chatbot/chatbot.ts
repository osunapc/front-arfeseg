import { Component, inject, signal, computed, ElementRef, viewChild, effect } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ChatService, QuickAction } from "../../services/chat.service";
import { ThemeService } from "../../services/theme.service";

@Component({
  selector: "app-chatbot",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./chatbot.html",
})
export class ChatbotComponent {
  chatService = inject(ChatService);
  themeService = inject(ThemeService);

  userInput = signal("");
  isHovered = signal(false);

  showTypingIndicator = computed(() => {
    return this.chatService.isLoading() && !this.chatService.messages().some((m) => m.isStreaming);
  });

  private messagesEnd = viewChild<ElementRef>("messagesEnd");

  constructor() {
    effect(() => {
      const msgs = this.chatService.messages();
      if (msgs.length) {
        setTimeout(() => {
          this.messagesEnd()?.nativeElement?.scrollIntoView({ behavior: "smooth" });
        }, 50);
      }
    });
  }

  sendMessage(): void {
    const text = this.userInput();
    if (!text.trim()) return;
    this.chatService.sendMessage(text);
    this.userInput.set("");
  }

  handleQuickAction(action: QuickAction): void {
    if (action.url) {
      window.open(action.url, "_blank", "noopener,noreferrer");
    }
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = "none";
  }
}
