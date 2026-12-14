import { Component } from '@angular/core';
import { Router } from '@angular/router';

type PhieuTab = 'xuat' | 'nhap';
@Component({
  selector: 'app-ticket-inout',
  standalone: false,
  templateUrl: './ticket-inout.component.html',
  styleUrl: './ticket-inout.component.css',
})
export class TicketInoutComponent {
  activeTab: PhieuTab = 'xuat';

  constructor(private router: Router) {}

  printTicket(event?: Event): void {
    // chuyển hướng sang component PrintTicketComponent để in phiếu
    if (event) {
      event.preventDefault();
    }
    this.router.navigate(['/print-ticket']);
  }
}
