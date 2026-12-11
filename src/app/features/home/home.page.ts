import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  HostListener,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { HotelDto } from '../../core/models/api/hotel.model';
import { RoomType } from '../../core/models/api/room.model';
import { HotelApiService } from '../../core/services/hotel-api.service';
import { RoomApiService } from '../../core/services/room-api.service';
import { formatApiError } from '../../core/utils/api-error';
import { HotelCardComponent } from '../hotels/hotel-card/hotel-card.component';
import { RequestStateComponent } from '../../shared/components/request-state/request-state.component';
import { VerdantHomeCursorComponent } from './verdant-home-cursor/verdant-home-cursor.component';
import { VerdantHotelCanvasComponent } from './verdant-hotel-canvas/verdant-hotel-canvas.component';
import { VerdantHotelSceneService } from './verdant-hotel-canvas/verdant-hotel-scene.service';
import {
  buildHomeJourney,
  hotelStageAlign,
  journeyTrackKey,
  type HomeJourneyBlock,
} from './home-journey.model';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    RouterLink,
    HotelCardComponent,
    RequestStateComponent,
    VerdantHomeCursorComponent,
    VerdantHotelCanvasComponent,
  ],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage implements OnInit {
  private readonly hotelApi = inject(HotelApiService);
  private readonly roomApi = inject(RoomApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hotelScene = inject(VerdantHotelSceneService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly featured = signal<HotelDto[]>([]);
  readonly cities = signal<string[]>([]);
  readonly roomTypes = signal<RoomType[]>([]);
  readonly hotelsLoading = signal(true);
  readonly hotelsError = signal<string | null>(null);
  readonly citiesLoading = signal(true);
  readonly citiesError = signal<string | null>(null);
  readonly roomTypesLoading = signal(true);
  readonly roomTypesError = signal<string | null>(null);

  readonly hintVisible = this.hotelScene.hintVisible;

  readonly compactJourney = signal(false);

  readonly journey = computed(() =>
    buildHomeJourney(
      this.featured(),
      this.hotelsLoading(),
      !!this.hotelsError(),
      this.compactJourney(),
    ),
  );

  readonly hotelAlign = hotelStageAlign;
  readonly journeyTrackKey = journeyTrackKey;

  private heroDragging = false;

  ngOnInit(): void {
    this.syncCompactJourney();
    this.loadHotels();
    this.loadCities();
    this.loadRoomTypes();
  }

  private syncCompactJourney(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const mq = window.matchMedia('(max-width: 900px)');
    const apply = () => this.compactJourney.set(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    this.destroyRef.onDestroy(() => mq.removeEventListener('change', apply));
  }

  stageWhisper(block: HomeJourneyBlock): string {
    if (block.kind !== 'hotel') {
      return '';
    }
    const side = hotelStageAlign(block.index) === 'end' ? 'left' : 'right';
    if (side === 'left') {
      return 'ზურმუხტის კოშკი · გადაათრიე მაუსით';
    }
    return 'შემდეგი რჩეული პროპერთი';
  }

  hotelStepLabel(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  @HostListener('window:pointermove', ['$event'])
  onHeroDragMove(e: PointerEvent): void {
    if (!this.heroDragging) {
      return;
    }
    this.hotelScene.addDragYaw(e.movementX * 0.004);
  }

  @HostListener('window:pointerup')
  onHeroDragEnd(): void {
    this.heroDragging = false;
  }

  onHeroDragStart(e: PointerEvent): void {
    if (e.button !== 0) {
      return;
    }
    this.heroDragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  loadHotels(): void {
    this.hotelsLoading.set(true);
    this.hotelsError.set(null);
    this.hotelApi
      .getAll()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.hotelsLoading.set(false)),
      )
      .subscribe({
        next: (hotels) => this.featured.set(hotels.slice(0, 6)),
        error: (err) => this.hotelsError.set(formatApiError(err)),
      });
  }

  loadCities(): void {
    this.citiesLoading.set(true);
    this.citiesError.set(null);
    this.hotelApi
      .getCities()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.citiesLoading.set(false)),
      )
      .subscribe({
        next: (cities) => this.cities.set(cities),
        error: (err) => this.citiesError.set(formatApiError(err)),
      });
  }

  loadRoomTypes(): void {
    this.roomTypesLoading.set(true);
    this.roomTypesError.set(null);
    this.roomApi
      .getRoomTypes()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.roomTypesLoading.set(false)),
      )
      .subscribe({
        next: (types) => this.roomTypes.set(types),
        error: (err) => this.roomTypesError.set(formatApiError(err)),
      });
  }
}
