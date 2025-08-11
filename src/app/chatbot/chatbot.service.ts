import { Injectable } from '@angular/core';

export interface Message {
  id: string;
  from: 'user' | 'bot';
  type: 'text' | 'image';
  text?: string;
  imageDataUrl?: string;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {

  constructor() { }

  private generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  getBotResponse(userMessage: Message): Promise<Message> {
    return new Promise(resolve => {
      setTimeout(() => {
        let responseText = 'No entendí tu mensaje, ¿puedes reformularlo?';

        if (userMessage.type === 'image') {
          responseText = 'Recibí tu imagen, ¿quieres que te dé más info del producto?';
        } else if (userMessage.text) {
          const msg = userMessage.text.toLowerCase();
          if (msg.includes('precio')) {
            responseText = 'El precio de ese producto es $99.99.';
          } else if (msg.includes('envío') || msg.includes('envio')) {
            responseText = 'El envío demora de 3 a 5 días hábiles.';
          } else {
            responseText = `Buscando información para: "${userMessage.text}"`;
          }
        }

        resolve({
          id: this.generateId(),
          from: 'bot',
          type: 'text',
          text: responseText,
          timestamp: Date.now()
        });
      }, 700);
    });
  }
}
