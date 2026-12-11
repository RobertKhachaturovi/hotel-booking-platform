import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { Booking } from '../../core/models/api/booking.model';
import { BookingApiService } from '../../core/services/booking-api.service';
import { formatApiError } from '../../core/utils/api-error';
import { RequestStateComponent } from '../../shared/components/request-state/request-state.component';

@Component({
  selector: 'app-booking-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RequestStateComponent],
  templateUrl: './booking.page.html',
  styleUrl: './booking.page.scss',
})
export class BookingPage implements OnInit {
  private readonly bookingApi = inject(BookingApiService);
  private readonly destroyRef = inject(DestroyRef);

  readonly bookings = signal<Booking[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);
  readonly actionError = signal<string | null>(null);

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.error.set(null);
    this.bookingApi
      .getAll()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (bookings) => this.bookings.set(bookings),
        error: (err) => this.error.set(formatApiError(err)),
      });
  }

  cancel(booking: Booking): void {
    if (booking.id == null) {
      return;
    }
    this.actionError.set(null);
    this.deletingId.set(booking.id);
    this.bookingApi
      .delete(booking.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.deletingId.set(null)),
      )
      .subscribe({
        next: () => {
          this.bookings.update((list) => list.filter((b) => b.id !== booking.id));
        },
        error: (err) => this.actionError.set(formatApiError(err)),
      });
  }
}
