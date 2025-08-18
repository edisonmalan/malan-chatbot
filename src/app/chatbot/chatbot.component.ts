import { Component, ElementRef, OnInit, ViewChild, AfterViewChecked } from '@angular/core';
import { ChatbotService, Message } from './chatbot.service';
import { CommonModule } from '@angular/common';       
import { FormsModule } from '@angular/forms';  
import { HttpClientModule } from '@angular/common/http'; 

@Component({
  selector: 'app-chatbot',
  standalone: true,  
  imports: [CommonModule, FormsModule, HttpClientModule], 
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit, AfterViewChecked {

  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  messages: Message[] = [];
  inputText: string = '';
  selectedFile?: File;
  selectedPreview?: string;
  sending = false;

  readonly MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

  constructor(private chatbotService: ChatbotService) { }

  ngOnInit(): void {
    this.loadMessages();
    if (this.messages.length === 0) {
      this.addBotMessage('Hola 👋 Soy tu asistente virtual. ¿En qué puedo ayudarte?');
    }
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  private addBotMessage(text: string) {
    this.messages.push({
      id: this.generateId(),
      from: 'bot',
      type: 'text',
      text,
      timestamp: Date.now()
    });
    this.saveMessages();
  }

  private generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];

    if (!file.type.startsWith('image/')) {
      alert('Solo se permiten imágenes.');
      input.value = '';
      return;
    }

    if (file.size > this.MAX_IMAGE_SIZE) {
      alert('La imagen es muy grande. Máximo 2MB.');
      input.value = '';
      return;
    }

    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.selectedPreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeSelectedImage() {
    this.selectedFile = undefined;
    this.selectedPreview = undefined;
  }

  async sendMessage() {
    if (this.sending) return;
    if (!this.inputText.trim() && !this.selectedPreview) return;

    this.sending = true;

    let userMessage: Message = this.selectedPreview
      ? {
          id: this.generateId(),
          from: 'user',
          type: 'image',
          imageDataUrl: this.selectedPreview,
          timestamp: Date.now()
        }
      : {
          id: this.generateId(),
          from: 'user',
          type: 'text',
          text: this.inputText.trim(),
          timestamp: Date.now()
        };

    this.messages.push(userMessage);
    this.saveMessages();

    this.inputText = '';
    this.removeSelectedImage();

    try {
      const botReply = await this.chatbotService.getBotResponse(userMessage);
      console.log("Respuesta cruda del backend:", botReply);

      this.messages.push(botReply);
      this.saveMessages();
    } finally {
      this.sending = false;
    }
  }

  private saveMessages() {
    try {
      localStorage.setItem('malan_chat_messages', JSON.stringify(this.messages));
    } catch {
      // Fail silently
    }
  }

  private loadMessages() {
    try {
      const raw = localStorage.getItem('malan_chat_messages');
      if (raw) this.messages = JSON.parse(raw);
    } catch {
      this.messages = [];
    }
  }

  private scrollToBottom() {
    try {
      const el = this.messagesContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    } catch { }
  }
}
