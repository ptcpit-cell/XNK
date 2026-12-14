import { Component, OnDestroy, OnInit } from '@angular/core';
import { StockBalanceService } from '../../services/stockbalance.service';
import { ToastrService } from 'ngx-toastr';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { TonKhoQuaTang } from '../../type';
import { ColDef, themeQuartz } from 'ag-grid-community';
import { PageEvent } from '@angular/material/paginator';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-stock-balance',
  standalone: false,
  templateUrl: './stock-balance.component.html',
  styleUrl: './stock-balance.component.css',
})
export class StockBalanceComponent implements OnInit, OnDestroy {
  public theme = themeQuartz;
  rowData: TonKhoQuaTang[] = [];
  total = 0;
  pageIndex = 0; // MatPaginator tính từ 0, API tính từ 1
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];
  keyword = '';
  loading = false;

  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();
  private createActionButton(icon: string, color: string, title: string, handler: () => void): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = title;
    btn.className = `btn btn-sm ${color}`;
    btn.innerHTML = `<i class="${icon}"></i>`; // chuỗi cố định do mình viết, an toàn
    btn.addEventListener('click', handler);
    return btn;
  }
  readonly currency = (p: { value: number | null }) => p.value == null ? 'Chưa đặt giá' : p.value.toLocaleString('vi-VN');

  columnDefs: ColDef<TonKhoQuaTang>[] = [
    {
      headerName: 'STT',
      valueGetter: (params) => {
        return params.node && params.node.rowIndex != null ? params.node.rowIndex + 1 : null;
      },
      width: 80,
      pinned: 'left',
    },
    { headerName: 'Mã quà', field: 'maQua', width: 150, pinned: 'left' },
    { headerName: 'Tên quà', field: 'tenQua', width: 220, pinned: 'left' },
    {
      headerName: 'Số lượng',
      field: 'soLuong',
      width: 120,
      cellClass: (p) => (p.value === 0 ? 'text-danger fw-bold' : ''),
    },
    {
      headerName: 'Màu',
      field: 'mau',
      width: 120,
      valueFormatter: (p) => p.value ?? '',
    },
    {
      headerName: 'Size',
      field: 'size',
      width: 100,
      valueFormatter: (p) => p.value ?? '',
    },
    {
      headerName: 'Logo',
      field: 'logo',
      width: 120,
      valueFormatter: (p) => p.value ?? '',
    },
    {
      headerName: 'Nhà cung cấp',
      field: 'tenNhaCungCap',
      valueFormatter: (p) => p.value ?? '',
      width: 200,
    },
    {
      headerName: 'Loại quà',
      field: 'loaiQua',
      valueFormatter: (p) => p.value ?? '',
      width: 200,
    },
    {
      headerName: 'Giá vốn',
      field: 'giaVonBanDau',
      valueFormatter: this.currency,
    },
    { headerName: 'Giá bán', field: 'giaBan', valueFormatter: this.currency },
    {
      headerName: 'Kho',
      field: 'tenKho',
      valueFormatter: (p) => p.value ?? '',
      width: 120,
    },
    {
      headerName: 'Ngày tạo',
      field: 'ngayTao',
      width: 150,
      valueFormatter: (p) => {
        const date = new Date(p.value);
        return isNaN(date.getTime()) ? '' : date.toLocaleDateString('vi-VN');
      },
    },
    {
      headerName: 'Thao tác',
      cellRenderer: (params: ICellRendererParams<TonKhoQuaTang>) => {
        const wrap = document.createElement('div');
        wrap.className ='d-flex justify-content-center align-items-center gap-1 h-100';
        wrap.appendChild(this.createActionButton('fa-regular fa-pen-to-square', 'btn-warning','Sửa', () => this.onEdit(params.data!))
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

  // Sort/filter của AG Grid chỉ tác động trang đang hiển thị nên tắt đi để không gây hiểu lầm
  defaultColDef: ColDef = {
    sortable: false,
    filter: false,
    resizable: true,
    lockPosition: true,
    lockPinned: true,
    cellStyle: { overflow: 'visible', 'text-align': 'center' },
    headerClass: ['uppercase'],
  };

  constructor(
    private stockBalanceService: StockBalanceService,
    private toastrService: ToastrService
  ) {}

  ngOnInit() {
    this.search$
      .pipe(debounceTime(600), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((kw) => {
        this.keyword = kw;
        this.pageIndex = 0; // đổi từ khóa thì về trang đầu
        this.loadStockBalance();
      });
    this.loadStockBalance();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(value: string) {
    this.search$.next(value.trim());
  }

  onPageChange(e: PageEvent) {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize; // đổi "Số dòng mỗi trang" thì MatPaginator tự giữ vị trí dòng đầu, không cần reset tay
    this.loadStockBalance();
  }

  loadStockBalance() {
    this.loading = true;
    this.stockBalanceService
      .getTonKhoQuaTang(this.keyword, this.pageIndex + 1, this.pageSize)
      .subscribe({
        next: ({ total, items }) => {
          this.loading = false;
          // Trang hiện tại không còn dữ liệu (vd. dữ liệu vừa giảm) thì lùi về trang đầu
          if (items.length === 0 && this.pageIndex > 0) {
            this.pageIndex = 0;
            this.loadStockBalance();
            return;
          }
          this.rowData = items;
          this.total = total;
        },
        error: () => {
          this.loading = false;
          this.toastrService.error('Không thể tải tồn kho quà tặng.');
        },
      });
  }
  onEdit(row: TonKhoQuaTang) {
    /* mở modal sửa */
  }
  onDelete(row: TonKhoQuaTang) {
    /* xác nhận rồi gọi API xóa */
  }
}
