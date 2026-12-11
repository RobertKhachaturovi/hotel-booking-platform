export interface Booking {
  id?: number;
  roomID: number;
  checkInDate: string;
  checkOutDate: string;
  totalPrice?: number;
  isConfirmed?: boolean;
  customerName?: string | null;
  customerId?: string | null;
  customerPhone?: string | null;
}
