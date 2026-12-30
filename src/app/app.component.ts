import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ChatComponent } from './chat/chat.component';

@Component({
 selector:'app-root',
 standalone:true,
 imports:[RouterOutlet,RouterLink,RouterLinkActive,ChatComponent],
 template:`
   <header class="ft-nav"><a class="brand" routerLink="/">FinanceTracker</a><nav aria-label="Navigation">
     <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Transactions</a>
     <a routerLink="/finance" routerLinkActive="active">Finance hub</a>
     <a routerLink="/charts" routerLinkActive="active">Charts</a>
     <a routerLink="/top-payees" routerLinkActive="active">Payees</a>
   </nav></header>
   <router-outlet></router-outlet><app-chat></app-chat>
 `,
 styles:[`
 .ft-nav{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px 24px;background:#132b3a;color:white;flex-wrap:wrap}
 .ft-nav .brand{font-weight:800;color:#fff;text-decoration:none;font-size:18px}.ft-nav nav{display:flex;gap:16px;flex-wrap:wrap}.ft-nav nav a{color:#d2e8e6;text-decoration:none}.ft-nav nav a.active{color:white;text-decoration:underline;text-underline-offset:5px}.ft-nav a:focus-visible{outline:3px solid #44a9e8}
 `]
})
export class AppComponent {readonly title='finance-tracker-frontend';}
