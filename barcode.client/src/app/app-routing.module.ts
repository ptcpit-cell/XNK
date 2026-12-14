import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DangNhapComponent } from './dang-nhap/dang-nhap.component';
import { AuthGuard } from '../auth/auth.guard';
import { HomeComponent } from './home/home.component';
import { UserComponent } from './user/user.component';
import { RoleComponent } from './role/role.component';
import { TicketInoutComponent } from './ticket-inout/ticket-inout.component';
import { CreateComponent } from './ticket-inout/create/create.component';
import { EditComponent } from './ticket-inout/edit/edit.component';
import { WarehouseComponent } from './warehouse/warehouse.component';
import { GiftComponent } from './gift/gift.component';
import { StockBalanceComponent } from './stock-balance/stock-balance.component';
import { PrintTicketComponent } from './print-ticket/print-ticket.component';
import { SupplierComponent } from './supplier/supplier.component';
import { GiftTypeComponent } from './gift-type/gift-type.component';

const routes: Routes = [
  { path: 'auth/login', component: DangNhapComponent },
  // Các route cần đăng nhập (được bảo vệ bởi AuthGuard)
  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      {
        path: 'home', component: HomeComponent
      },
      
      {
        path: 'user', component: UserComponent,
        data: { permission: 'Xem user' }
      },
      {
        path: 'role', component: RoleComponent,
        data: { permission: 'Xem role' }
      },
      {
        path: 'ticket-inout', component: TicketInoutComponent, data: { permission: 'Xem phiếu xuất/nhập' }
      },
      {
         path: 'ticket-inout/create', component: CreateComponent, data: { permission: 'Tạo phiếu xuất nhập'}
      },
      {
         path: 'ticket-inout/edit', component: EditComponent, data: { permission: 'Sửa phiếu xuất nhập'}
      },
      {
        path: 'print-ticket', component: PrintTicketComponent, data: { permission: 'In phiếu xuất nhập'}
      },
      {
        path: 'warehouse', component: WarehouseComponent, data: { permission: 'Xem kho' }
      },
      {
        path: 'gift', component: GiftComponent, data: { permission: 'Xem quà tặng' }
      },
      {
        path: 'supplier', component: SupplierComponent, data: { permission: 'Xem nhà cung cấp' }
      },
      {
        path: 'stock-balance', component: StockBalanceComponent, data: { permission: 'Xem tồn kho' }
      },
      {
        path: 'gift-type', component: GiftTypeComponent, data: { permission: 'Xem loại quà' }
      }
      // { path: 'nhan-vien/create', component: NhanVienFormComponent, data: { permission: 'Thêm nhân viên' } },
      // { path: 'nhan-vien/edit/:nhanVienId', component: NhanVienFormComponent, data: { permission: 'Sửa nhân viên' } },
      // { path: 'nhan-vien/detail/:nhanVienId', component: NhanVienDetailComponent, data: { permission: 'Xem chi tiết nhân viên' } },
      // {
      //   path: 'ung-vien', component: UngVienComponent,
      //   data: { permission: 'Xem ứng viên' }
      // },
      
    ]
  },

  // Mặc định nếu không khớp route nào thì về login hoặc trang chính (Guard sẽ tự xử lý)
  { path: '**', redirectTo: 'home' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
