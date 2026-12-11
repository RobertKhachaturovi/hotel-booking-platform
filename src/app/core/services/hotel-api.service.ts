import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Hotel, HotelDto } from '../models/api/hotel.model';

@Injectable({ providedIn: 'root' })
export class HotelApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/Hotels`;

  getAll(): Observable<HotelDto[]> {
    return this.http.get<HotelDto[]>(`${this.base}/GetAll`);
  }

  getByCity(city?: string): Observable<HotelDto[]> {
    let params = new HttpParams();
    if (city) {
      params = params.set('city', city);
    }
    return this.http.get<HotelDto[]>(`${this.base}/GetHotels`, { params });
  }

  /** Live API returns string city names (Swagger lists HotelDto[]). */
  getCities(): Observable<string[]> {
    return this.http.get<string[]>(`${this.base}/GetCities`);
  }

  getById(id: number): Observable<Hotel> {
    return this.http.get<Hotel>(`${this.base}/GetHotel/${id}`);
  }
}
