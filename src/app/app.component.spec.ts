import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {AppComponent} from './app.component';
describe('AppComponent',()=>{
 beforeEach(async()=>{await TestBed.configureTestingModule({imports:[AppComponent],providers:[provideRouter([]),provideHttpClient()]}).compileComponents();});
 it('starts locked with an access-token prompt',()=>{const f=TestBed.createComponent(AppComponent);f.detectChanges();expect(f.nativeElement.querySelector('input[type=password]')).toBeTruthy();expect(f.nativeElement.querySelector('h1').textContent).toContain('FinanceTracker');});
});