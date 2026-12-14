import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from '../../services/common.service';
import { AuthService } from '../../auth/auth.service';
import { SupplierComponent } from './supplier.component';

describe('SupplierComponent', () => {
  let component: SupplierComponent;
  let fixture: ComponentFixture<SupplierComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplierComponent],
      providers: [
        {
          provide: CommonService,
          useValue: {
            getAllSupplier: () => of({ data: [
              { id: '1', code: 'NCC-01', name: 'Công ty A', address: 'HCM', phone: '0900', isActived: true, isDeleted: false },
              { id: '2', code: 'NCC-02', name: 'Công ty B', address: 'HN', phone: '0901', isActived: true, isDeleted: false },
            ], total: 2 }),
            createSupplier: () => of({}),
            updateSupplier: () => of({}),
            deleteSupplier: () => of({}),
          },
        },
        {
          provide: ToastrService,
          useValue: { success: jasmine.createSpy(), error: jasmine.createSpy(), warning: jasmine.createSpy() },
        },
        {
          provide: AuthService,
          useValue: {
            hasPermission: (permissionName: string) => permissionName === 'Sửa nhà cung cấp' || permissionName === 'Xoá nhà cung cấp',
            currentUserValue: { chiNhanhId: 1 },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplierComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter rows by code or name only', () => {
    (component as any).allSuppliers = [
      { id: '1', code: 'NCC-01', name: 'Công ty A', address: 'HCM', phone: '0900', isActived: true, isDeleted: false },
      { id: '2', code: 'NCC-02', name: 'Công ty B', address: 'HN', phone: '0901', isActived: true, isDeleted: false },
    ];
    component.keyword = 'công ty b';
    (component as any).applyGridData();

    expect(component.rowData.length).toBe(1);
    expect(component.rowData[0].code).toBe('NCC-02');
  });

  it('should not render action column when no edit/delete permission', () => {
    component.canEditSupplier = false;
    component.canDeleteSupplier = false;
    (component as any).buildColumnDefs();

    expect(component.columnDefs.some((col) => (col as any).headerName === 'Thao tác')).toBeFalse();
  });
});
