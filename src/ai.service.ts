import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {backendOrigin} from './baseUrl';
@Injectable({providedIn:'root'})
export class AiService {
 constructor(private http:HttpClient){}
 askAI(question:string){return this.http.post<{message:string,data:any}>(backendOrigin+'/ai/query',{question});}
}
