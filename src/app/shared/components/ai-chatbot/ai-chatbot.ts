import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AiChatResponse, AiChatService, AiProductCard } from '../../../core/services/ai-chat';
import { AuthService } from '../../../core/services/auth';

interface ChatMessage {
  role: 'assistant' | 'user';
  text: string;
  blocked?: boolean;
  products?: AiProductCard[];
}

@Component({
  selector: 'app-ai-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './ai-chatbot.html',
  styleUrls: ['./ai-chatbot.css']
})
export class AiChatbotComponent {
  isOpen = false;
  isLoading = false;
  query = '';
  messages: ChatMessage[] = [
    {
      role: 'assistant',
      text: 'Hi! I can help with product questions and your own order history using only this store\'s authorized data.',
    },
  ];

  quickPrompts = [
    'Show me lowest price 5 headphones',
    'Recommend affordable audio products',
    'What is the status of my latest order?',
  ];

  constructor(
    private aiChatService: AiChatService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  toggle() {
    this.isOpen = !this.isOpen;
  }

  usePrompt(prompt: string) {
    this.query = prompt;
    this.send();
  }

  trackByProductSlug(_index: number, product: AiProductCard) {
    return product.slug;
  }

  send() {
    const trimmed = this.query.trim();
    if (!trimmed || this.isLoading) {
      return;
    }

    if (!this.authService.currentUserValue) {
      this.messages = [
        ...this.messages,
        {
          role: 'assistant',
          text: 'Please log in first so I can access your order information safely.',
          blocked: true,
        },
      ];
      this.query = '';
      this.cdr.detectChanges();
      return;
    }

    this.messages = [...this.messages, { role: 'user', text: trimmed }];
    this.query = '';
    this.isLoading = true;

    this.aiChatService.sendMessage(trimmed).subscribe({
      next: (response: AiChatResponse) => {
        this.messages = [
          ...this.messages,
          {
            role: 'assistant',
            text: response.answer,
            blocked: response.blocked,
            products: response.products ?? [],
          },
        ];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.messages = [
          ...this.messages,
          {
            role: 'assistant',
            text: 'The AI assistant is temporarily unavailable.',
            blocked: true,
          },
        ];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }
}
