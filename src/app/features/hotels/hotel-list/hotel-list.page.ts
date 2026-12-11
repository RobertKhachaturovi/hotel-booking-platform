import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { HotelDto } from '../../../core/models/api/hotel.model';
import { HotelApiService } from '../../../core/services/hotel-api.service';
import { formatApiError } from '../../../core/utils/api-error';
import { RequestStateComponent } from '../../../shared/components/request-state/request-state.component';
import { HotelCardComponent } from '../hotel-card/hotel-card.component';

@Component({
  selector: 'app-hotel-list-page',
  standalone: true,
  imports: [RouterLink, HotelCardComponent, RequestStateComponent],
  templateUrl: './hotel-list.page.html',
  styleUrl: './hotel-list.page.scss',
})
export class HotelListPage implements OnInit {
  private readonly hotelApi = inject(HotelApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly hotels = signal<HotelDto[]>([]);
  readonly cities = signal<string[]>([]);
  readonly selectedCity = signal('');
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const city = this.route.snapshot.queryParamMap.get('city') ?? '';
    this.selectedCity.set(city);

    this.hotelApi
      .getCities()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (c) => this.cities.set(c),
        error: () => this.cities.set([]),
      });

    this.loadHotels(city);
  }

  onCityChange(event: Event): void {
    const city = (event.target as HTMLSelectElement).value;
    this.selectedCity.set(city);
    this.loadHotels(city);
  }

  reloadHotels(): void {
    this.loadHotels(this.selectedCity());
  }

  private loadHotels(city: string): void {
    this.loading.set(true);
    this.error.set(null);

    const request$ = city ? this.hotelApi.getByCity(city) : this.hotelApi.getAll();

    request$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (hotels) => this.hotels.set(hotels),
        error: (err) => this.error.set(formatApiError(err)),
      });
  }
}
