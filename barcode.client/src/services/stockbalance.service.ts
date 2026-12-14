import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TonKhoPage } from '../type';

@Injectable({ providedIn: 'root' })
export class StockBalanceService {
  constructor(private http: HttpClient, @Inject('BASE_URL') private baseUrl: string) {}
  
  getTonKhoQuaTang(keyword: string, pageNumber: number, pageSize: number): Observable<TonKhoPage> {
    return this.http.get<TonKhoPage>(this.baseUrl + 'api/Gift/GetTonKhoQuaTang', { params: { keyword, pageNumber, pageSize }});
  }

  deleteTonKho(id: number): Observable<any> {
    return this.http.delete<any>(this.baseUrl + 'api/Gift/DeleteTonKhoQuaTang/' + id);
  }
}
