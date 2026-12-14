import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { GiftService } from '../../services/gift.service';

import { GiftTypeComponent } from './gift-type.component';

describe('GiftTypeComponent', () => {
  let component: GiftTypeComponent;
  let fixture: ComponentFixture<GiftTypeComponent>;
  let giftService: jasmine.SpyObj<GiftService>;
  let toastrService: jasmine.SpyObj<ToastrService>;

  beforeEach(async () => {
    giftService = jasmine.createSpyObj('GiftService', ['getGiftTypes', 'createGiftType', 'updateGiftType', 'deleteGiftType']);
    giftService.getGiftTypes.and.returnValue(of([]));
    giftService.updateGiftType.and.returnValue(of({}));
    toastrService = jasmine.createSpyObj('ToastrService', ['error', 'success', 'warning']);

    await TestBed.configureTestingModule({
      declarations: [GiftTypeComponent],
      providers: [
        { provide: GiftService, useValue: giftService },
        { provide: ToastrService, useValue: toastrService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GiftTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render status text as "Đang hoạt động" and keep toggle behavior', () => {
    const renderResult = (component as any).renderStatus({
      data: { id: 1, name: 'Test', isActived: true },
    });

    expect(renderResult.textContent).toContain('Đang hoạt động');
    const button = renderResult.querySelector('button') as HTMLButtonElement;
    button.click();

    expect(giftService.updateGiftType).toHaveBeenCalledWith({
      id: 1,
      name: 'Test',
      isActived: false,
    });
  });
});
