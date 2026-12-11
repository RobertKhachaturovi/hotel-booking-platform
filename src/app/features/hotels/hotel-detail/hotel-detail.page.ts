import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, HostListener, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, Observable, of, Subject, switchMap, tap } from 'rxjs';
import { Booking } from '../../../core/models/api/booking.model';
import { Hotel } from '../../../core/models/api/hotel.model';
import { Room, RoomType } from '../../../core/models/api/room.model';
import { BookingApiService } from '../../../core/services/booking-api.service';
import { HotelApiService } from '../../../core/services/hotel-api.service';
import { RoomApiService } from '../../../core/services/room-api.service';
import { formatApiError } from '../../../core/utils/api-error';
import { createEmptyRoomFilter, HotelRoomFilterCriteria } from '../../../core/utils/room-filter.utils';
import { RequestStateComponent } from '../../../shared/components/request-state/request-state.component';
import { RoomFilterDrawerComponent } from '../../../shared/components/room-filter-drawer/room-filter-drawer.component';

@Component({
  selector: 'app-hotel-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    CurrencyPipe,
    RequestStateComponent,
    RoomFilterDrawerComponent,
  ],
  templateUrl: './hotel-detail.page.html',
  styleUrl: './hotel-detail.page.scss',
})
export class HotelDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly hotelApi = inject(HotelApiService);
  private readonly roomApi = inject(RoomApiService);
  private readonly bookingApi = inject(BookingApiService);
  private readonly destroyRef = inject(DestroyRef);

  private hotelId = 0;
  private readonly roomFilterApply$ = new Subject<void>();

  readonly hotel = signal<Hotel | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly displayedRooms = signal<Room[]>([]);
  readonly roomsLoading = signal(false);
  readonly roomsError = signal<string | null>(null);
  readonly roomTypes = signal<RoomType[]>([]);
  readonly filterOpen = signal(false);
  readonly filterCriteria = signal<HotelRoomFilterCriteria>(createEmptyRoomFilter());
  readonly filterCheckIn = signal<string | null>(null);
  readonly filterCheckOut = signal<string | null>(null);

  readonly selectedRoom = signal<Room | null>(null);
  readonly bookingLoading = signal(false);
  readonly bookingError = signal<string | null>(null);
  readonly bookingSuccess = signal(false);
  readonly bookingSuccessMessage = signal('Booking submitted.');

  checkIn = '';
  checkOut = '';
  customerName = '';
  customerPhone = '';

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => document.body.classList.remove('verdant-modal-open'));

    this.hotelId = Number(this.route.snapshot.paramMap.get('id'));
    if (!this.hotelId || Number.isNaN(this.hotelId)) {
      this.loading.set(false);
      this.error.set('Invalid hotel id.');
      return;
    }

    this.roomApi
      .getRoomTypes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (types) => this.roomTypes.set(types),
        error: () => this.roomTypes.set([]),
      });

    this.roomFilterApply$
      .pipe(
        tap(() => {
          this.roomsLoading.set(true);
          this.roomsError.set(null);
        }),
        switchMap(() => this.fetchDisplayedRooms()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (rooms) => {
          this.displayedRooms.set(rooms);
          this.roomsLoading.set(false);
        },
        error: (err) => {
          this.roomsError.set(formatApiError(err));
          this.roomsLoading.set(false);
        },
      });

    this.loadHotel();
  }

  loadHotel(): void {
    this.loading.set(true);
    this.error.set(null);
    this.hotelApi
      .getById(this.hotelId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (hotel) => {
          this.hotel.set(hotel);
          this.applyRoomFilters();
        },
        error: (err) => this.error.set(formatApiError(err)),
      });
  }

  activeFilterCount(): number {
    const c = this.filterCriteria();
    let n = 0;
    if (c.roomTypeId != null) n++;
    if (c.priceFrom != null) n++;
    if (c.priceTo != null) n++;
    if (c.minimumGuests != null) n++;
    if (this.filterCheckIn()) n++;
    if (this.filterCheckOut()) n++;
    return n;
  }

  openFilters(): void {
    this.filterOpen.set(true);
  }

  closeFilters(): void {
    this.filterOpen.set(false);
  }

  onFilterApply(event: {
    criteria: HotelRoomFilterCriteria;
    checkIn: string | null;
    checkOut: string | null;
  }): void {
    this.filterCriteria.set(event.criteria);
    this.filterCheckIn.set(event.checkIn);
    this.filterCheckOut.set(event.checkOut);
    this.applyRoomFilters();
    this.closeFilters();
  }

  onFilterReset(): void {
    this.filterCriteria.set(createEmptyRoomFilter());
    this.filterCheckIn.set(null);
    this.filterCheckOut.set(null);
    this.applyRoomFilters();
  }

  applyRoomFilters(): void {
    this.roomFilterApply$.next();
  }

  private fetchDisplayedRooms(): Observable<Room[]> {
    const hotel = this.hotel();
    if (!hotel?.rooms) {
      return of([]);
    }

    return this.roomApi.filterHotelRooms(
      hotel.id,
      hotel.rooms,
      this.filterCriteria(),
      this.filterCheckIn(),
      this.filterCheckOut(),
    );
  }

  roomImage(room: Room): string {
    return room.images?.[0]?.source ?? this.hotel()?.featuredImage ?? '';
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.selectedRoom()) {
      this.closeBooking();
    }
  }

  selectRoom(room: Room): void {
    this.selectedRoom.set(room);
    this.bookingSuccess.set(false);
    this.bookingError.set(null);
    if (!this.checkIn || !this.checkOut) {
      this.applyDefaultStayDates();
    }
    document.body.classList.add('verdant-modal-open');
  }

  closeBooking(): void {
    this.selectedRoom.set(null);
    this.bookingError.set(null);
    document.body.classList.remove('verdant-modal-open');
  }

  private applyDefaultStayDates(): void {
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + 1);
    checkIn.setHours(15, 0, 0, 0);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + 2);
    checkOut.setHours(11, 0, 0, 0);
    this.checkIn = this.toDatetimeLocalValue(checkIn);
    this.checkOut = this.toDatetimeLocalValue(checkOut);
  }

  private toDatetimeLocalValue(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  submitBooking(): void {
    const room = this.selectedRoom();
    if (!room) {
      return;
    }

    if (
      !this.checkIn ||
      !this.checkOut ||
      !this.customerName.trim() ||
      !this.customerPhone.trim()
    ) {
      this.bookingError.set('Fill in all fields before confirming.');
      return;
    }

    const checkInDate = new Date(this.checkIn);
    const checkOutDate = new Date(this.checkOut);
    if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
      this.bookingError.set('Invalid check-in or check-out date.');
      return;
    }
    if (checkOutDate <= checkInDate) {
      this.bookingError.set('Check-out must be after check-in.');
      return;
    }

    const payload: Booking = {
      roomID: room.id,
      checkInDate: checkInDate.toISOString(),
      checkOutDate: checkOutDate.toISOString(),
      customerName: this.customerName,
      customerPhone: this.customerPhone,
      customerId: 'web',
      isConfirmed: true,
    };

    this.bookingLoading.set(true);
    this.bookingError.set(null);

    this.bookingApi
      .create(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.bookingLoading.set(false)),
      )
      .subscribe({
        next: (message) => {
          this.bookingSuccess.set(true);
          this.bookingSuccessMessage.set(message?.trim() || 'Booking submitted.');
        },
        error: (err) => this.bookingError.set(formatApiError(err)),
      });
  }
}
