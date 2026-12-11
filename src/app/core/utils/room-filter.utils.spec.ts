import { describe, expect, it } from 'vitest';
import { Room, RoomDto } from '../models/api/room.model';
import {
  applyHotelRoomFilters,
  createEmptyRoomFilter,
  intersectRoomsById,
} from './room-filter.utils';

function room(partial: Partial<Room> & Pick<Room, 'id'>): Room {
  return {
    id: partial.id,
    name: partial.name ?? 'Suite',
    hotelId: partial.hotelId ?? 1,
    roomTypeId: partial.roomTypeId ?? 1,
    pricePerNight: partial.pricePerNight ?? 100,
    available: partial.available ?? true,
    maximumGuests: partial.maximumGuests ?? 2,
    bookedDates: partial.bookedDates ?? null,
    images: partial.images ?? null,
  };
}

describe('room-filter.utils', () => {
  it('createEmptyRoomFilter returns null criteria', () => {
    expect(createEmptyRoomFilter()).toEqual({
      roomTypeId: null,
      priceFrom: null,
      priceTo: null,
      minimumGuests: null,
    });
  });

  it('applyHotelRoomFilters filters by type, price, and guests', () => {
    const rooms = [
      room({ id: 1, roomTypeId: 1, pricePerNight: 80, maximumGuests: 2 }),
      room({ id: 2, roomTypeId: 2, pricePerNight: 150, maximumGuests: 4 }),
      room({ id: 3, roomTypeId: 1, pricePerNight: 200, maximumGuests: 2 }),
    ];

    const filtered = applyHotelRoomFilters(rooms, {
      roomTypeId: 1,
      priceFrom: 100,
      priceTo: 250,
      minimumGuests: 2,
    });

    expect(filtered.map((r) => r.id)).toEqual([3]);
  });

  it('intersectRoomsById keeps only rooms present in allowed DTO list', () => {
    const rooms = [room({ id: 1 }), room({ id: 2 }), room({ id: 3 })];
    const allowed: RoomDto[] = [
      {
        id: 2,
        name: 'B',
        hotelId: 1,
        roomTypeId: 1,
        pricePerNight: 1,
        available: true,
        maximumGuests: 2,
        bookedDates: null,
        images: null,
      },
    ];
    expect(intersectRoomsById(rooms, allowed).map((r) => r.id)).toEqual([2]);
  });
});
