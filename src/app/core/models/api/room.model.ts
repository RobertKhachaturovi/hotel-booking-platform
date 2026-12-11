import { BookedDate } from './booked-date.model';
import { RoomImage } from './image.model';

/** Room entity nested under Hotel (GetHotel). */
export interface Room {
  id: number;
  name: string | null;
  hotelId: number;
  roomTypeId: number;
  pricePerNight: number;
  available: boolean;
  maximumGuests: number;
  bookedDates: BookedDate[] | null;
  images: RoomImage[] | null;
}

/** RoomDto from Rooms endpoints. */
export interface RoomDto {
  id: number;
  name: string | null;
  hotelId: number;
  pricePerNight: number;
  available: boolean;
  maximumGuests: number;
  roomTypeId: number;
  bookedDates: BookedDate[] | null;
  images: RoomImage[] | null;
}

export interface RoomType {
  id: number;
  name: string | null;
}

export interface RoomFilter {
  roomTypeId?: number | null;
  priceFrom?: number | null;
  priceTo?: number | null;
  maximumGuests?: number | null;
  checkIn?: string | null;
  checkOut?: string | null;
}
