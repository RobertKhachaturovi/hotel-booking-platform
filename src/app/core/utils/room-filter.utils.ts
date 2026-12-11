import { Room, RoomDto } from '../models/api/room.model';

export interface HotelRoomFilterCriteria {
  roomTypeId: number | null;
  priceFrom: number | null;
  priceTo: number | null;
  minimumGuests: number | null;
}

export function createEmptyRoomFilter(): HotelRoomFilterCriteria {
  return {
    roomTypeId: null,
    priceFrom: null,
    priceTo: null,
    minimumGuests: null,
  };
}

export function applyHotelRoomFilters(rooms: Room[], criteria: HotelRoomFilterCriteria): Room[] {
  return rooms.filter((room) => {
    if (criteria.roomTypeId != null && room.roomTypeId !== criteria.roomTypeId) {
      return false;
    }
    if (criteria.priceFrom != null && room.pricePerNight < criteria.priceFrom) {
      return false;
    }
    if (criteria.priceTo != null && room.pricePerNight > criteria.priceTo) {
      return false;
    }
    if (criteria.minimumGuests != null && room.maximumGuests < criteria.minimumGuests) {
      return false;
    }
    return true;
  });
}

export function intersectRoomsById(rooms: Room[], allowed: RoomDto[]): Room[] {
  const ids = new Set(allowed.map((r) => r.id));
  return rooms.filter((r) => ids.has(r.id));
}
