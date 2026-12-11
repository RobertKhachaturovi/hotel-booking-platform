import { Injectable, signal } from '@angular/core';

/** Shared pointer + drag state for the scroll-driven Three.js hotel. */
@Injectable({ providedIn: 'root' })
export class VerdantHotelSceneService {
  readonly pointerX = signal(0);
  readonly pointerY = signal(0);
  readonly scrollProgress = signal(0);
  readonly hintVisible = signal(true);

  private dragYaw = 0;

  setPointer(nx: number, ny: number): void {
    this.pointerX.set(nx);
    this.pointerY.set(ny);
  }

  setScrollProgress(p: number): void {
    this.scrollProgress.set(p);
    this.hintVisible.set(window.scrollY < 80);
  }

  addDragYaw(delta: number): void {
    this.dragYaw += delta;
  }

  getDragYaw(): number {
    return this.dragYaw;
  }
}
