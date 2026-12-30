import {Injectable, signal, inject} from '@angular/core';
import {HttpClient, HttpInterceptorFn} from '@angular/common/http';
import {catchError, tap, throwError} from 'rxjs';
import {backendOrigin} from '../../baseUrl';

@Injectable({providedIn:'root'})
export class AuthService {
  private readonly key = signal('');
  readonly unlocked = signal(false);
  constructor(private readonly http: HttpClient) {}
  token(){return this.key();}
  connect(token:string){
    this.key.set(token.trim()); this.unlocked.set(false);
    return this.http.get(backendOrigin+'/transactions?size=1').pipe(
      tap(()=>this.unlocked.set(true)),
      catchError(err=>{this.lock();return throwError(()=>err);})
    );
  }
  lock(){this.key.set('');this.unlocked.set(false);}
}
export const financeAuthInterceptor: HttpInterceptorFn = (req,next) => {
  const auth=inject(AuthService);
  const target=new URL(req.url, window.location.origin);
  if(target.origin!==backendOrigin || !auth.token()) return next(req);
  return next(req.clone({setHeaders:{Authorization:'Bearer '+auth.token()}})).pipe(catchError(err=>{
    if(err.status===401) auth.lock();
    return throwError(()=>err);
  }));
};
