import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ColDef, GridApi, GridReadyEvent, ICellRendererParams, themeQuartz } from 'ag-grid-community';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';import { PageEvent } from '@angular/material/paginator';
import { GiftService } from '../../services/gift.service';

@Component({
  selector: 'app-gift-type',
  standalone: false,
  templateUrl: './gift-type.component.html',
  styleUrl: './gift-type.component.css',
})
export class GiftTypeComponent implements OnInit, OnDestroy{
  theme = themeQuartz;

  allRows: any[] = [];   // toàn bộ loại quà từ API
  rowData: any[] = [];   // chỉ các dòng của trang hiện tại
  total = 0;             // tổng số dòng sau khi lọc
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];
  keyword = '';
  loading = false;

  // ===== Thêm mới (nhập ngay cạnh nút) =====
  @ViewChild('newInput') newInput?: ElementRef<HTMLInputElement>;
  adding = false;
  newName = '';
  savingNew = false;

  // ===== Sửa tại chỗ (ô Tên thành input) =====
  editingId: number | null = null;
  editName = '';
  savingEdit = false;

  private gridApi?: GridApi;

  defaultColDef: ColDef = {
    sortable: false,
    filter: false,
    resizable: false,
    flex: 1,
    minWidth: 120,
    cellStyle: { overflow: 'visible', textAlign: 'center' },
    headerClass: ['uppercase', 'text-dark', 'bg-light', 'ag-center-header'],
  };

  columnDefs: ColDef[] = [
    {
      headerName: 'STT',
      // STT nối tiếp qua các trang vì rowData chỉ chứa dòng của trang hiện tại
      valueGetter: (p) => this.pageIndex * this.pageSize + (p.node?.rowIndex ?? 0) + 1,
      width: 80,
      minWidth: 80,
      flex: 0,
    },
    {
      headerName: 'Tên loại quà',
      field: 'name',
      flex: 3,
      cellRenderer: (p: ICellRendererParams) => this.renderName(p),
    },
    {
      headerName: 'Trạng thái',
      field: 'isActived',
      cellRenderer: (p: ICellRendererParams) => this.renderStatus(p),
    },
    {
      headerName: 'Thao tác',
      cellRenderer: (p: ICellRendererParams) => this.renderActions(p),
    },
  ];

  constructor(private giftService: GiftService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.loadGiftTypes();
  }
  ngOnDestroy(): void {}
  onGridReady(e: GridReadyEvent): void {
    this.gridApi = e.api;
  }

  // ===== Tải, tìm kiếm, phân trang (đều ở phía client) =====
  loadGiftTypes(): void {
    this.loading = true;
    this.giftService.getGiftTypes().subscribe({
      next: (res) => {
        this.loading = false;
        this.allRows = Array.isArray(res) ? res : res?.items ?? [];
        this.editingId = null;
        this.applyView();
      },
      error: () => {
        this.loading = false;
        this.toastr.error('Không thể tải danh sách loại quà.');
      },
    });
  }

  private norm(s: string | null | undefined): string {
    // Bỏ dấu để gõ "dù" hay "du" đều tìm ra
    return (s ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  private applyView(): void {
    const kw = this.norm(this.keyword);
    const filtered = kw ? this.allRows.filter((r) => this.norm(r.name).includes(kw)) : this.allRows;
    this.total = filtered.length;

    // Trang hiện tại không còn dữ liệu (vừa xóa dòng cuối của trang) thì lùi về trang cuối có dữ liệu
    const lastPage = Math.max(0, Math.ceil(this.total / this.pageSize) - 1);
    if (this.pageIndex > lastPage) this.pageIndex = lastPage;

    const start = this.pageIndex * this.pageSize;
    this.rowData = filtered.slice(start, start + this.pageSize);
  }

  onSearch(value: string): void {
    this.keyword = value.trim();
    this.pageIndex = 0;
    this.editingId = null;
    this.applyView();
  }

  onPageChange(e: PageEvent): void {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.editingId = null;
    this.applyView();
  }

  // ===== Thêm mới =====
  startAdd(): void {
    this.adding = true;
    this.newName = '';
    setTimeout(() => this.newInput?.nativeElement.focus());
  }

  cancelAdd(): void {
    this.adding = false;
    this.newName = '';
  }

  saveNew(): void {
    const name = this.newName.trim();
    if (!name || this.savingNew) return;

    this.savingNew = true;
    this.giftService.createGiftType({ name, isActived: true }).subscribe({
      next: () => {
        this.savingNew = false;
        this.cancelAdd();
        this.pageIndex = 0; // loại mới nằm đầu danh sách
        this.toastr.success('Đã thêm loại quà.');
        this.loadGiftTypes();
      },
      error: (err) => {
        this.savingNew = false; // giữ nguyên ô nhập để user sửa lại (vd. trùng tên)
        this.toastr.error(err.error?.message ?? 'Không thể thêm loại quà.');
      },
    });
  }

  // ===== Sửa tại chỗ =====
  startEdit(row: any): void {
    this.editingId = row.id;
    this.editName = row.name;
    this.redraw();
  }

  cancelEdit(): void {
    this.editingId = null;
    this.redraw();
  }

  saveEdit(): void {
    if (this.editingId === null || this.savingEdit) return;

    const name = this.editName.trim();
    if (!name) {
      this.toastr.warning('Tên loại quà không được để trống.');
      return;
    }
    const row = this.allRows.find((r) => r.id === this.editingId);
    if (!row) return;
    if (name === row.name) {
      this.cancelEdit(); // không đổi gì thì khỏi gọi API
      return;
    }

    this.savingEdit = true;
    this.giftService.updateGiftType({ id: row.id, name, isActived: row.isActived }).subscribe({
      next: () => {
        this.savingEdit = false;
        row.name = name; // row cũng là đối tượng đang nằm trong rowData
        this.editingId = null;
        this.toastr.success('Đã cập nhật loại quà.');
        this.redraw();
      },
      error: (err) => {
        this.savingEdit = false; // vẫn ở chế độ sửa để user chỉnh lại
        this.toastr.error(err.error?.message ?? 'Không thể cập nhật loại quà.');
      },
    });
  }

  // ===== Đổi trạng thái: cùng API sửa, giữ nguyên name, đảo isActived =====
  toggleStatus(row: any): void {
    const isActived = !row.isActived;
    this.giftService.updateGiftType({ id: row.id, name: row.name, isActived }).subscribe({
      next: () => {
        row.isActived = isActived;
        this.redraw();
      },
      error: (err) => this.toastr.error(err.error?.message ?? 'Không thể đổi trạng thái.'),
    });
  }

  // ===== Xóa =====
  onDelete(row: any): void {
    if (!confirm(`Xóa loại quà "${row.name}"?`)) return;
    this.giftService.deleteGiftType(row.id).subscribe({
      next: () => {
        this.toastr.success('Đã xóa loại quà.');
        this.loadGiftTypes();
      },
      error: (err) => this.toastr.error(err.error?.message ?? 'Không thể xóa loại quà.'),
    });
  }

  // ===== Vẽ ô trong lưới =====
  private redraw(): void {
    this.gridApi?.redrawRows();
  }

  private renderName(p: ICellRendererParams): HTMLElement {
    if (p.data.id !== this.editingId) {
      const span = document.createElement('span');
      span.textContent = p.data.name ?? ''; // textContent: tên do user nhập nên không dùng innerHTML
      return span;
    }

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'form-control form-control-sm';
    input.maxLength = 100; // chỉnh theo độ dài NVARCHAR(n) của cột Name
    input.value = this.editName;
    input.addEventListener('input', () => (this.editName = input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.saveEdit();
      else if (e.key === 'Escape') this.cancelEdit();
    });
    setTimeout(() => {
      input.focus();
      input.select();
    });
    return input;
  }

  private renderStatus(p: ICellRendererParams): HTMLElement {
    const row = p.data;
    const statusText = row.isActived ? 'Đang hoạt động' : 'Không hoạt động';

    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = row.isActived
      ? 'badge bg-success p-2'
      : 'badge bg-danger p-2';
    badge.style.cursor = 'pointer';
    badge.textContent = statusText;
    badge.disabled = row.id === this.editingId; // đang sửa tên thì chưa cho đổi trạng thái
    badge.addEventListener('click', () => this.toggleStatus(row));

    return badge;
  }

  private renderActions(p: ICellRendererParams): HTMLElement {
    const row = p.data;
    const wrap = this.createWrap('gap-1');

    if (row.id === this.editingId) {
      wrap.append(
        this.createActionButton('fa-solid fa-floppy-disk', 'btn-success', 'Lưu', () => this.saveEdit()),
        this.createActionButton('fa-solid fa-xmark', 'btn-danger', 'Hủy', () => this.cancelEdit())
      );
    } else {
      wrap.append(
        this.createActionButton('fa-regular fa-pen-to-square', 'btn-warning', 'Sửa', () => this.startEdit(row)),
        this.createActionButton('fa-regular fa-trash-can', 'btn-danger', 'Xóa', () => this.onDelete(row))
      );
    }
    return wrap;
  }

  private createWrap(gap: string): HTMLDivElement {
    const wrap = document.createElement('div');
    wrap.className = `d-flex justify-content-center align-items-center ${gap} h-100`;
    return wrap;
  }

  private createActionButton(icon: string, color: string, title: string, handler: () => void): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = title;
    btn.className = `btn btn-sm ${color}`;
    btn.innerHTML = `<i class="${icon}"></i>`; // chuỗi cố định do mình viết
    btn.addEventListener('click', handler);
    return btn;
  }
}
