import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Subscription, timer, switchMap } from 'rxjs';
import { backendOrigin } from '../../baseUrl';

@Component({
 selector:'app-finance-tools',standalone:true,imports:[CommonModule,FormsModule],
 templateUrl:'./finance-tools.component.html',styleUrl:'./finance-tools.component.css'
})
export class FinanceToolsComponent implements OnInit,OnDestroy {
 private readonly api=backendOrigin+'/finance';
 private readonly tx=backendOrigin+'/transactions';
 month=new Date().toISOString().slice(0,7);
 tab='Overview'; tabs=['Overview','Budgets','Accounts','Cards','Imports'];
 summary:any={}; budgets:any[]=[]; accounts:any[]=[]; cards:any[]=[]; recurring:any[]=[]; categories:any[]=[]; merchants:any[]=[]; runs:any[]=[]; duplicates:any[]=[]; failures:any[]=[];
 loading=false; saving=false; message=''; error='';
 budget={category:'',limit:0};
 account={name:'',bankName:'',accountType:'BANK',lastFour:'',openingBalance:0,creditLimit:null as number|null};
 manual={accountId:null as number|null,date:new Date().toISOString().slice(0,10),amount:0,type:'DEBIT',category:'Groceries',payee:''};
 transfer={fromAccountId:null as number|null,toAccountId:null as number|null,date:new Date().toISOString().slice(0,10),amount:0};
 statement={accountId:null as number|null,statementDate:new Date().toISOString().slice(0,10),dueDate:'',totalDue:0,paidAmount:0};
 fromDate='';toDate=''; private polling?:Subscription;
 private pendingRequests=new Map<string,{fingerprint:string,id:string}>();
 private requestId(key:string,body:any){const fingerprint=JSON.stringify(body);let pending=this.pendingRequests.get(key);if(!pending||pending.fingerprint!==fingerprint){pending={fingerprint,id:crypto.randomUUID()};this.pendingRequests.set(key,pending);}return pending.id;}
 constructor(private http:HttpClient){}
 ngOnInit(){this.load();this.polling=timer(5000,5000).pipe(switchMap(()=>this.http.get<any[]>(this.tx+'/imports'))).subscribe({next:r=>this.runs=r,error:()=>{}});}
 ngOnDestroy(){this.polling?.unsubscribe();}
 load(){
  this.loading=true;this.error='';
  if(this.month<'2026-09')this.month='2026-09';
  const params={month:this.month};
  forkJoin({
   summary:this.http.get<any>(this.api+'/summary',{params}),
   categories:this.http.get<any[]>(this.api+'/categories',{params}),
   merchants:this.http.get<any[]>(this.api+'/merchants',{params}),
   budgets:this.http.get<any[]>(this.api+'/budgets',{params}),
   recurring:this.http.get<any[]>(this.api+'/recurring',{params}),
   accounts:this.http.get<any[]>(this.api+'/accounts'),
   cards:this.http.get<any[]>(this.api+'/cards/statements'),
   runs:this.http.get<any[]>(this.tx+'/imports'),
   duplicates:this.http.get<any[]>(this.api+'/duplicates'),
   failures:this.http.get<any[]>(this.tx+'/imports/failures')
  }).subscribe({next:r=>{Object.assign(this,r);this.loading=false;},error:e=>{this.loading=false;this.error=this.describe(e);}});
 }
 describe(e:any){return e.status===409?'A sync is already running or the request conflicts with existing data.':e.status===503?'Mail or model configuration is missing.':'Request failed. Check the form and backend deployment.';}
 private submit(method:'POST'|'PUT',path:string,body:any,success:string,requestKey?:string){
  if(this.saving)return;this.saving=true;this.error='';this.message='';
  this.http.request(method,path,{body}).subscribe({next:()=>{if(requestKey)this.pendingRequests.delete(requestKey);this.saving=false;this.message=success;this.load();},error:e=>{this.saving=false;this.error=this.describe(e);}});
 }
 saveBudget(){this.submit('PUT',this.api+'/budgets',{month:this.month,...this.budget},'Budget saved.');}
 saveAccount(){this.submit('POST',this.api+'/accounts',this.account,'Account added.');}
 saveManual(){this.submit('POST',this.api+'/transactions',{...this.manual,requestId:this.requestId('manual',this.manual)},'Transaction recorded.','manual');}
 saveTransfer(){this.submit('POST',this.api+'/transfers',{...this.transfer,requestId:this.requestId('transfer',this.transfer)},'Transfer recorded.','transfer');}
 saveStatement(){this.submit('PUT',this.api+'/cards/statements',this.statement,'Statement saved.');}
 startImport(){this.submit('POST',this.tx+'/refresh',{fromDate:this.fromDate||null,toDate:this.toDate||null},'Import queued. Watch the run status below.');}
 maxCategory(){return Math.max(1,...this.categories.map(x=>Number(x.total)||0));}
 get cardAccounts(){return this.accounts.filter(a=>a.account_type==='CREDIT_CARD');}
}
