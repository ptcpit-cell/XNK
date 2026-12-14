import { Inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Supplier, Warehouse } from '../type';

@Injectable ({ providedIn: 'root' })
export class CommonService {
  constructor(
    private http: HttpClient,
    @Inject('BASE_URL') private baseUrl: string
  ) {}
  getAllChiNhanh(): Observable<any> {
    return this.http.get(this.baseUrl + 'api/Common/GetChiNhanh', {});
  }
  getAllSupplier(): Observable<any> {
    return this.http.get(this.baseUrl + 'api/Common/GetNhaCungCap', {});
  }
  createSupplier(supplier: Supplier): Observable<any> {
    return this.http.post(this.baseUrl + 'api/Common/AddNhaCungCap', supplier);
  }
  updateSupplier(supplier: Supplier): Observable<any> {
    return this.http.put(this.baseUrl + 'api/Common/UpdateNhaCungCap', supplier);
  }
  changeSupplierStatus(id: number, isActived: boolean): Observable<any> {
    return this.http.post(this.baseUrl + `api/Common/ChangeStatusNhaCungCap/${id}`, isActived );
  }
  deleteSupplier(id: number): Observable<any> {
    return this.http.delete(this.baseUrl + `api/Common/DeleteNhaCungCap/${id}`, {});
  }
  getWarehouse(): Observable<any> {
    return this.http.get(this.baseUrl + 'api/Common/GetKho', {});
  }
  createWarehouse(warehouse: Warehouse): Observable<any> {
    return this.http.post(this.baseUrl + 'api/Common/AddKho', warehouse);
  }
  updateWarehouse(warehouse: Warehouse): Observable<any> {
    return this.http.put(this.baseUrl + 'api/Common/UpdateKho', warehouse);
  }
  changeWarehouseStatus(id: number, isActived: boolean): Observable<any> {
    return this.http.post(this.baseUrl + `api/Common/ChangeStatusKho/${id}`, isActived );
  }
  getWarehouseByChiNhanh(): Observable<any> {
    return this.http.get(this.baseUrl + 'api/Common/GetKhoByChiNhanh', {});
  }
  //
  getThongBao(): Observable<any> {
    const user = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
    const userId = user.userId;
    return this.http.get<any>(
      this.baseUrl + `api/Common/GetMyNotifications?userId=${userId}`
    );
  }
  markAsReadBulk(ids: number[]): Observable<any> {
    const user = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
    const userId = user.userId;
    return this.http.post(
      this.baseUrl + `api/Common/MarkAsReadBulk?userId=${userId}`,
      ids
    );
  }
}