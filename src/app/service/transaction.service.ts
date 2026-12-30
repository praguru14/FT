import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, EMPTY, expand, reduce, switchMap, timer, filter, take, timeout, map } from 'rxjs';
import { baseUrl } from '../../baseUrl';

export interface Transaction {
  id: any;
  date: string; // ISO date string
  amount: number;
  type: string;
  toUpi: string;
  payeeName: string;
  bankName: string;
  emailReceivedDate?: string;
 categorySwipe?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private baseUrl = baseUrl.apiUrl;

  // private baseUrl = 'https://financetracker-vgmc.onrender.com/transactions';

  constructor(private http: HttpClient) {}

getPreviousDayBalance(date: string): Observable<number> {
  const params = new HttpParams().set('date', date);
  return this.http.get<number>(`${this.baseUrl}/balance`, { params });
}

  getTransactions(params?:any): Observable<{content:Transaction[]}> {
    return this.getPaged(params??{});
  }
  getTransactionsWithBills(params?:any, includeBills=false): Observable<{content:Transaction[]}> {
    return this.getPaged({...params,includeBills});
  }
  private getPaged(params:any):Observable<{content:Transaction[]}> {
    const requested=Math.max(1,Number(params.size)||10);
    const firstPage=Number(params.page)||0;
    const size=Math.min(200,requested);
    const get=(page:number)=>{
      let hp=new HttpParams();
      const values={type:'DEBIT',...params,page,size};
      for(const [k,v] of Object.entries(values))if(v!==null&&v!==undefined)hp=hp.set(k,String(v));
      return this.http.get<{content:Transaction[],totalPages:number,number:number}>(this.baseUrl,{params:hp});
    };
    if(requested<=200)return get(firstPage);
    return get(firstPage).pipe(
      expand(p=>p.number+1<p.totalPages && (p.number-firstPage+1)*size<requested?get(p.number+1):EMPTY),
      reduce((all,p)=>all.concat(p.content),[] as Transaction[]),
      map(content=>({content:content.slice(0,requested)}))
    );
  }
  updateCategorySwipe(id: number, category: string) {
  return this.http.put(
    `${this.baseUrl}/${id}/category-swipe`,
    { categorySwipe: category }
  );
}
  // --- Get total spent in a specific month ---
  getTotalSpentInMonth(year: number, month: number): Observable<number> {
    const params = new HttpParams()
      .set('year', year.toString())
      .set('month', month.toString());
    return this.http.get<number>(`${this.baseUrl}/total/month`, { params });
  }

  // --- Get total spent on multiple dates (comma-separated yyyy-MM-dd) ---
  getTotalByDates(dates: string): Observable<{ [date: string]: number }> {
    const params = new HttpParams().set('dates', dates);
    return this.http.get<{ [date: string]: number }>(
      `${this.baseUrl}/total/by-dates`,
      { params }
    );
  }

  // --- Get total spent on arbitrary dates (legacy single/multi-date support) ---
  getTotalSpentOnDates(dates: string): Observable<number> {
    const params = new HttpParams().set('dates', dates);
    return this.http.get<number>(`${this.baseUrl}/total/dates`, { params });
  }
  getTransactionsForDay(date: string) {
    const params = new HttpParams().set('date', date);
    return this.http.get<any[]>(`${this.baseUrl}/day`, { params });
  }

  refresh(){
    return this.http.post<{id:string}>(this.baseUrl+'/refresh',{}).pipe(
      switchMap(job=>timer(0,3000).pipe(
        switchMap(()=>this.http.get<any[]>(this.baseUrl+'/imports')),
        map(jobs=>jobs.find(j=>j.id===job.id)), filter(j=>!!j&&['COMPLETE','PARTIAL','FAILED','SKIPPED'].includes(j.status)),
        take(1),timeout(240000)
      ))
    );
  }
}
