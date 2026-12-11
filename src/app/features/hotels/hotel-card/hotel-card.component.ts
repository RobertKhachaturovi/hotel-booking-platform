import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HotelDto } from '../../../core/models/api/hotel.model';

@Component({
  selector: 'app-hotel-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './hotel-card.component.html',
  styleUrl: './hotel-card.component.scss',
})
export class HotelCardComponent {
  readonly hotel = input.required<HotelDto>();
}
