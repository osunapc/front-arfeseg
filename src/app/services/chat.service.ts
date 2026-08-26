import { Injectable, signal, Inject, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";

export interface QuickAction {
  label: string;
  action: string;
  url: string;
}

export interface SuggestedProduct {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  description: string;
  badge?: string;
  mercadoLibreSearchUrl: string;
  catalogUrl: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "arfi";
  text: string;
  isStreaming?: boolean;
  timestamp: Date;
  quickActions?: QuickAction[];
  suggestedProducts?: SuggestedProduct[];
}

const INITIAL_GREETING = "Buenos días sumercé, soy Arfi de ARFESEG, su asesor de confianza en seguridad industrial y EPP. ¿En qué le puedo colaborar hoy para proteger a su equipo de trabajo?";

@Injectable({
  providedIn: "root",
})
export class ChatService {
  private readonly AI_STUDIO_URL = "https://arfi-asistente-comercial-arfeseg.ai.studio";
  private readonly MAX_HISTORY = 4;

  messages = signal<ChatMessage[]>([]);
  isLoading = signal(false);
  isOpen = signal(false);

  private currentStreamingId = "";

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(this.platformId)) {
      this.messages.set([
        {
          id: "initial-greeting",
          sender: "arfi",
          text: INITIAL_GREETING,
          timestamp: new Date(),
          quickActions: [
            { label: "Catálogo Oficial ARFESEG", action: "catalog", url: "https://arfeseg.com/productos" },
            { label: "Tienda en Mercado Libre", action: "mercadolibre", url: "https://listado.mercadolibre.com.co/arfeseg" },
            { label: "Asesoría WhatsApp", action: "whatsapp", url: "https://wa.me/573134074884?text=Hola%20Arfi%2C%20deseo%20asesor%C3%ADa." },
          ],
        },
      ]);
    }
  }

  togglePanel(): void {
    this.isOpen.update((v) => !v);
  }

  clearChat(): void {
    this.messages.set([
      {
        id: "initial-greeting",
        sender: "arfi",
        text: INITIAL_GREETING,
        timestamp: new Date(),
      },
    ]);
  }

  sendMessage(text: string): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const trimmed = text.trim();
    if (!trimmed || this.isLoading()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: new Date(),
    };

    const arfiPlaceholder: ChatMessage = {
      id: `arfi-${Date.now()}`,
      sender: "arfi",
      text: "",
      isStreaming: true,
      timestamp: new Date(),
    };

    this.currentStreamingId = arfiPlaceholder.id;
    this.messages.update((msgs) => [...msgs, userMessage, arfiPlaceholder]);
    this.isLoading.set(true);

    const history = this.messages()
      .filter((msg) => msg.id !== "initial-greeting" && msg.id !== this.currentStreamingId && msg.text.trim() !== "")
      .slice(-this.MAX_HISTORY)
      .map((msg) => ({
        role: msg.sender === "user" ? "user" : "model",
        parts: msg.text,
      }));

    this.streamChat(trimmed, history);
  }

  private async streamChat(message: string, history: { role: string; parts: string }[]): Promise<void> {
    try {
      const response = await fetch(`${this.AI_STUDIO_URL}/api/arfi/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history, sectorContext: "" }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data:")) continue;

          try {
            const parsed = JSON.parse(trimmed.replace(/^data:\s*/, ""));

            if (parsed.chunk) {
              this.appendToStreamingMessage(parsed.chunk);
            }

            if (parsed.done) {
              this.finalizeStreamingMessage(parsed.fullText, parsed.quickActions, parsed.suggestedProducts);
              return;
            }
          } catch {
            // Skip malformed chunks
          }
        }
      }

      this.finalizeStreamingMessage(null, [], []);
    } catch {
      this.fallbackChat(message);
    }
  }

  private async fallbackChat(message: string): Promise<void> {
    try {
      const response = await fetch(`${this.AI_STUDIO_URL}/api/arfi/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history: [], sectorContext: "" }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      this.finalizeStreamingMessage(data.text, data.quickActions, data.suggestedProducts);
    } catch {
      this.finalizeStreamingMessage(
        "Con gusto sumercé, cuénteme qué tipo de labor, riesgo o elemento de protección necesita y le oriento de inmediato. También puede consultar el Catálogo Oficial o contactarnos por WhatsApp.",
        [
          { label: "Catálogo Oficial", action: "catalog", url: "https://arfeseg.com/productos" },
          { label: "WhatsApp", action: "whatsapp", url: "https://wa.me/573134074884" },
        ],
        []
      );
    }
  }

  private appendToStreamingMessage(chunk: string): void {
    this.messages.update((msgs) =>
      msgs.map((msg) =>
        msg.id === this.currentStreamingId ? { ...msg, text: msg.text + chunk } : msg
      )
    );
  }

  private finalizeStreamingMessage(
    fullText: string | null,
    quickActions: QuickAction[],
    suggestedProducts: SuggestedProduct[]
  ): void {
    this.messages.update((msgs) =>
      msgs.map((msg) => {
        if (msg.id !== this.currentStreamingId) return msg;
        return {
          ...msg,
          text: fullText ?? msg.text,
          isStreaming: false,
          quickActions: quickActions?.length ? quickActions : undefined,
          suggestedProducts: suggestedProducts?.length ? suggestedProducts : undefined,
        };
      })
    );
    this.isLoading.set(false);
  }
}
