import { AuthService } from './../../auth/auth.service';
import { Component, OnInit } from '@angular/core';
import { PhieuBanGiao } from '../../type';

@Component({
  selector: 'app-print-ticket',
  standalone: false,
  templateUrl: './print-ticket.component.html',
  styleUrl: './print-ticket.component.css',
})
export class PrintTicketComponent implements OnInit{
  readonly printSectionId = 'phieu-ban-giao-print';  // trùng id của thẻ bọc nội dung in
  readonly printTitle = 'Biên bản giao nhận';
  readonly useExistingCss = true;

  // Mỗi liên là một trang in riêng, có thể dùng Id phiếu để xác định
  readonly liens = ['1'];

  phieu: PhieuBanGiao | null = null;
  tongSoLuong = 0;
  emptyRows: number[] = [];   // số thứ tự của các dòng trống

  constructor(private authService: AuthService) { }
   
  ngOnInit(): void {
    this.loadPhieu();
  }

  loadPhieu(): void {
    // TODO: gọi API lấy phiếu theo id; tạm thời dùng dữ liệu giả để chạy thử in
    this.setPhieu({
      ngay: new Date(),
      tenBenGiao: 'Trần Khôi Nguyên',
      chiNhanhGiao: 'PTC',
      tenBenNhan: 'Lý Không Lẽ',
      chiNhanhNhan: 'TAS',
      ghiChu: 'Đơn hàng quà tặng',
      nguoiLapPhieu: this.authService.currentUserValue.tenNguoiDung,
      lines: [
        { maQua: 'DCHVTYGOICO', tenQua: 'Gối cổ', soLuong: 40, ghiChu: '' },
        { maQua: 'G002', tenQua: 'Gấu bông', soLuong: 15, ghiChu: 'Màu nâu' }
      ]
    });
  }

  private setPhieu(p: PhieuBanGiao): void {
    this.phieu = p;
    this.tongSoLuong = p.lines.reduce((sum, l) => sum + l.soLuong, 0);
  }
}
