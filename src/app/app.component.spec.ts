import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {provideHttpClient,withInterceptors} from '@angular/common/http';
import {provideHttpClientTesting,HttpTestingController} from '@angular/common/http/testing';
import {AppComponent} from './app.component';
import {AuthService,financeAuthInterceptor} from './service/auth.service';
import {backendOrigin} from '../baseUrl';
import {HttpClient} from '@angular/common/http';
describe('Authentication',()=>{
 const token='synthetic-test-token-for-browser-session-123';
 const key='ft.owner.session.v1';
 let requests:HttpTestingController;
 beforeEach(async()=>{
  sessionStorage.removeItem(key);
  await TestBed.configureTestingModule({imports:[AppComponent],providers:[provideRouter([]),provideHttpClient(withInterceptors([financeAuthInterceptor])),provideHttpClientTesting()]}).compileComponents();
  requests=TestBed.inject(HttpTestingController);
 });
 afterEach(()=>{requests.verify();sessionStorage.removeItem(key);});
 it('shows a private unlock screen when no session exists',()=>{const f=TestBed.createComponent(AppComponent);f.detectChanges();expect(f.nativeElement.querySelector('input[type=password]')).toBeTruthy();});
 it('remembers validated access in this tab and clears it on lock',()=>{
  const auth=TestBed.inject(AuthService);
  auth.connect(token,true).subscribe();
  const login=requests.expectOne(backendOrigin+'/transactions?size=1');
  expect(login.request.headers.get('Authorization')).toBe('Bearer '+token);
  login.flush({content:[]});expect(auth.unlocked()).toBeTrue();expect(auth.savedToken()).toBe(token);
  auth.lock();expect(auth.savedToken()).toBe('');expect(auth.unlocked()).toBeFalse();
 });
 it('relocks without forwarding an unauthorized response to a protected view',()=>{
  const auth=TestBed.inject(AuthService);auth.connect(token,true).subscribe();
  requests.expectOne(backendOrigin+'/transactions?size=1').flush({content:[]});
  const http=TestBed.inject(HttpClient);let forwarded=false;
  http.get(backendOrigin+'/finance/accounts').subscribe({error:()=>forwarded=true});
  requests.expectOne(backendOrigin+'/finance/accounts').flush(null,{status:401,statusText:'Unauthorized'});
  expect(forwarded).toBeFalse();expect(auth.unlocked()).toBeFalse();expect(auth.savedToken()).toBe('');expect(auth.notice()).toContain('session');
 });
 it('does not attach the token to unrelated origins',()=>{
  const auth=TestBed.inject(AuthService);auth.connect(token,false).subscribe();
  requests.expectOne(backendOrigin+'/transactions?size=1').flush({content:[]});
  TestBed.inject(HttpClient).get('https://example.com/test').subscribe();
  const unrelated=requests.expectOne('https://example.com/test');expect(unrelated.request.headers.has('Authorization')).toBeFalse();unrelated.flush({});
 });
});
