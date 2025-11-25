import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chat, ChatContext, ChatMessage } from '../../core/services/chat';

@Component({
  selector: 'app-chatbot',
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.css',
})
export class Chatbot {
  @Input() context!: ChatContext;
  @Input() position: 'bottom-right' | 'bottom-left' = 'bottom-right';

  private chatService = inject(Chat);

  isOpen = signal(false);
  messages = signal<ChatMessage[]>([]);
  userInput = signal('');
  isLoading = signal(false);

  get contextId(): string {
    return `${this.context.type}-${this.context.data.id || 'general'}`;
  }

  toggleChat(): void {
    this.isOpen.update(v => !v);
    if (this.isOpen()) {
      // Load existing history
      this.messages.set(this.chatService.getChatHistory(this.contextId));
    }
  }

  sendMessage(): void {
    const message = this.userInput().trim();
    if (!message || this.isLoading()) return;

    this.isLoading.set(true);
    
    this.chatService.sendMessage(message, this.context).subscribe({
      next: (response) => {
        this.messages.set(this.chatService.getChatHistory(this.contextId));
        this.userInput.set('');
        this.isLoading.set(false);
        
        // Auto scroll to bottom
        setTimeout(() => this.scrollToBottom(), 100);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  clearChat(): void {
    if (confirm('Voulez-vous effacer toute la conversation ?')) {
      this.chatService.clearHistory(this.contextId);
      this.messages.set([]);
    }
  }

  private scrollToBottom(): void {
    const messagesContainer = document.querySelector('.chat-messages');
    if (messagesContainer) {
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  }

  handleKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
