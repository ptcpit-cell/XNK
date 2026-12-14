import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { CommonService } from '../../services/common.service';
import { Supplier } from '../../type';
import { PageEvent } from '@angular/material/paginator';
import { themeQuartz, ColDef, ICellRendererParams } from 'ag-grid-community';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-supplier',
  standalone: false,
  templateUrl: './supplier.component.html',
  styleUrl: './supplier.component.css',
})
export class SupplierComponent implements OnInit, OnDestroy {
  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();
  public theme = themeQuartz;
  private allSuppliers: Supplier[] = [];
  rowData: Supplier[] = [];
  total = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];
  keyword = '';
  showModal = false;
  editingId = 0;
  nameInput = '';
  codeInput = '';
  addressInput = '';
  phoneInput = '';
  saving = false;
  modalError = '';
  loading = false;
  canAddSupplier = false;
  canEditSupplier = false;
  canDeleteSupplier = false;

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
  columnDefs: ColDef<Supplier>[] = [];

  private buildColumnDefs(): void {
    this.canEditSupplier = this.authService.hasPermission('Sửa nhà cung cấp');
    this.canDeleteSupplier = this.authService.hasPermission('Xoá nhà cung cấp');
    const columns: ColDef<Supplier>[] = [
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
      { headerName: 'Mã NCC', field: 'code' },
      {
        headerName: 'Tên NCC',
        field: 'name',
        flex: 2,
      },
      {
        headerName: 'Địa chỉ',
        field: 'address',
        valueFormatter: (p) => p.value ?? '',
      },
      {
        headerName: 'Số điện thoại',
        field: 'phone',
        valueFormatter: (p) => p.value ?? '',
        width: 150,
      },
    ];

    if (this.canEditSupplier || this.canDeleteSupplier) {
      columns.push({
        headerName: 'Thao tác',
        cellStyle: { justifyContent: 'center' },
        cellRenderer: (params: ICellRendererParams<Supplier>) => {
          const wrap = document.createElement('div');
          wrap.className = 'd-flex justify-content-center align-items-center gap-1 h-100';

          if (this.canEditSupplier) {
            wrap.appendChild(
              this.createActionButton('fa-regular fa-pen-to-square', 'btn-warning', 'Sửa nhà cung cấp',
                () => this.onEdit(params.data!)
              )
            );
          }

          if (this.canDeleteSupplier) {
            wrap.appendChild(
              this.createActionButton('fa-regular fa-trash-can', 'btn-danger', 'Xoá nhà cung cấp',
                () => this.onDelete(params.data!)
              )
            );
          }

          return wrap;
        },
        width: this.canEditSupplier && this.canDeleteSupplier ? 140 : 90,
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
      .pipe(debounceTime(600), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((value) => {
        this.keyword = value.trim();
        this.pageIndex = 0;
        this.applyGridData();
      });
    this.loadSuppliers();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private applyGridData(): void {
    const normalizedKeyword = this.keyword.toLowerCase();
    const filtered = this.allSuppliers.filter((item) => {
      if (!normalizedKeyword) return true;

      const code = (item.code ?? '').toLowerCase();
      const name = (item.name ?? '').toLowerCase();
      return (
        code.includes(normalizedKeyword) || name.includes(normalizedKeyword)
      );
    });

    this.total = filtered.length;
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    this.rowData = filtered.slice(start, end);
  }

  loadSuppliers() {
    this.loading = true;
    this.commonService.getAllSupplier().subscribe({
      next: (res) => {
        const items = Array.isArray(res) ? res : res?.data ?? [];
        this.allSuppliers = items;
        this.applyGridData();
        this.loading = false;
      },
      error: () => {
        this.toastrService.error('Lỗi khi tải dữ liệu', 'Lỗi');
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
    this.editingId = 0;
    this.nameInput = '';
    this.codeInput = '';
    this.addressInput = '';
    this.phoneInput = '';
    this.modalError = '';
    this.showModal = true;
  }

  onEdit(row: Supplier): void {

    this.editingId = row.id;
    this.nameInput = row.name ?? '';
    this.codeInput = row.code ?? '';
    this.addressInput = row.address ?? '';
    this.phoneInput = row.phone ?? '';
    this.modalError = '';
    this.showModal = true;
  }

  closeModal(): void {
    if (this.saving) return;
    this.showModal = false;
    this.modalError = '';
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showModal) this.closeModal();
  }

  saveSupplier(): void {
    if (this.saving) return;
    if (!this.nameInput.trim() || !this.codeInput.trim()) {
      this.modalError = 'Mã và tên nhà cung cấp không được để trống';
      return;
    }

    this.saving = true;
    const supplier: Supplier = {
      id: this.editingId ?? 0,
      code: this.codeInput.trim() ?? null,
      name: this.nameInput.trim() ?? null,
      address: this.addressInput.trim() ?? null,
      phone: this.phoneInput.trim() ?? null,
      isActived: true,
      isDeleted: false,
    };

    const request$ = this.editingId ? this.commonService.updateSupplier(supplier) : this.commonService.createSupplier(supplier);

    request$.subscribe({
      next: () => {
        this.toastrService.success( `Đã ${this.editingId ? 'cập nhật' : 'thêm mới'} nhà cung cấp`, 'Thành công');
        this.saving = false;
        this.showModal = false;
        this.loadSuppliers();
      },
      error: () => {
        this.toastrService.error('Lỗi khi lưu nhà cung cấp', 'Lỗi');
        this.saving = false;
      },
    });
  }

  onDelete(row: Supplier) {
    if (!confirm(`Bạn có chắc muốn xoá nhà cung cấp "${row.name}"?`)) {
      return;
    }
    this.commonService.deleteSupplier(row.id).subscribe({
      next: () => {
        this.toastrService.success('Xóa nhà cung cấp thành công', 'Thông báo');
        this.loadSuppliers();
      },
      error: () => {
        this.toastrService.error('Lỗi khi xóa nhà cung cấp', 'Lỗi');
      },
    });
  }
}
