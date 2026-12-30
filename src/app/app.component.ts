import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ChatComponent } from './chat/chat.component';
import { AuthService } from './service/auth.service';

@Component({
 selector:'app-root',
 standalone:true,
 imports:[RouterOutlet,RouterLink,RouterLinkActive,FormsModule,ChatComponent],
 template:`
 @if(auth.unlocked()){
   <header class="ft-nav"><a class="brand" routerLink="/">FinanceTracker</a><nav aria-label="Navigation">
     <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Transactions</a>
     <a routerLink="/finance" routerLinkActive="active">Finance hub</a>
     <a routerLink="/charts" routerLinkActive="active">Charts</a>
     <a routerLink="/top-payees" routerLinkActive="active">Payees</a>
   </nav><button type="button" (click)="auth.lock()">Lock</button></header>
   <router-outlet></router-outlet><app-chat></app-chat>
 } @else {
   <main class="auth-shell"><section class="auth-card">
     <div class="auth-mark">FT</div><h1>FinanceTracker</h1><p>Unlock your private ledger with your backend access token.</p>
     <form (ngSubmit)="connect()"><label for="token">Access token</label>
       <input type="password" id="token" name="token" [(ngModel)]="token" minlength="32" required autocomplete="off" spellcheck="false" placeholder="Enter your access token">
       @if(error){<p role="alert" class="auth-error">{{error}}</p>}
       <button type="submit" [disabled]="busy || token.trim().length<32">{{busy?'Connecting…':'Unlock ledger'}}</button>
     </form><small>The token stays in this page's memory and is cleared when you lock or reload.</small>
   </section></main>
 }`,
 styles:[`
 .ft-nav{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px 24px;background:#132b3a;color:white;flex-wrap:wrap}
 .ft-nav .brand{font-weight:800;color:#fff;text-decoration:none;font-size:18px}.ft-nav nav{display:flex;gap:16px;flex-wrap:wrap}.ft-nav nav a{color:#d2e8e6;text-decoration:none}.ft-nav nav a.active{color:white;text-decoration:underline;text-underline-offset:5px}.ft-nav button{border:1px solid #7eaaa7;background:transparent;color:white;padding:8px 14px;border-radius:8px}
 .auth-shell{min-height:100vh;background:#e9f0f3;display:grid;place-items:center;padding:20px}.auth-card{max-width:410px;width:100%;background:#fff;border-radius:18px;padding:32px;box-shadow:0 16px 50px #132b3a14;color:#132b3a}.auth-mark{background:#0c6b60;color:white;width:48px;height:48px;display:grid;place-items:center;border-radius:12px;font-weight:800;margin-bottom:24px}.auth-card h1{font-size:28px;letter-spacing:-.5px;margin-bottom:8px}.auth-card label{display:block;font-weight:600;margin:18px 0 6px}.auth-card input{width:100%;border:1px solid #aebfc7;border-radius:8px;padding:12px}.auth-card button{display:block;background:#0c6b60;color:#fff;border:0;border-radius:8px;width:100%;padding:12px;margin:16px 0;font-weight:700}.auth-card button:disabled{opacity:.5}.auth-card small{color:#576d78}.auth-error{color:#ae253c;margin-top:8px}.ft-nav a:focus-visible,.ft-nav button:focus-visible,.auth-card input:focus-visible{outline:3px solid #44a9e8}
 `]
})
export class AppComponent {
  readonly title='finance-tracker-frontend';
  token=''; busy=false; error='';
  constructor(public readonly auth:AuthService){}
  connect(){
    if(this.busy || this.token.trim().length<32)return;
    this.busy=true;this.error='';
    const value=this.token;this.token='';
    this.auth.connect(value).subscribe({next:()=>this.busy=false,error:e=>{this.busy=false;this.error=e.status===401?'Invalid access token.':'Backend unavailable. Try again after deployment.';}});
  }
}
