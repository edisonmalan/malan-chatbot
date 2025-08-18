import { Injectable } from '@angular/core';
import { HttpEventType, HttpHeaders } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http'; // <--- importante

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

  private API_URL = 'http://localhost:3000'; // Cambia al endpoint de tu backend si es diferente

  constructor(private http: HttpClient) { }

  private generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

 async getBotResponse(userMessage: Message): Promise<Message> {
  let botResponse: any;

  try {
    if (userMessage.type === 'text') {
      // ✅ Ajustar al endpoint correcto del backend
      botResponse = await lastValueFrom(
        this.http.post(`${this.API_URL}/api/chat`, { message: userMessage.text })
      );
    } else if (userMessage.type === 'image' && userMessage.imageDataUrl) {
      // Convertir base64 a Blob
      const blob = this.dataURLtoBlob(userMessage.imageDataUrl);
      const formData = new FormData();
      formData.append('image', blob, 'image.png');

      // ✅ Ajustar al endpoint correcto del backend
      botResponse = await lastValueFrom(
  this.http.post(`${this.API_URL}/api/chat/text`, { message: userMessage.text })
);

    }

    return {
      id: this.generateId(),
      from: 'bot',
      type: 'text',
      text: botResponse.text || 'No recibí respuesta.',
      timestamp: Date.now()
    };

  } catch (error) {
    console.error('Error al comunicarse con el backend:', error);
    return {
      id: this.generateId(),
      from: 'bot',
      type: 'text',
      text: 'Error al obtener respuesta del servidor.',
      timestamp: Date.now()
    };
  }
}


  // Convierte un base64 DataURL a Blob
  private dataURLtoBlob(dataurl: string) {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);

    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }

    return new Blob([u8arr], { type: mime });
  }
}
