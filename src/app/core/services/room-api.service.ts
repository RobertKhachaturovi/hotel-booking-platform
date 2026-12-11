import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Room, RoomDto, RoomFilter, RoomType } from '../models/api/room.model';
import {
  applyHotelRoomFilters,
  HotelRoomFilterCriteria,
  intersectRoomsById,
} from '../utils/room-filter.utils';

/**
 * Room HTTP API.
 *
 * Avoid `GET /api/Rooms/GetAll` — it often exceeds gateway limits (504) on the live host.
 * Prefer hotel-scoped rooms from `HotelApiService.getById` (`GET /api/Hotels/GetHotel/{id}`).
 */
@Injectable({ providedIn: 'root' })
export class RoomApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/Rooms`;

  getById(id: number): Observable<RoomDto[]> {
    return this.http.get<RoomDto[]>(`${this.base}/GetRoom/${id}`);
  }

  getAvailable(from: string, to: string): Observable<RoomDto[]> {
    const params = new HttpParams().set('from', from).set('to', to);
    return this.http.get<RoomDto[]>(`${this.base}/GetAvailableRooms`, { params });
  }

  getRoomTypes(): Observable<RoomType[]> {
    return this.http.get<RoomType[]>(`${this.base}/GetRoomTypes`);
  }

  getFiltered(filter: RoomFilter): Observable<RoomDto[]> {
    return this.http.post<RoomDto[]>(`${this.base}/GetFiltered`, filter);
  }

  /**
   * Client-side criteria on hotel rooms; optional date range via `POST GetFiltered` (scoped to hotel).
   */
  filterHotelRooms(
    hotelId: number,
    hotelRooms: Room[],
    criteria: HotelRoomFilterCriteria,
    checkIn: string | null,
    checkOut: string | null,
  ): Observable<Room[]> {
    const base = applyHotelRoomFilters(hotelRooms, criteria);

    if (!checkIn || !checkOut) {
      return of(base);
    }

    const payload: RoomFilter = {
      roomTypeId: criteria.roomTypeId,
      priceFrom: criteria.priceFrom,
      priceTo: criteria.priceTo,
      maximumGuests: criteria.minimumGuests,
      checkIn,
      checkOut,
    };

    return this.getFiltered(payload).pipe(
      map((fromApi) => {
        const forHotel = fromApi.filter((room) => room.hotelId === hotelId);
        return intersectRoomsById(base, forHotel);
      }),
    );
  }
}
