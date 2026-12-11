import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Booking } from '../models/api/booking.model';

/** Step Projects Booking POST/DELETE return plain text, not JSON. */
@Injectable({ providedIn: 'root' })
export class BookingApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/Booking`;

  getAll(): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.base);
  }

  create(booking: Booking): Observable<string> {
    return this.http.post(this.base, booking, { responseType: 'text' });
  }

  delete(bookingId: number): Observable<string> {
    return this.http.delete(`${this.base}/${bookingId}`, { responseType: 'text' });
  }
}
