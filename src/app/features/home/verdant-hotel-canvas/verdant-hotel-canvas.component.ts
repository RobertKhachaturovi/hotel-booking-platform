import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  PLATFORM_ID,
  viewChild,
} from '@angular/core';
import * as THREE from 'three';
import { buildVerdantHotelScene, VerdantHotelSceneHandle } from './build-verdant-hotel-scene';
import { VerdantHotelSceneService } from './verdant-hotel-scene.service';

@Component({
  selector: 'app-verdant-hotel-canvas',
  standalone: true,
  templateUrl: './verdant-hotel-canvas.component.html',
  styleUrl: './verdant-hotel-canvas.component.scss',
})
export class VerdantHotelCanvasComponent implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly sceneBridge = inject(VerdantHotelSceneService);
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private handle?: VerdantHotelSceneHandle;
  private raf = 0;
  private clock?: THREE.Clock;
  private scrollP = 0;
  private rot = 0;
  private reducedMotion = false;
  private resize = () => this.applyViewportSize();
  private onScroll = () => this.updateScroll();
  private onMove = (e: PointerEvent) => {
    const w = this.viewportWidth();
    const h = this.viewportHeight();
    this.sceneBridge.setPointer(e.clientX / w - 0.5, e.clientY / h - 0.5);
  };

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      this.initScene();
    } catch {
      return;
    }
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('pointermove', this.onMove, { passive: true });
    window.addEventListener('resize', this.resize, { passive: true });
    window.visualViewport?.addEventListener('resize', this.resize, { passive: true });
    window.visualViewport?.addEventListener('scroll', this.resize, { passive: true });
    this.updateScroll();
    this.loop();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('resize', this.resize);
    window.visualViewport?.removeEventListener('resize', this.resize);
    window.visualViewport?.removeEventListener('scroll', this.resize);
    this.handle?.dispose();
    this.renderer?.dispose();
  }

  private viewportWidth(): number {
    return window.visualViewport?.width ?? window.innerWidth;
  }

  private viewportHeight(): number {
    return window.visualViewport?.height ?? window.innerHeight;
  }

  private initScene(): void {
    const canvas = this.canvasRef().nativeElement;
    const narrow = this.viewportWidth() < 700;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !narrow,
      alpha: false,
      powerPreference: narrow ? 'low-power' : 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio, narrow ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04120d);
    scene.fog = new THREE.FogExp2(0x04120d, narrow ? 0.028 : 0.022);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);

    scene.add(new THREE.AmbientLight(0x66d9a8, 0.45));
    const dl = new THREE.DirectionalLight(0xbfffe0, 1.1);
    dl.position.set(8, 14, 10);
    scene.add(dl);
    const p1 = new THREE.PointLight(0x5cffb1, 2.2, 40);
    p1.position.set(-6, 4, 6);
    scene.add(p1);
    const p2 = new THREE.PointLight(0x1faf7a, 2, 40);
    p2.position.set(7, 9, -6);
    scene.add(p2);

    const handle = buildVerdantHotelScene(scene);

    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.handle = handle;
    this.clock = new THREE.Clock();

    this.applyViewportSize();
  }

  private applyViewportSize(): void {
    const renderer = this.renderer;
    const camera = this.camera;
    if (!renderer || !camera) {
      return;
    }
    const w = this.viewportWidth();
    const h = this.viewportHeight();
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    const portrait = camera.aspect < 1;
    camera.fov = portrait ? (w < 400 ? 52 : 48) : 45;
    camera.updateProjectionMatrix();

    const narrow = w < 700;
    const dpr = Math.min(window.devicePixelRatio, narrow ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
  }

  private updateScroll(): void {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const tp = max > 0 ? window.scrollY / max : 0;
    this.sceneBridge.setScrollProgress(tp);
  }

  private cameraLayout(): {
    distScale: number;
    parallaxX: number;
    parallaxY: number;
    lookYOffset: number;
    spin: number;
  } {
    const w = this.viewportWidth();
    const h = this.viewportHeight();
    const portrait = w / h < 1;
    const narrow = w < 700;
    const tiny = w < 400;

    if (portrait) {
      return {
        distScale: tiny ? 2.05 : narrow ? 1.85 : 1.55,
        parallaxX: tiny ? 1.2 : 1.8,
        parallaxY: tiny ? 1 : 1.4,
        lookYOffset: tiny ? 2.2 : 1.5,
        spin: this.reducedMotion ? 0.02 : 0.05,
      };
    }

    return {
      distScale: 1,
      parallaxX: 3,
      parallaxY: 2,
      lookYOffset: 0,
      spin: this.reducedMotion ? 0.02 : 0.05,
    };
  }

  private loop(): void {
    const renderer = this.renderer;
    const scene = this.scene;
    const camera = this.camera;
    const handle = this.handle;
    const clock = this.clock;
    if (!renderer || !scene || !camera || !handle || !clock) {
      return;
    }

    const t = clock.getElapsedTime();
    const tp = this.sceneBridge.scrollProgress();
    this.scrollP += (tp - this.scrollP) * 0.07;
    const targetRot = this.scrollP * Math.PI * 5 + this.sceneBridge.getDragYaw();
    this.rot += (targetRot - this.rot) * 0.08;

    const layout = this.cameraLayout();
    handle.hotel.rotation.y = this.rot + t * layout.spin;

    const mx = this.sceneBridge.pointerX();
    const my = this.sceneBridge.pointerY();
    const dist = (21 - Math.sin(this.scrollP * Math.PI) * 7 + this.scrollP * 2) * layout.distScale;
    const cy = 3 + Math.sin(this.scrollP * Math.PI) * 8 + this.scrollP * 2;
    camera.position.set(mx * layout.parallaxX, cy + my * -layout.parallaxY, dist);
    camera.lookAt(0, 6 + this.scrollP * 2 + layout.lookYOffset, 0);

    handle.orbs.forEach((o) => {
      const u = o.userData as { a: number; r: number; y: number; s: number; ph: number };
      const a = u.a + t * u.s * 0.2;
      o.position.set(Math.cos(a) * u.r, u.y + Math.sin(t + u.ph) * 0.6, Math.sin(a) * u.r);
    });

    handle.tip.scale.setScalar(1 + Math.sin(t * 3) * 0.25);
    const poolMat = handle.pool.material as THREE.MeshBasicMaterial;
    poolMat.opacity = 0.6 + Math.sin(t * 2) * 0.15;

    renderer.render(scene, camera);
    this.raf = requestAnimationFrame(() => this.loop());
  }
}
