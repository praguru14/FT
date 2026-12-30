import {Injectable, signal, inject} from '@angular/core';
import {HttpClient, HttpInterceptorFn} from '@angular/common/http';
import {catchError, EMPTY, tap, throwError} from 'rxjs';
import {backendOrigin} from '../../baseUrl';

const SESSION_KEY='ft.owner.session.v1';

@Injectable({providedIn:'root'})
export class AuthService {
  private readonly key=signal('');
  readonly unlocked=signal(false);
  readonly notice=signal('');
  constructor(private readonly http:HttpClient){}
  token(){return this.key();}
  savedToken(){
    try{return sessionStorage.getItem(SESSION_KEY)||'';}catch{return '';}
  }
  private persist(token:string){
    try{if(token)sessionStorage.setItem(SESSION_KEY,token);else sessionStorage.removeItem(SESSION_KEY);}catch{}
  }
  connect(token:string,remember=false){
    const value=token.trim();
    this.key.set(value);this.unlocked.set(false);this.notice.set('');
    return this.http.get(backendOrigin+'/transactions?size=1').pipe(
      tap(()=>{if(this.token()===value){this.persist(remember?value:'');this.unlocked.set(true);}}),
      catchError(err=>{if(this.token()===value)this.lock();return throwError(()=>err);})
    );
  }
  lock(message=''){
    this.key.set('');this.unlocked.set(false);this.persist('');this.notice.set(message);
  }
}
export const financeAuthInterceptor:HttpInterceptorFn=(req,next)=>{
  const auth=inject(AuthService);
  const target=new URL(req.url,window.location.origin);
  if(target.origin!==backendOrigin)return next(req);
  const token=auth.token();
  const authenticated=auth.unlocked();
  const request=token?req.clone({setHeaders:{Authorization:'Bearer '+token}}):req;
  return next(request).pipe(catchError(err=>{
    if(err.status===401&&authenticated){
      // Ignore a late response from an older session instead of locking a new one.
      if(auth.token()===token)auth.lock('Your session has expired or the access token changed. Unlock your ledger again.');
      // The protected views are removed by the root component; don't display raw
      // unauthorized errors or trigger their error alerts while leaving the view.
      return EMPTY;
    }
    return throwError(()=>err);
  }));
};
