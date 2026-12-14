import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { GiftService } from '../../services/gift.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit{

  constructor(private commonService: CommonService, private giftService: GiftService, private toastr: ToastrService) {}

  ngOnInit(): void {}
}
