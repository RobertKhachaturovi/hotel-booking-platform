import {
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';

type CursorFrame = 'default' | 'link' | 'card' | 'drag' | 'input';

interface TrailParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  kind: 'orb' | 'leaf';
  idle: boolean;
}

interface ClickRipple {
  id: number;
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

const MAIN_LAG_MS = 80;
const RING_LAG_MS = 140;
const TRAIL_LIFE_MS = 600;
const PARTICLE_BURST = 8;

@Component({
  selector: 'app-verdant-home-cursor',
  standalone: true,
  templateUrl: './verdant-home-cursor.component.html',
  styleUrl: './verdant-home-cursor.component.scss',
})
export class VerdantHomeCursorComponent implements OnInit, OnDestroy {
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly active = signal(false);
  readonly frame = signal<CursorFrame>('default');
  readonly ringLabel = signal('');
  readonly spinFast = signal(false);

  readonly spotX = signal(0);
  readonly spotY = signal(0);

  readonly trail = signal<
    { id: number; x: number; y: number; size: number; opacity: number; scale: number; kind: 'orb' | 'leaf' }[]
  >([]);
  readonly ripples = signal<{ id: number; x: number; y: number; scale: number; opacity: number }[]>([]);

  private pointerX = 0;
  private pointerY = 0;
  private mainX = 0;
  private mainY = 0;
  private ringX = 0;
  private ringY = 0;
  private prevX = 0;
  private prevY = 0;
  private velX = 0;
  private velY = 0;
  private tiltX = 0;
  private tiltY = 0;
  private lastTime = 0;
  private frameCount = 0;
  private raf = 0;
  private trailId = 0;
  private rippleId = 0;
  private particles: TrailParticle[] = [];
  private clickRipples: ClickRipple[] = [];
  private moving = false;
  private idleFrames = 0;
  private rootEl: HTMLElement | null = null;
  private parallaxEls: HTMLElement[] = [];
  private hotelCardEls: HTMLElement[] = [];

  readonly mainTransform = signal('translate(0px, 0px)');
  readonly ringTransform = signal('translate(0px, 0px)');

  ngOnInit(): void {
    if (!this.shouldEnable()) {
      return;
    }
    this.active.set(true);
    this.rootEl = this.host.nativeElement.closest('.home-cursor-root');
    this.refreshTargets();

    const onMove = (e: PointerEvent) => this.onPointerMove(e);
    const onDown = (e: PointerEvent) => this.onPointerDown(e);
    const onUp = () => this.onPointerUp();

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      cancelAnimationFrame(this.raf);
      this.rootEl?.classList.remove('home-cursor-root--active');
    });

    this.rootEl?.classList.add('home-cursor-root--active');
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
  }

  private shouldEnable(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    const narrow = window.matchMedia('(max-width: 390px)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const noHover = window.matchMedia('(hover: none)').matches;
    return !narrow && !coarse && !noHover;
  }

  private refreshTargets(): void {
    if (!this.rootEl) {
      return;
    }
    this.parallaxEls = Array.from(this.rootEl.querySelectorAll<HTMLElement>('[data-hero-parallax]'));
    this.hotelCardEls = Array.from(this.rootEl.querySelectorAll<HTMLElement>('app-hotel-card'));
  }

  private onPointerMove(e: PointerEvent): void {
    this.pointerX = e.clientX;
    this.pointerY = e.clientY;
    this.moving = true;
    this.idleFrames = 0;

    if (Math.hypot(e.clientX - this.prevX, e.clientY - this.prevY) > 2) {
      this.spawnTrailParticle(e.clientX, e.clientY, false);
    }
    this.prevX = e.clientX;
    this.prevY = e.clientY;

    this.detectFrame(e.clientX, e.clientY);
    this.updateParallax(e.clientX, e.clientY);
    this.updateCardTilt(e.clientX, e.clientY);
  }

  private onPointerDown(e: PointerEvent): void {
    this.spawnClickRipple(e.clientX, e.clientY);
    for (let i = 0; i < PARTICLE_BURST; i++) {
      const angle = (Math.PI * 2 * i) / PARTICLE_BURST;
      const p: TrailParticle = {
        id: ++this.trailId,
        x: e.clientX,
        y: e.clientY,
        vx: Math.cos(angle) * (1.2 + Math.random()),
        vy: Math.sin(angle) * (1.2 + Math.random()),
        life: TRAIL_LIFE_MS * 0.5,
        maxLife: TRAIL_LIFE_MS * 0.5,
        size: 4 + Math.random() * 3,
        kind: 'orb',
        idle: false,
      };
      this.particles.push(p);
    }
  }

  private onPointerUp(): void {
    /* drag handled on hero via native element listeners on home page */
  }

  private detectFrame(x: number, y: number): void {
    const el = document.elementFromPoint(x, y);
    if (!el) {
      this.frame.set('default');
      this.ringLabel.set('');
      this.spinFast.set(false);
      return;
    }

    const scope = el as HTMLElement;
    const onHome = !!this.rootEl?.contains(scope);
    const onHeader = !!scope.closest('.verdant-header');
    if (!onHome && !onHeader) {
      this.frame.set('default');
      this.ringLabel.set('');
      this.spinFast.set(false);
      return;
    }

    const zone = onHome ? scope.closest('[data-cursor-zone="hero-hotel"]') : null;
    if (zone) {
      this.frame.set('drag');
      this.ringLabel.set('');
      this.spinFast.set(false);
      return;
    }

    const card = (el as HTMLElement).closest('app-hotel-card');
    if (card) {
      this.frame.set('card');
      this.ringLabel.set('');
      this.spinFast.set(false);
      return;
    }

    const input = (el as HTMLElement).closest(
      'input, select, textarea, [data-cursor-zone="search"], .verdant-header__search',
    );
    if (input) {
      this.frame.set('input');
      this.ringLabel.set('');
      this.spinFast.set(false);
      return;
    }

    const interactive = (el as HTMLElement).closest('a, button, [role="button"]');
    if (interactive) {
      this.frame.set('link');
      const isBook =
        interactive.classList.contains('btn-primary') ||
        interactive.classList.contains('verdant-header__cta');
      this.ringLabel.set(isBook ? 'Book' : 'View');
      this.spinFast.set(true);
      return;
    }

    this.frame.set('default');
    this.ringLabel.set('');
    this.spinFast.set(false);
  }

  private spawnTrailParticle(x: number, y: number, idle: boolean): void {
    if (this.particles.length > 36) {
      this.particles.shift();
    }
    this.particles.push({
      id: ++this.trailId,
      x,
      y,
      vx: (Math.random() - 0.5) * 0.4,
      vy: idle ? -0.35 - Math.random() * 0.25 : (Math.random() - 0.5) * 0.3,
      life: TRAIL_LIFE_MS,
      maxLife: TRAIL_LIFE_MS,
      size: idle ? 3 + Math.random() * 2 : 4 + Math.random() * 4,
      kind: Math.random() > 0.55 ? 'leaf' : 'orb',
      idle,
    });
  }

  private spawnClickRipple(x: number, y: number): void {
    this.clickRipples.push({ id: ++this.rippleId, x, y, life: 0, maxLife: 480 });
    if (this.clickRipples.length > 6) {
      this.clickRipples.shift();
    }
  }

  private alphaForLag(dt: number, lagMs: number): number {
    return 1 - Math.exp(-dt / lagMs);
  }

  private loop(now: number): void {
    const dt = Math.min(32, now - this.lastTime);
    this.lastTime = now;

    const aMain = this.alphaForLag(dt, MAIN_LAG_MS);
    const aRing = this.alphaForLag(dt, RING_LAG_MS);

    this.mainX += (this.pointerX - this.mainX) * aMain;
    this.mainY += (this.pointerY - this.mainY) * aMain;
    this.ringX += (this.pointerX - this.ringX) * aRing;
    this.ringY += (this.pointerY - this.ringY) * aRing;

    this.velX = (this.pointerX - this.prevX) * 0.35;
    this.velY = (this.pointerY - this.prevY) * 0.35;
    const targetTiltX = Math.max(-20, Math.min(20, -this.velY * 2.5));
    const targetTiltY = Math.max(-20, Math.min(20, this.velX * 2.5));
    this.tiltX += (targetTiltX - this.tiltX) * 0.18;
    this.tiltY += (targetTiltY - this.tiltY) * 0.18;

    this.spotX.set(this.mainX);
    this.spotY.set(this.mainY);

    if (this.rootEl) {
      this.rootEl.style.setProperty('--spot-x', `${this.mainX}px`);
      this.rootEl.style.setProperty('--spot-y', `${this.mainY}px`);
    }

    const frame = this.frame();
    const tilt =
      frame === 'input' || frame === 'drag'
        ? ''
        : ` rotateX(${this.tiltX}deg) rotateY(${this.tiltY}deg)`;

    this.mainTransform.set(`translate(${this.mainX}px, ${this.mainY}px)${tilt}`);
    this.ringTransform.set(`translate(${this.ringX}px, ${this.ringY}px)`);

    if (!this.moving) {
      this.idleFrames++;
      if (this.idleFrames > 8 && this.idleFrames % 4 === 0) {
        this.spawnTrailParticle(this.mainX, this.mainY, true);
      }
    } else {
      this.idleFrames = 0;
    }
    this.moving = false;

    this.particles = this.particles.filter((p) => {
      p.life -= dt;
      p.x += p.vx;
      p.y += p.vy;
      if (p.idle) {
        p.vy -= 0.02;
      }
      return p.life > 0;
    });

    this.trail.set(
      this.particles.map((p) => {
        const t = p.life / p.maxLife;
        return {
          id: p.id,
          x: p.x,
          y: p.y,
          size: p.size * t,
          opacity: t * 0.75,
          scale: 0.35 + t * 0.65,
          kind: p.kind,
        };
      }),
    );

    this.clickRipples = this.clickRipples.filter((r) => {
      r.life += dt;
      return r.life < r.maxLife;
    });
    this.ripples.set(
      this.clickRipples.map((r) => {
        const t = r.life / r.maxLife;
        return {
          id: r.id,
          x: r.x,
          y: r.y,
          scale: 1 + t * 5,
          opacity: (1 - t) * 0.85,
        };
      }),
    );

    this.frameCount++;
    if (this.frameCount % 45 === 0) {
      this.refreshTargets();
    }

    this.raf = requestAnimationFrame((t) => this.loop(t));
  }

  private updateParallax(x: number, y: number): void {
    const hero = this.rootEl?.querySelector('.hero');
    if (!hero) {
      return;
    }
    const rect = hero.getBoundingClientRect();
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      for (const el of this.parallaxEls) {
        el.style.transform = '';
      }
      return;
    }
    const nx = (x - rect.left) / rect.width - 0.5;
    const ny = (y - rect.top) / rect.height - 0.5;
    for (const el of this.parallaxEls) {
      const depth = Number(el.dataset['heroDepth'] ?? 1);
      const dx = nx * 20 * depth;
      const dy = ny * 20 * depth;
      const away = el.dataset['heroParallax'] === 'away';
      const sign = away ? -1 : 1;
      el.style.transform = `translate3d(${dx * sign}px, ${dy * sign}px, 0)`;
    }
  }

  private updateCardTilt(x: number, y: number): void {
    for (const card of this.hotelCardEls) {
      const inner = card.querySelector<HTMLElement>('.hotel-card') ?? card;
      const rect = inner.getBoundingClientRect();
      const inside = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
      if (!inside) {
        inner.style.transform = '';
        continue;
      }
      const px = (x - rect.left) / rect.width - 0.5;
      const py = (y - rect.top) / rect.height - 0.5;
      inner.style.transform = `perspective(800px) rotateX(${-py * 10}deg) rotateY(${px * 10}deg) translateY(-4px)`;
    }
  }
}
