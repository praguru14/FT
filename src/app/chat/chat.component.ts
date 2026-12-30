import { Component, ElementRef, ViewChild } from '@angular/core';
import { AiService } from '../../ai.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.css'
})
export class ChatComponent {

messages:any[] = [];
userInput = '';
loading = false;
suggestedQuestions: string[] = ["Summarize my spending this month","Show spending by category this month","Show my top merchants this month","How am I doing against budgets?","Show recurring payments","Show credit card statements"];


showSuggestions = true;

constructor(private aiService: AiService) {}
isMinimized = true;

toggleChat(){
  this.isMinimized = !this.isMinimized;
}
ngOnInit(){

  this.suggestedQuestions =
    this.suggestedQuestions
      .sort(() => 0.5 - Math.random())
      .slice(0,10);

}
send(){

  const msg = this.userInput.trim();
  if(!msg) return;

  this.messages.push({
    role:'user',
    text:msg
  });

  this.userInput='';
  this.loading=true;

  this.aiService.askAI(msg).subscribe({next:(res:any)=>{

    

    // If backend sends string
    if(typeof res === 'string'){
      res = JSON.parse(res);
    }

    const message = res.message;
    let tableData = res.data;

    if(!Array.isArray(tableData)){
      tableData = [tableData];
    }

    this.messages.push({
      role:'ai',
      text: message,
      table: tableData
    });

    this.loading=false;

  },error:(err)=>{this.messages.push({role:"ai",text:err.status===503?"AI model unavailable. Use the Finance hub analytics, which do not need a model.":"Unable to complete this request."});this.loading=false;}});

}

askSuggested(q:string){
  this.showSuggestions = false;
  this.userInput = q;
  this.send();
}

@ViewChild('chatBody') chatBody!: ElementRef;

ngAfterViewChecked(){
  this.scrollToBottom();
}

scrollToBottom(){
  if(!this.chatBody?.nativeElement)return;
  this.chatBody.nativeElement.scroll({
    top: this.chatBody.nativeElement.scrollHeight,
    behavior: 'smooth'
  });
}

objectKeys(obj:any){
  return Object.keys(obj);
}

}
