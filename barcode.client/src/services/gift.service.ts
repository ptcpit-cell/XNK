import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DanhMucQuaTang } from '../type';

@Injectable({ providedIn: 'root' })
export class GiftService {
  constructor(private http: HttpClient,@Inject('BASE_URL') private baseUrl: string) {}

  getDanhMucQuaTang(keyword: string, pageNumber: number, pageSize: number): Observable<{ total: number; items: DanhMucQuaTang[] }> {
    return this.http.get<{ total: number; items: DanhMucQuaTang[] }>(this.baseUrl + 'api/Gift/GetDanhMucQuaTang',
    { params: { keyword, pageNumber, pageSize } });
  }
  createQuaTang(quaTang: DanhMucQuaTang): Observable<any> {
    return this.http.post(this.baseUrl + 'api/Gift/AddQuaTang', quaTang);
  }
  updateQuaTang(quaTang: DanhMucQuaTang): Observable<any> {
    return this.http.put(this.baseUrl + 'api/Gift/UpdateQuaTang', quaTang);
  }
  deleteQuaTang(id: number): Observable<any> {
    return this.http.delete<any>(this.baseUrl + 'api/Gift/DeleteDanhMucQuaTang/' + id);
  }
  getGiftTypes(): Observable<any> {
    return this.http.get(this.baseUrl + 'api/Gift/GetGiftTypes', {});
  }
  createGiftType(giftType: any): Observable<any> {
    return this.http.post(this.baseUrl + 'api/Gift/AddGiftType', giftType);
  }
  updateGiftType(giftType: any): Observable<any> {
    return this.http.put(this.baseUrl + 'api/Gift/UpdateGiftType', giftType);
  }
  deleteGiftType(id: number): Observable<any> {
    return this.http.delete<any>(this.baseUrl + 'api/Gift/DeleteGiftType/' + id);
  }
}
