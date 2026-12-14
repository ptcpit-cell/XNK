import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { CommonService } from '../../services/common.service';
import { Warehouse } from '../../type';
import { PageEvent } from '@angular/material/paginator';
import { themeQuartz, ColDef, ICellRendererParams } from 'ag-grid-community';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-warehouse',
  standalone: false,
  templateUrl: './warehouse.component.html',
  styleUrl: './warehouse.component.css',
})
export class WarehouseComponent implements OnInit, OnDestroy {
  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();
  public theme = themeQuartz;
  private allWarehouses: Warehouse[] = [];
  rowData: Warehouse[] = [];
  listChiNhanh: any[] = [];
  total = 0;
  pageIndex = 0; // MatPaginator tính từ 0, API tính từ 1
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];
  keyword = '';
  showModal = false;
  editingId = 0; // 0 = đang thêm mới
  nameInput = '';
  codeInput = '';
  chiNhanhInput: number | null = null;
  saving = false;
  modalError = '';
  loading = false;
  canEditWarehouse = false;
  private createActionButton(
    icon: string,
    color: string,
    title: string,
    handler: () => void): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = title;
    btn.className = `btn btn-sm ${color}`;
    btn.innerHTML = `<i class="${icon}"></i>`;
    btn.addEventListener('click', handler);
    return btn;
  }
  defaultColDef: ColDef = {
    sortable: false,
    filter: false,
    resizable: false,
    flex: 1,
    minWidth: 120,
    cellStyle: { overflow: 'visible' },
    headerClass: ['uppercase', 'text-dark', 'bg-light', 'ag-center-header'],
  };
  columnDefs: ColDef<Warehouse>[] = [];
  private buildColumnDefs(): void {
    this.canEditWarehouse = this.authService.hasPermission('Sửa kho');

    const columns: ColDef<Warehouse>[] = [
      {
        headerName: 'STT',
        cellStyle: { justifyContent: 'center' },
        valueGetter: (params) => {
          return params.node && params.node.rowIndex != null ? params.node.rowIndex + 1 : null;
        },
        width: 80,
        minWidth: 80,
        flex: 0,
      },
      { headerName: 'Mã Kho', field: 'code' },
      {
        headerName: 'Tên Kho',
        field: 'name',
        flex: 2,
      },
      {
        headerName: 'Trạng thái',
        field: 'isActived',
        width: 170,
        cellStyle: { justifyContent: 'center' },
        cellRenderer: (params: ICellRendererParams<Warehouse>) => {
          const isActived = !!params.data?.isActived;
          const badge = document.createElement('button');
          badge.type = 'button';
          badge.className = isActived
            ? 'badge bg-success p-2'
            : 'badge bg-danger p-2';
          badge.style.cursor = 'pointer';
          badge.textContent = isActived ? 'Đang hoạt động' : 'Không hoạt động';
          badge.title = isActived ? 'Nhấn để đổi trạng thái thành Không hoạt động' : 'Nhấn để đổi trạng thái thành Đang hoạt động';
          badge.addEventListener('click', () => this.onChangeStatus(params.data!));
          return badge;
        },
      },
    ];

    if (this.canEditWarehouse) {
      columns.push({
        headerName: 'Thao tác',
        cellStyle: { justifyContent: 'center' },
        cellRenderer: (params: ICellRendererParams<Warehouse>) => {
          const wrap = document.createElement('div');
          wrap.className = 'd-flex justify-content-center align-items-center gap-1 h-100';
          wrap.appendChild(
            this.createActionButton('fa-regular fa-pen-to-square', 'btn-warning', 'Sửa kho',
              () => this.onEdit(params.data!)
            )
          );

          return wrap;
        },
        width: 150,
        resizable: false,
      });
    }

    this.columnDefs = columns;
  }
  constructor(
    private commonService: CommonService,
    private toastrService: ToastrService,
    private authService: AuthService) {}
  ngOnInit() {
    this.buildColumnDefs();
    this.search$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((value) => {
        this.keyword = value.trim();
        this.pageIndex = 0;
        this.applyGridData();
      });
    this.loadWarehouses();
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  private applyGridData(): void {
    const normalizedKeyword = this.keyword.toLowerCase();
    const filtered = this.allWarehouses.filter((item) => {
      if (!normalizedKeyword) {
        return true;
      }

      const code = (item.code ?? '').toLowerCase();
      const name = (item.name ?? '').toLowerCase();
      return code.includes(normalizedKeyword) || name.includes(normalizedKeyword);
    });

    this.total = filtered.length;
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    this.rowData = filtered.slice(start, end);
  }
  loadWarehouses() {
    this.loading = true;
    this.commonService.getWarehouse().subscribe({
      next: (res) => {
        const items = Array.isArray(res) ? res : res?.data ?? [];
        this.allWarehouses = items;
        this.applyGridData();
        this.loading = false;
      },
      error: () => {
        this.toastrService.error('Lỗi khi tải dữ liệu kho', 'Lỗi');
        this.loading = false;
      },
    });
  }
  onSearch(value: string) {
    this.search$.next(value);
  }

  onPageChange(e: PageEvent) {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.applyGridData();
  }
  onAdd(): void {
    this.commonService.getAllChiNhanh().subscribe({
      next: (res) => {
        this.listChiNhanh = res;
      },
      error: () => {
        this.toastrService.error('Lỗi khi tải danh sách chi nhánh', 'Lỗi');
      },
    });
    this.editingId = 0;
    this.nameInput = '';
    this.codeInput = '';
    this.chiNhanhInput = null;
    this.modalError = '';
    this.showModal = true;
  }

  onEdit(kho: Warehouse): void {
    this.commonService.getAllChiNhanh().subscribe({
      next: (res) => {
        this.listChiNhanh = res;
      },
      error: () => {
        this.toastrService.error('Lỗi khi tải danh sách chi nhánh', 'Lỗi');
      },
    });
    this.editingId = kho.id;
    this.nameInput = kho.name ?? '';
    this.codeInput = kho.code ?? '';
    this.chiNhanhInput = kho.chiNhanhId;
    this.modalError = '';
    this.showModal = true;
  }

  closeModal(): void {
    if (this.saving) return;
    this.showModal = false;
  }
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showModal) this.closeModal();
  }

  saveWarehouse(): void {
    if (this.saving) return;
    if (!this.nameInput.trim() || !this.codeInput.trim()) {
      this.modalError = 'Mã và tên kho không được để trống';
      return;
    }
    this.saving = true;
    const warehouse: Warehouse = {
      id: this.editingId,
      code: this.codeInput.trim(),
      name: this.nameInput.trim(),
      chiNhanhId: this.chiNhanhInput ?? this.authService.currentUserValue?.chiNhanhId,
      isActived: true,
    };
    const request$ = this.editingId ? this.commonService.updateWarehouse(warehouse) : this.commonService.createWarehouse(warehouse);
    request$.subscribe({
      next: () => {
        this.toastrService.success(`Đã ${this.editingId ? 'cập nhật' : 'thêm mới'} kho`, 'Thành công');
        this.saving = false;
        this.showModal = false;
        this.loadWarehouses();
      },
      error: () => {
        this.toastrService.error('Lỗi khi lưu kho', 'Lỗi');
        this.saving = false;
      },
    });
  }

  onChangeStatus(row: Warehouse) {
    const newStatus = !row.isActived;
    this.commonService.changeWarehouseStatus(row.id, newStatus).subscribe({
      next: () => {
        this.loadWarehouses();
      },
      error: () => {},
    });
  }
}
