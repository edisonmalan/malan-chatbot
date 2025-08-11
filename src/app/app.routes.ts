import { RouterModule, Routes } from '@angular/router';
import { ChatbotComponent } from './chatbot/chatbot.component';
import { NgModule } from '@angular/core';

export const routes: Routes = [
  { path: 'chatbot', component: ChatbotComponent },
  { path: '', redirectTo: '/chatbot', pathMatch: 'full' },
  { path: '**', redirectTo: '/chatbot' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
