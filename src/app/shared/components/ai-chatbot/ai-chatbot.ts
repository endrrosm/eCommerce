import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AiChatResponse, AiChatService, AiProductCard } from '../../../core/services/ai-chat';
import { AuthService } from '../../../core/services/auth';

interface ChatMessage {
  role: 'assistant' | 'user';
  text: string;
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
  isLoading = false;
  query = '';
  messages: ChatMessage[] = [];

  constructor(
    private aiChatService: AiChatService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {
    this.messages = [this.buildWelcomeMessage()];
  }

  get isCorporateUser() {
    return this.authService.isCorporateUser();
  }

  get pageTitle() {
    return this.isCorporateUser ? 'Corporate AI Assistant' : 'Shopping AI Assistant';
  }

  get pageDescription() {
    return this.isCorporateUser
      ? 'Ask about your own store catalog, stock health, revenue breakdown, and linked business data.'
      : 'Ask about products, recommendations, prices, and your own personal order history.';
  }

  get placeholder() {
    return this.isCorporateUser
      ? 'Ask about your products, stock alerts, store revenue, recent catalog items, or business insights...'
      : 'Ask about products, prices, recommendations, or your own orders...';
  }

  get quickPrompts() {
    return this.isCorporateUser
      ? [
          'Show my latest 5 products',
          'List low stock products in my store',
          'What is my store revenue breakdown?',
          'Show recent reviews for my products',
        ]
      : [
          'Show me lowest price 5 headphones',
          'Recommend affordable audio products',
          'What is the status of my latest order?',
          'Show my last order',
        ];
  }

  get exampleTopics() {
    return this.isCorporateUser
      ? [
          'Recent catalog items',
          'Stock alerts',
          'Revenue and order analytics',
          'Product review summaries',
        ]
      : [
          'Product recommendations',
          'Price comparisons',
          'Order history',
          'Latest order status',
        ];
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
            products: this.getRenderableProducts(response),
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
          },
        ];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private getRenderableProducts(response: AiChatResponse): AiProductCard[] {
    if (response.blocked || !response.products?.length) {
      return [];
    }

    const seen = new Set<string>();
    return response.products.filter((product) => {
      const slug = product.slug?.trim();
      const name = product.name?.trim();
      const categoryName = product.categoryName?.trim();
      const description = product.shortDescription?.trim();
      const hasMeaningfulData = !!slug && !!name && (!!description || !!categoryName);
      if (!hasMeaningfulData || seen.has(slug)) {
        return false;
      }

      seen.add(slug);
      return true;
    }).slice(0, 5);
  }

  private buildWelcomeMessage(): ChatMessage {
    return {
      role: 'assistant',
      text: this.isCorporateUser
        ? 'Hi! I can help with your linked store catalog, stock alerts, recent product data, and authorized store analytics.'
        : 'Hi! I can help with product questions and your own order history using only this store\'s authorized data.',
    };
  }
}
