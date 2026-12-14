import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from '../../services/common.service';
import { AuthService } from '../../auth/auth.service';

import { WarehouseComponent } from './warehouse.component';

describe('WarehouseComponent', () => {
  let component: WarehouseComponent;
  let fixture: ComponentFixture<WarehouseComponent>;
  let commonService: jasmine.SpyObj<CommonService>;
  let toastrService: jasmine.SpyObj<ToastrService>;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    commonService = jasmine.createSpyObj('CommonService', ['getWarehouse', 'getAllChiNhanh', 'changeWarehouseStatus']);
    commonService.getWarehouse.and.returnValue(of([]));
    commonService.changeWarehouseStatus.and.returnValue(of({}));

    toastrService = jasmine.createSpyObj('ToastrService', ['error', 'success']);
    authService = jasmine.createSpyObj('AuthService', ['hasPermission']);
    authService.hasPermission.and.returnValue(true);
    authService.currentUserValue = { chiNhanhId: 1 } as any;

    await TestBed.configureTestingModule({
      declarations: [WarehouseComponent],
      providers: [
        { provide: CommonService, useValue: commonService },
        { provide: ToastrService, useValue: toastrService },
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WarehouseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render inactive status as text and still toggle on click', () => {
    const column = component.columnDefs.find((col) => col.headerName === 'Trạng thái');
    const renderResult = (column as any).cellRenderer({
      data: { id: 12, name: 'Kho A', code: 'K1', isActived: false },
    });

    expect(renderResult.textContent).toContain('Không hoạt động');
    const button = renderResult.querySelector('button') as HTMLButtonElement;
    button.click();

    expect(commonService.changeWarehouseStatus).toHaveBeenCalledWith(12, true);
  });
});
