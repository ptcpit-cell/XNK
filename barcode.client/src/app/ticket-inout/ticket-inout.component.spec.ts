import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketInoutComponent } from './ticket-inout.component';

describe('TicketInoutComponent', () => {
  let component: TicketInoutComponent;
  let fixture: ComponentFixture<TicketInoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TicketInoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TicketInoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
