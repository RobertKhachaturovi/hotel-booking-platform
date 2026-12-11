import { Room } from './room.model';

export interface HotelDto {
  id: number;
  name: string | null;
  address: string | null;
  city: string | null;
  featuredImage: string | null;
  rooms: Room[];
}

export interface Hotel extends HotelDto {}
