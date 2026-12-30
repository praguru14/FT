import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {AppComponent} from './app.component';
describe('AppComponent',()=>{
 beforeEach(async()=>{await TestBed.configureTestingModule({imports:[AppComponent],providers:[provideRouter([]),provideHttpClient()]}).compileComponents();});
 it('opens the dashboard directly without an access-token screen',()=>{
  const f=TestBed.createComponent(AppComponent);f.detectChanges();
  expect(f.nativeElement.querySelector('nav').textContent).toContain('Finance hub');
  expect(f.nativeElement.querySelector('input[type=password]')).toBeNull();
  expect(f.nativeElement.querySelector('router-outlet')).toBeTruthy();
 });
});
