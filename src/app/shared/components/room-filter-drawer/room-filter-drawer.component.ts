import { Component, effect, HostListener, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoomType } from '../../../core/models/api/room.model';
import {
  createEmptyRoomFilter,
  HotelRoomFilterCriteria,
} from '../../../core/utils/room-filter.utils';

@Component({
  selector: 'app-room-filter-drawer',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './room-filter-drawer.component.html',
  styleUrl: './room-filter-drawer.component.scss',
})
export class RoomFilterDrawerComponent {
  readonly open = input(false);
  readonly roomTypes = input<RoomType[]>([]);
  readonly criteria = input<HotelRoomFilterCriteria>(createEmptyRoomFilter());
  readonly checkIn = input<string | null>(null);
  readonly checkOut = input<string | null>(null);

  readonly close = output<void>();
  readonly apply = output<{
    criteria: HotelRoomFilterCriteria;
    checkIn: string | null;
    checkOut: string | null;
  }>();
  readonly reset = output<void>();

  draft: HotelRoomFilterCriteria = createEmptyRoomFilter();
  checkInLocal = '';
  checkOutLocal = '';

  constructor() {
    effect(() => {
      this.draft = { ...this.criteria() };
      this.checkInLocal = this.toLocalInput(this.checkIn());
      this.checkOutLocal = this.toLocalInput(this.checkOut());
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) {
      this.close.emit();
    }
  }

  onApply(): void {
    this.apply.emit({
      criteria: { ...this.draft },
      checkIn: this.fromLocalInput(this.checkInLocal),
      checkOut: this.fromLocalInput(this.checkOutLocal),
    });
  }

  onReset(): void {
    this.draft = createEmptyRoomFilter();
    this.checkInLocal = '';
    this.checkOutLocal = '';
    this.reset.emit();
  }

  private toLocalInput(iso: string | null): string {
    if (!iso) {
      return '';
    }
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) {
      return '';
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  private fromLocalInput(local: string): string | null {
    if (!local) {
      return null;
    }
    const d = new Date(local);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
}
