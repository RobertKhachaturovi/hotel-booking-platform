import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../environments/environment';
import { Room } from '../models/api/room.model';
import { RoomApiService } from './room-api.service';

const base = `${environment.apiBaseUrl}/api/Rooms`;

function hotelRoom(id: number, hotelId = 1): Room {
  return {
    id,
    name: `Room ${id}`,
    hotelId,
    roomTypeId: 1,
    pricePerNight: 100,
    available: true,
    maximumGuests: 2,
    bookedDates: null,
    images: null,
  };
}

describe('RoomApiService', () => {
  let service: RoomApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), RoomApiService],
    });
    service = TestBed.inject(RoomApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('loads room types from GetRoomTypes', async () => {
    const typesPromise = firstValueFrom(service.getRoomTypes());
    const req = http.expectOne(`${base}/GetRoomTypes`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, name: 'Suite' }]);
    const types = await typesPromise;
    expect(types).toHaveLength(1);
  });

  it('filterHotelRooms applies client criteria without HTTP when dates are absent', async () => {
    const rooms = [
      hotelRoom(1),
      { ...hotelRoom(2), pricePerNight: 50, roomTypeId: 2 },
    ];
    const result = await firstValueFrom(
      service.filterHotelRooms(1, rooms, { roomTypeId: 1, priceFrom: 80, priceTo: null, minimumGuests: null }, null, null),
    );
    expect(result.map((r) => r.id)).toEqual([1]);
    http.expectNone(`${base}/GetFiltered`);
  });

  it('filterHotelRooms posts GetFiltered and scopes results to the hotel', async () => {
    const rooms = [hotelRoom(1), hotelRoom(2)];
    const resultPromise = firstValueFrom(
      service.filterHotelRooms(
        1,
        rooms,
        createEmptyCriteria(),
        '2026-05-01T00:00:00.000Z',
        '2026-05-03T00:00:00.000Z',
      ),
    );
    const req = http.expectOne(`${base}/GetFiltered`);
    expect(req.request.method).toBe('POST');
    req.flush([
      { ...hotelRoom(1), hotelId: 1 },
      { ...hotelRoom(99), hotelId: 2 },
      { ...hotelRoom(2), hotelId: 1 },
    ]);
    const result = await resultPromise;
    expect(result.map((r) => r.id)).toEqual([1, 2]);
  });
});

function createEmptyCriteria() {
  return { roomTypeId: null, priceFrom: null, priceTo: null, minimumGuests: null };
}
