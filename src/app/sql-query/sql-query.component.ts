import {Component} from '@angular/core';
import {RouterLink} from '@angular/router';
@Component({selector:'app-sql-query',standalone:true,imports:[RouterLink],template:`<p>The raw SQL tool was retired. <a routerLink="/finance">Open safe finance analytics</a>.</p>`})
export class SqlQueryComponent {}
