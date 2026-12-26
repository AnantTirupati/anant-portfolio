import * as THREE from "three";

import { dustFrag, dustVert, floorFrag, haloFrag, nameFrag, screenFrag, shadeFrag, worldVert } from "./shaders";

export type RoomShot = { slug: string; image: string; video: string };

const W = 8;
const H = 5;
const GAP = 24;
const FIRST = -16;
const TURN = 0.36;
const NAME_Z = 2;

type Pose = { pos: THREE.Vector3; look: THREE.Vector3 };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);

/**
 * The 3D room: a line of screens standing on a polished floor. Position is a
 * single number, `at`: 0 is the opening, 1 to 6 face each product, 7 is the dark
 * stretch where About sits, 8 faces the blank screen, 9 is inside its light.
 */
export class Room {
  at = 0;
  hover = -1;
  onLost?: () => void;
  private want = 0;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 260);
  private screens: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; halo: THREE.ShaderMaterial; pos: THREE.Vector3; normal: THREE.Vector3; video?: HTMLVideoElement; film?: { g: CanvasRenderingContext2D; t: THREE.CanvasTexture; at: number }; power: number; avg: THREE.Color; goal: THREE.Color }[] = [];
  private u;
  private nameMat: THREE.ShaderMaterial;
  private nameMesh: THREE.Mesh;
  private shade: THREE.Mesh;
  private dust: THREE.ShaderMaterial;
  private pointer = new THREE.Vector2();
  private lean = new THREE.Vector2();
  private hand = 0;
  private poses: Pose[] = [];
  private raf = 0;
  private last = 0;
  private started = 0;
  private running = false;
  private tick = 0;
  private slow = 0;
  private ratio: number;
  private push = { i: -1, k: 0 };
  private probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  private lite: boolean;
  private dead = false;

  constructor(
    canvas: HTMLCanvasElement,
    private shots: RoomShot[],
    private family: string,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
    canvas.addEventListener("webglcontextlost", this.lost);
    this.renderer.setClearColor("#0a0a0a");
    this.lite = matchMedia("(pointer: coarse)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
    this.ratio = Math.min(devicePixelRatio, this.lite ? 1.25 : 1.6);
    this.probe.canvas.width = this.probe.canvas.height = 6;

    const n = shots.length + 1;
    const v3 = () => Array.from({ length: n }, () => new THREE.Vector3());
    const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    black.needsUpdate = true;
    this.u = {
      lightPos: { value: v3() },
      lightCol: { value: v3() },
      sRight: { value: v3() },
      sNormal: { value: v3() },
      sPower: { value: new Array(n).fill(0) },
      half_: { value: new THREE.Vector2(W / 2, H / 2) },
      hand: { value: new THREE.Vector3() },
      eye: { value: new THREE.Vector3() },
      show: { value: 0 },
      namePos: { value: new THREE.Vector3(0, 0.8, NAME_Z) },
      nameHalf: { value: new THREE.Vector2(5, 0.8) },
      texName: { value: black as THREE.Texture },
      taps: { value: this.lite ? 9 : 14 },
      time: { value: 0 },
      size: { value: 40 },
    };
    const texU: Record<string, { value: THREE.Texture }> = {};
    const plane = new THREE.PlaneGeometry(W, H);
    const wide = new THREE.PlaneGeometry(W * 3.2, H * 3.6);
    const loader = new THREE.TextureLoader();

    for (let i = 0; i < n; i++) {
      const blank = i === n - 1;
      const side = i % 2 ? -1 : 1;
      const pos = new THREE.Vector3(blank ? 0 : side * 5, 0.3 + H / 2, blank ? FIRST - GAP * (n + 0.4) : FIRST - GAP * i);
      const turn = blank ? 0 : -side * TURN;
      const map = { value: black as THREE.Texture };
      const mat = new THREE.ShaderMaterial({
        vertexShader: worldVert,
        fragmentShader: screenFrag,
        uniforms: { map, power: { value: 0 }, hover: { value: 0 }, fade: { value: 1 }, blank: { value: blank ? 1 : 0 } },
      });
      const mesh = new THREE.Mesh(plane, mat);
      mesh.position.copy(pos);
      mesh.rotation.y = turn;
      const back = new THREE.Mesh(new THREE.BoxGeometry(W + 0.08, H + 0.08, 0.16), new THREE.MeshBasicMaterial({ color: "#050505" }));
      back.position.z = -0.09;
      mesh.add(back);
      const halo = new THREE.ShaderMaterial({
        vertexShader: worldVert,
        fragmentShader: haloFrag,
        uniforms: { map, blank: { value: blank ? 1 : 0 }, clear: { value: 1 }, glow: { value: new THREE.Vector3() }, power: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const glow = new THREE.Mesh(wide, halo);
      glow.position.z = -0.3;
      mesh.add(glow);
      this.scene.add(mesh);
      const normal = new THREE.Vector3(Math.sin(turn), 0, Math.cos(turn));
      this.u.lightPos.value[i].copy(pos);
      this.u.sNormal.value[i].copy(normal);
      this.u.sRight.value[i].set(Math.cos(turn), 0, -Math.sin(turn));
      const s = { mesh, mat, halo, pos, normal, power: 0, avg: new THREE.Color(0, 0, 0), goal: blank ? new THREE.Color(0.9, 0.86, 0.79) : new THREE.Color(0.1, 0.1, 0.1) };
      this.screens.push(s);
      if (!blank) {
        texU[`tex${i}`] = map;
        loader.load(shots[i].image, (t) => {
          if (this.dead) return t.dispose();
          t.colorSpace = THREE.NoColorSpace;
          t.anisotropy = 8;
          if (map.value === black) map.value = t;
          this.measure(i, t.image as HTMLImageElement);
        });
      }
    }

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 320),
      new THREE.ShaderMaterial({ vertexShader: worldVert, fragmentShader: floorFrag, uniforms: { ...this.u, ...texU } }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -110;
    this.scene.add(floor);

    this.nameMat = new THREE.ShaderMaterial({
      vertexShader: worldVert,
      fragmentShader: nameFrag,
      uniforms: { map: this.u.texName, lightPos: this.u.lightPos, lightCol: this.u.lightCol, hand: this.u.hand, show: this.u.show },
      transparent: true,
      depthWrite: false,
    });
    this.nameMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.nameMat);
    this.nameMesh.renderOrder = 5;
    this.scene.add(this.nameMesh);

    this.shade = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({ vertexShader: worldVert, fragmentShader: shadeFrag, uniforms: { show: this.u.show }, transparent: true, depthWrite: false }),
    );
    this.shade.renderOrder = 4;
    this.scene.add(this.shade);

    const count = this.lite ? 260 : 700;
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pts[i * 3] = (Math.random() - 0.5) * 20;
      pts[i * 3 + 1] = Math.random() * 6.5;
      pts[i * 3 + 2] = 14 - Math.random() * 200;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    this.dust = new THREE.ShaderMaterial({
      vertexShader: dustVert,
      fragmentShader: dustFrag,
      uniforms: { time: this.u.time, size: this.u.size, lightPos: this.u.lightPos, lightCol: this.u.lightCol },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dust = new THREE.Points(geo, this.dust);
    dust.frustumCulled = false;
    this.scene.add(dust);

    this.resize();
  }

  private lost = (e: Event) => {
    e.preventDefault();
    if (!this.dead) this.onLost?.();
  };

  /** Average colour of a frame: what the screen throws into the room. */
  private measure(i: number, src: CanvasImageSource) {
    try {
      this.probe.drawImage(src, 0, 0, 6, 6);
      const d = this.probe.getImageData(0, 0, 6, 6).data;
      let r = 0, g = 0, b = 0;
      for (let k = 0; k < d.length; k += 4) {
        r += (d[k] / 255) ** 2.2;
        g += (d[k + 1] / 255) ** 2.2;
        b += (d[k + 2] / 255) ** 2.2;
      }
      // Dark interfaces still need to light the room, so lift them and keep their hue.
      const m = Math.max(r, g, b) / 36 || 0.001;
      const lift = Math.max(1, 0.26 / m);
      this.screens[i].goal.setRGB((r / 36) * lift, (g / 36) * lift, (b / 36) * lift);
    } catch {
      /* a frame that can't be read just keeps the last colour */
    }
  }

  private drawName(portrait: boolean) {
    const lines = portrait ? ["Anant", "Tirupati"] : ["Anant Tirupati"];
    const c = document.createElement("canvas");
    const g = c.getContext("2d")!;
    const px = portrait ? 300 : 280;
    const font = `600 ${px}px ${this.family}`;
    g.font = font;
    const set = () => {
      g.font = font;
      g.fontStretch = "expanded";
      g.letterSpacing = `${-px * 0.035}px`;
      g.textBaseline = "alphabetic";
    };
    set();
    const w = Math.max(...lines.map((l) => g.measureText(l).width));
    c.width = Math.ceil(w + 80);
    c.height = Math.ceil(px * 0.86 * lines.length + px * 0.26);
    set();
    g.fillStyle = "#fff";
    lines.forEach((l, i) => g.fillText(l, 40, px * 0.8 + i * px * 0.86));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    this.u.texName.value.dispose();
    this.u.texName.value = t;
    return c.width / c.height;
  }

  resize() {
    const w = innerWidth;
    const h = this.renderer.domElement.clientHeight || innerHeight;
    const aspect = w / h;
    const portrait = aspect < 0.8;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = aspect;
    this.camera.fov = portrait ? 46 : 32;
    this.camera.updateProjectionMatrix();
    this.u.size.value = h * this.ratio * 0.035;

    const tan = Math.tan((this.camera.fov * Math.PI) / 360) * 2;
    // Name fills the first view edge to edge.
    const back = 14;
    const nw = tan * back * aspect * (portrait ? 0.97 : 0.97);
    const nh = nw / this.drawName(portrait);
    this.nameMesh.scale.set(nw, nh, 1);
    this.nameMesh.position.set(0, nh / 2 - nh * 0.1, NAME_Z);
    this.shade.scale.set(nw * 3, nh * 1.2, 1);
    this.shade.position.set(0, (nh * 1.2) / 2, NAME_Z - 0.2);
    this.u.namePos.value.copy(this.nameMesh.position);
    this.u.nameHalf.value.set(nw / 2, nh / 2);

    const d = Math.max(H / (tan * 0.62), W / (tan * aspect * (portrait ? 0.93 : 0.7)));
    const view = tan * d;
    const eye = 1.9;
    this.poses = [{ pos: new THREE.Vector3(0, eye + 0.2, NAME_Z + back), look: new THREE.Vector3(0, portrait ? 2.6 : 2.35, NAME_Z) }];
    this.screens.forEach((s, i) => {
      const blank = i === this.screens.length - 1;
      const pos = s.pos.clone().addScaledVector(s.normal, d).setY(eye);
      const drop = portrait ? view * 0.17 : view * 0.13;
      const pose = { pos, look: s.pos.clone().setY(s.pos.y - drop) };
      if (blank) {
        this.poses.push({ pos: s.pos.clone().add(new THREE.Vector3(0, 0, d + 34)).setY(eye), look: s.pos.clone().setY(eye + 0.4) });
        this.poses.push(pose);
        this.poses.push({ pos: s.pos.clone().add(new THREE.Vector3(0, 0, 0.6)), look: s.pos.clone() });
      } else this.poses.push(pose);
    });
  }

  point(x: number, y: number) {
    this.pointer.set(x, y);
    this.hand = 1;
  }

  /** Which screen is under the pointer, if it is the one being shown. */
  hit(x: number, y: number) {
    const i = Math.round(this.at) - 1;
    if (i < 0 || i >= this.shots.length || Math.abs(this.at - 1 - i) > 0.3) return -1;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(x, y), this.camera);
    return ray.intersectObject(this.screens[i].mesh, false).length ? i : -1;
  }

  /** Fly into a screen until it fills the view, then call back. */
  enter(i: number, done: () => void) {
    if (this.push.i >= 0) return;
    this.push = { i, k: 0 };
    this.pushDone = done;
  }
  private pushDone?: () => void;

  go(at: number, now = false) {
    this.want = at;
    if (now) this.at = at;
  }

  start() {
    if (this.running || this.dead) return;
    this.running = true;
    this.last = performance.now();
    if (!this.started) this.started = this.last;
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.screens.forEach((s) => s.video?.pause());
  }

  private film(i: number, play: boolean) {
    const s = this.screens[i];
    if (!play) return s.video?.pause();
    if (!s.video) {
      const v = document.createElement("video");
      v.muted = v.loop = v.playsInline = true;
      v.preload = "auto";
      v.src = this.shots[i].video;
      s.video = v;
      v.addEventListener("playing", () => {
        if (this.dead) return;
        // Frames go through a 2D canvas: handing video straight to WebGL crashes some Linux drivers.
        const c = document.createElement("canvas");
        c.width = this.lite ? 640 : 960;
        c.height = this.lite ? 400 : 600;
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.NoColorSpace;
        t.generateMipmaps = false;
        t.minFilter = THREE.LinearFilter;
        s.film = { g: c.getContext("2d", { alpha: false })!, t, at: -1 };
      }, { once: true });
    }
    if (s.video.paused) s.video.play().catch(() => {});
  }

  private frame = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const gap = now - this.last;
    const dt = Math.min(gap / 1000, 0.05);
    this.last = now;
    this.tick++;

    // Weak GPU: lower the resolution before the motion suffers.
    if (gap > 42 && gap < 250) this.slow++;
    else this.slow = Math.max(0, this.slow - 0.5);
    if (this.slow > 40 && this.ratio > 0.7) {
      this.slow = 0;
      this.ratio = Math.max(0.7, this.ratio - 0.25);
      this.u.taps.value = 6;
      this.renderer.setPixelRatio(this.ratio);
      this.renderer.setSize(innerWidth, this.renderer.domElement.clientHeight, false);
    }

    this.at += (this.want - this.at) * (1 - Math.exp(-dt * 5.5));
    this.lean.lerp(this.pointer, 1 - Math.exp(-dt * 3));
    this.u.time.value = now / 1000;

    const last = this.poses.length - 1;
    const at = clamp(this.at, 0, last);
    const a = Math.min(Math.floor(at), last - 1);
    const k = at - a;
    const A = this.poses[a];
    const B = this.poses[a + 1];
    const cam = this.camera;
    cam.position.lerpVectors(A.pos, B.pos, k);
    const look = new THREE.Vector3().lerpVectors(A.look, B.look, smooth(clamp(k * 1.15)));
    // Always look ahead, never at something already passed.
    const ahead = cam.position.z - 6;
    if (look.z > ahead && at < last - 0.6) look.z = ahead;
    const calm = at > last - 1 ? 1 - (at - last + 1) : 1;
    cam.position.x += this.lean.x * 0.55 * calm;
    cam.position.y += this.lean.y * 0.28 * calm;

    if (this.push.i >= 0) {
      const s = this.screens[this.push.i];
      this.push.k = Math.min(1, this.push.k + dt / 0.95);
      const e = smooth(this.push.k);
      const tan = Math.tan((cam.fov * Math.PI) / 360) * 2;
      const near = Math.min(H / tan, W / (tan * cam.aspect)) * 0.98;
      cam.position.lerp(s.pos.clone().addScaledVector(s.normal, near), e);
      look.lerp(s.pos, e);
      if (this.push.k === 1) {
        this.pushDone?.();
        this.pushDone = undefined;
      }
    }
    cam.lookAt(look);
    this.u.eye.value.copy(cam.position);

    const since = (now - this.started) / 1000;
    this.u.show.value = clamp((since - 0.2) / 1.4) * (1 - smooth(clamp((at - 0.18) / 0.45)));
    this.nameMesh.visible = this.shade.visible = this.u.show.value > 0.01;
    const tan = Math.tan((cam.fov * Math.PI) / 360) * 2 * 14;
    this.u.hand.value.set((this.lean.x * tan * cam.aspect) / 2, 2.2 + (this.lean.y * tan) / 2, this.hand);

    this.screens.forEach((s, i) => {
      const blank = i === this.screens.length - 1;
      const stop = blank ? last - 1 : i + 1;
      // In the opening every screen burns; while travelling they light as you arrive.
      const opening = blank ? 0 : 1 - 0.09 * i;
      const near = blank ? clamp((at - (last - 1.7)) / 0.6) : clamp(1.3 - Math.abs(at - stop) * 0.95);
      const rest = blank ? 0 : 0.022;
      const lit = since < 0.35 + i * 0.22 ? 0 : Math.max(rest, near, opening * (1 - clamp(at * 1.6)));
      const dim = this.push.i >= 0 && this.push.i !== i ? 0 : lit;
      s.power += (dim - s.power) * (1 - Math.exp(-dt * 4));
      let cut = 1;
      const v = s.video;
      if (v && v.duration) cut = clamp(Math.min(v.currentTime, v.duration - v.currentTime) / 0.35, 0.12, 1);
      s.avg.lerp(s.goal, 1 - Math.exp(-dt * 5));
      const p = s.power * cut;
      s.mat.uniforms.power.value = blank ? s.power : s.power > 0.015 ? 0.72 + s.power * 0.28 : s.power * 30;
      s.mat.uniforms.fade.value = blank ? s.power : p;
      s.mat.uniforms.hover.value += ((this.hover === i ? 1 : 0) - s.mat.uniforms.hover.value) * (1 - Math.exp(-dt * 8));
      s.halo.uniforms.power.value = p * p;
      const off = (cam.position.x - s.pos.x) * s.normal.x + (cam.position.z - s.pos.z) * s.normal.z;
      s.halo.uniforms.clear.value = smooth(clamp((off - 1.5) / 9));
      s.halo.uniforms.glow.value.set(s.avg.r, s.avg.g, s.avg.b);
      this.u.sPower.value[i] = p;
      this.u.lightCol.value[i].set(s.avg.r, s.avg.g, s.avg.b).multiplyScalar(p);
      if (!blank) {
        this.film(i, Math.abs(at - stop) < 0.8);
        const f = s.film;
        if (v && f && !v.paused && (near > 0.6 || this.tick % 4 === i % 4) && Math.abs(v.currentTime - f.at) > 0.03) {
          f.at = v.currentTime;
          f.g.drawImage(v, 0, 0, f.g.canvas.width, f.g.canvas.height);
          f.t.needsUpdate = true;
          if (s.mat.uniforms.map.value !== f.t) s.mat.uniforms.map.value = f.t;
          if (this.tick % 12 < 2) this.measure(i, f.g.canvas);
        }
      }
    });

    this.renderer.render(this.scene, cam);
  };

  dispose() {
    this.dead = true;
    this.renderer.domElement.removeEventListener("webglcontextlost", this.lost);
    this.stop();
    this.screens.forEach((s) => {
      s.video?.removeAttribute("src");
      s.video?.load();
      (s.mat.uniforms.map.value as THREE.Texture).dispose();
    });
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (m.material as THREE.Material | undefined)?.dispose();
    });
    this.renderer.dispose();
  }
}
