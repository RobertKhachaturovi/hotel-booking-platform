import * as THREE from 'three';

type WinSlot = [number, number, number, number, number];

export interface VerdantHotelSceneHandle {
  hotel: THREE.Group;
  tip: THREE.Mesh;
  pool: THREE.Mesh;
  orbs: THREE.Mesh[];
  dispose(): void;
}

export function buildVerdantHotelScene(scene: THREE.Scene): VerdantHotelSceneHandle {
  const H = new THREE.Group();
  scene.add(H);

  const glassM = new THREE.MeshPhysicalMaterial({
    color: 0x0f5a3f,
    metalness: 0.7,
    roughness: 0.12,
    emissive: 0x06301f,
    clearcoat: 1,
  });
  const slabM = new THREE.MeshStandardMaterial({
    color: 0x072218,
    metalness: 0.5,
    roughness: 0.35,
  });
  const goldM = new THREE.MeshStandardMaterial({
    color: 0xd9b96a,
    metalness: 0.9,
    roughness: 0.25,
    emissive: 0x3a2c0c,
  });
  const mintM = new THREE.MeshBasicMaterial({ color: 0x5cffb1 });
  const win: WinSlot[] = [];

  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    H.add(o);
    return o;
  };

  const tier = (w: number, d: number, h: number, y0: number) => {
    const n = Math.floor(h / 0.5);
    for (let i = 0; i < n; i++) {
      const y = y0 + i * 0.5;
      box(w + 0.12, 0.1, d + 0.12, slabM, 0, y + 0.05, 0);
      box(w, 0.4, d, glassM, 0, y + 0.3, 0);
      for (let f = 0; f < 4; f++) {
        const L = f % 2 ? d : w;
        const c = Math.floor(L / 0.5);
        const s = L / c;
        for (let k = 0; k < c; k++) {
          const u = -L / 2 + s * (k + 0.5);
          const faces: [number, number, number, number][] = [
            [u, 0, d / 2 + 0.01, 0],
            [w / 2 + 0.01, 0, u, Math.PI / 2],
            [u, 0, -d / 2 - 0.01, Math.PI],
            [-w / 2 - 0.01, 0, u, -Math.PI / 2],
          ];
          const P = faces[f];
          win.push([P[0], y + 0.3, P[2], P[3], s * 0.72]);
        }
      }
    }
    box(w + 0.3, 0.18, d + 0.3, slabM, 0, y0 + n * 0.5 + 0.09, 0);
    box(w + 0.34, 0.05, d + 0.34, mintM, 0, y0 + n * 0.5 + 0.2, 0);
    return y0 + n * 0.5 + 0.18;
  };

  box(11, 1.2, 5.2, slabM, 0, 0.6, 0);
  box(11.1, 0.06, 5.3, mintM, 0, 1.22, 0);
  box(10.6, 0.9, 4.8, glassM, 0, 1.7, 0);
  box(11, 0.15, 5.2, slabM, 0, 2.2, 0);

  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.4),
    new THREE.MeshBasicMaterial({ color: 0x5cffb1, transparent: true, opacity: 0.75 }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(3.4, 2.3, 1.2);
  H.add(pool);

  let y = tier(3.6, 3.2, 10, 2.3);
  y = tier(2.8, 2.6, 5, y);
  y = tier(2, 2, 3.5, y);

  const sp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 3.4, 6), goldM);
  sp.position.y = y + 1.7;
  H.add(sp);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), mintM);
  tip.position.y = y + 3.5;
  H.add(tip);

  const tl = new THREE.PointLight(0x5cffb1, 3, 14);
  tl.position.y = y + 3.5;
  H.add(tl);

  box(3.4, 0.18, 2, goldM, 0, 1.3, 3.3);
  [-1.5, 1.5].forEach((x) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.3, 12), goldM);
    c.position.set(x, 0.65, 4.2);
    H.add(c);
  });
  box(2, 0.02, 1.6, mintM, 0, 0.02, 3.5);

  const wm = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 0.26),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    win.length,
  );
  const d = new THREE.Object3D();
  const lit = new THREE.Color(0x8dffc8);
  const warm = new THREE.Color(0xffe3a0);
  const off = new THREE.Color(0x0b3a29);
  win.forEach((w, i) => {
    d.position.set(w[0], w[1], w[2]);
    d.rotation.set(0, w[3], 0);
    d.scale.set(w[4], 1, 1);
    d.updateMatrix();
    wm.setMatrixAt(i, d.matrix);
    const r = Math.random();
    wm.setColorAt(i, r < 0.5 ? lit : r < 0.62 ? warm : off);
  });
  wm.instanceMatrix.needsUpdate = true;
  if (wm.instanceColor) {
    wm.instanceColor.needsUpdate = true;
  }
  H.add(wm);

  const leafM = new THREE.MeshStandardMaterial({
    color: 0x1faf7a,
    roughness: 0.7,
    emissive: 0x0a3d2a,
  });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const r = 8 + Math.random() * 2.5;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * 0.7;
    const s = 0.7 + Math.random() * 0.8;
    const g = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.6, 6), slabM);
    t.position.y = 0.3;
    g.add(t);
    for (let j = 0; j < 3; j++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.55 - j * 0.12, 0.9, 8), leafM);
      c.position.y = 0.8 + j * 0.5;
      g.add(c);
    }
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    H.add(g);
  }

  const gr = new THREE.Mesh(
    new THREE.CylinderGeometry(15, 15, 0.3, 64),
    new THREE.MeshStandardMaterial({ color: 0x072218, metalness: 0.6, roughness: 0.4 }),
  );
  gr.position.y = -0.15;
  H.add(gr);

  [12, 14.6].forEach((radius, i) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.05, 8, 128), mintM);
    t.rotation.x = Math.PI / 2;
    t.position.y = 0.02 + i * 0.02;
    H.add(t);
  });

  const orbs: THREE.Mesh[] = [];
  for (let i = 0; i < 22; i++) {
    const o = new THREE.Mesh(
      new THREE.SphereGeometry(0.08 + Math.random() * 0.18, 16, 16),
      new THREE.MeshBasicMaterial({
        color: i % 3 ? 0x5cffb1 : 0x1faf7a,
        transparent: true,
        opacity: 0.85,
      }),
    );
    const ang = Math.random() * Math.PI * 2;
    const rad = 6 + Math.random() * 7;
    o.userData = {
      a: ang,
      r: rad,
      y: 2 + Math.random() * 14,
      s: 0.2 + Math.random() * 0.5,
      ph: Math.random() * 6,
    };
    scene.add(o);
    orbs.push(o);
  }

  const pg = new THREE.BufferGeometry();
  const pa: number[] = [];
  for (let i = 0; i < 500; i++) {
    pa.push((Math.random() - 0.5) * 60, Math.random() * 30, (Math.random() - 0.5) * 60);
  }
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3));
  scene.add(
    new THREE.Points(
      pg,
      new THREE.PointsMaterial({ color: 0x5cffb1, size: 0.07, transparent: true, opacity: 0.6 }),
    ),
  );

  return {
    hotel: H,
    tip,
    pool,
    orbs,
    dispose() {
      H.traverse((obj: THREE.Object3D) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) {
          mesh.geometry.dispose();
        }
        const mat = mesh.material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });
      orbs.forEach((o) => {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
        scene.remove(o);
      });
      scene.remove(H);
    },
  };
}
