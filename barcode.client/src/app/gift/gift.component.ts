import { Component, OnDestroy, OnInit } from '@angular/core';
import { ColDef, ICellRendererParams, themeQuartz } from 'ag-grid-community';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { DanhMucQuaTang } from '../../type';
import { PageEvent } from '@angular/material/paginator';
import { GiftService } from '../../services/gift.service';

@Component({
  selector: 'app-gift',
  standalone: false,
  templateUrl: './gift.component.html',
  styleUrl: './gift.component.css',
})
export class GiftComponent implements OnInit, OnDestroy {
  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();
  public theme = themeQuartz;
  rowData: DanhMucQuaTang[] = [];
  total = 0;
  pageIndex = 0; // MatPaginator tính từ 0, API tính từ 1
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];
  keyword = '';
  loading = false;
  readonly currency = (p: { value: number | null }) => p.value == null ? 'Chưa đặt giá' : p.value.toLocaleString('vi-VN');
  private createActionButton(icon: string, color: string, title: string, handler: () => void): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = title;
    btn.className = `btn btn-sm ${color}`;
    btn.innerHTML = `<i class="${icon}"></i>`; // chuỗi cố định do mình viết, an toàn
    btn.addEventListener('click', handler);
    return btn;
  }
  defaultColDef: ColDef = {
    sortable: false,
    filter: false,
    resizable: true,
    lockPosition: true,
    lockPinned: true,
    flex: 1,
    minWidth: 100,
    cellStyle: { overflow: 'visible' },
    headerClass: ['uppercase', 'text-dark', 'bg-light', 'ag-center-header'],
  };
  columnDefs: ColDef<DanhMucQuaTang>[] = [
    {
      headerName: 'STT',
      valueGetter: (params) => {
        return params.node && params.node.rowIndex != null ? params.node.rowIndex + 1 : null;
      },
      width: 60,
      pinned: 'left',
    },
    { headerName: 'Mã quà', field: 'maQua', width: 160, pinned: 'left' },
    { headerName: 'Tên quà', field: 'tenQua', width: 220, pinned: 'left' },
    {
      headerName: 'Màu',
      field: 'mau',
      minWidth: 120,
      valueFormatter: (p) => p.value ?? '',
    },
    {
      headerName: 'Size',
      field: 'size',
      valueFormatter: (p) => p.value ?? '',
    },
    {
      headerName: 'Logo',
      field: 'logo',
      valueFormatter: (p) => p.value ?? '',
    },
    {
      headerName: 'Nhà cung cấp',
      field: 'tenNhaCungCap',
      valueFormatter: (p) => p.value ?? '',
      minWidth: 180,
    },
    {
      headerName: 'Loại quà',
      field: 'loaiQua',
      valueFormatter: (p) => p.value ?? '',
      minWidth: 150,
    },
    {
      headerName: 'Giá vốn',
      field: 'giaVonBanDau',
      minWidth: 150,
      valueFormatter: this.currency,
    },
    {
      headerName: 'Ngày tạo',
      field: 'ngayTao',
      minWidth: 150,
      valueFormatter: (p) => {
        const date = new Date(p.value);
        return isNaN(date.getTime()) ? '' : date.toLocaleDateString('vi-VN');
      },
    },
    {
      headerName: 'Người tạo',
      field: 'nguoiTao',
      minWidth: 150,
      valueFormatter: (p) => p.value ?? '',
    },
    {
      headerName: 'Thao tác',
      cellRenderer: (params: ICellRendererParams<DanhMucQuaTang>) => {
        const wrap = document.createElement('div');
        wrap.className = 'd-flex justify-content-center align-items-center gap-1 h-100';

        wrap.appendChild(this.createActionButton('fa-regular fa-pen-to-square', 'btn-warning', 'Sửa', () => this.onEdit(params.data!))
        );
        wrap.appendChild(this.createActionButton('fa-regular fa-trash-can', 'btn-danger', 'Xóa', () => this.onDelete(params.data!))
        );

        return wrap;
      },
      width: 120,
      pinned: 'right',
      resizable: false,
      flex: 1,
    },
  ];
  constructor(private toastrService: ToastrService, private giftService: GiftService) {}

  ngOnInit() {
    this.search$
      .pipe(debounceTime(600), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((kw) => {
        this.keyword = kw;
        this.pageIndex = 0; // đổi từ khóa thì về trang đầu
        this.loadGift();
      });
    this.loadGift();
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  loadGift() {
    this.loading = true;
    this.giftService.getDanhMucQuaTang(this.keyword, this.pageIndex + 1, this.pageSize).subscribe({
      next: (data) => {
        this.rowData = data.items;
        this.total = data.total;
        this.loading = false;
      },
      error: (err) => {
        this.toastrService.error('Lỗi khi tải dữ liệu quà tặng', 'Lỗi');
        this.loading = false;
      },
    });
  }
  onSearch(value: string) {
    this.search$.next(value.trim());
  }

  onPageChange(e: PageEvent) {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize; // đổi "Số dòng mỗi trang" thì MatPaginator tự giữ vị trí dòng đầu, không cần reset tay
    this.loadGift();
  }
  onEdit(row: DanhMucQuaTang) {
    /* mở modal sửa */
  }
  onDelete(row: DanhMucQuaTang) {
    /* xác nhận rồi gọi API xóa */
  }
}
