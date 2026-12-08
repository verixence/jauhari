// JAUHARI hero — procedural 3D ring: royal-gold band, emerald-cut emerald, diamond halo & pavé. No external models/textures.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export async function initHero({ canvas, stage, reduced, poster, onFirstFrame, onLost }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!poster });
  const mobile = matchMedia("(max-width: 899px)").matches;
  renderer.setPixelRatio(poster ? 1 : Math.min(devicePixelRatio || 1, mobile ? 1.6 : 1.8));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  scene.environment = pmrem.fromScene(envScene, 0.035).texture;
  envScene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  camera.position.set(0, 0, 10);

  const key = new THREE.DirectionalLight(0xfff0d0, 2.2); key.position.set(3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x5fe0b0, 1.4); rim.position.set(-5, 1, -4); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffe2a8, 0.6); fill.position.set(-3, -4, 5); scene.add(fill);

  const gold = new THREE.MeshPhysicalMaterial({ color: 0xe2b457, metalness: 1, roughness: 0.17, clearcoat: 0.35, clearcoatRoughness: 0.12, envMapIntensity: 1.3 });
  const emeraldOuter = new THREE.MeshPhysicalMaterial({ color: 0x06603f, metalness: 0.15, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0, flatShading: true, transparent: true, opacity: 0.78, envMapIntensity: 1.1, specularIntensity: 0.8, ior: 1.58 });
  const emeraldCore = new THREE.MeshBasicMaterial({ color: 0x0a8a52, side: THREE.BackSide, toneMapped: false });
  const diamond = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.02, flatShading: true, iridescence: 1, iridescenceIOR: 2.2, iridescenceThicknessRange: [180, 820], envMapIntensity: 2.8 });

  const R = 1, TUBE = 0.085;
  const ring = new THREE.Group();
  const inner = new THREE.Group(); inner.position.y = -0.28; ring.add(inner); scene.add(ring);

  // band (comfort-fit: torus widened along the finger axis)
  const band = new THREE.Mesh(new THREE.TorusGeometry(R, TUBE, mobile ? 40 : 56, mobile ? 160 : 220), gold);
  band.scale.z = 2.1; inner.add(band);

  // emerald-cut gem (octagonal step cut via lathe)
  const prof = [[0.001, -0.62], [0.42, -0.34], [0.78, -0.1], [1, 0], [1, 0.07], [0.9, 0.17], [0.76, 0.26], [0.001, 0.26]].map(([x, y]) => new THREE.Vector2(x, y));
  const gemGeo = new THREE.LatheGeometry(prof, 8, Math.PI / 8);
  const GY = R + TUBE + 0.25, GS = 0.34;
  const head = new THREE.Group(); head.position.y = GY; inner.add(head);
  const gem = new THREE.Group(); gem.scale.set(GS, GS, GS * 1.32);
  gem.add(new THREE.Mesh(gemGeo, emeraldOuter));
  const core = new THREE.Mesh(gemGeo, emeraldCore); core.scale.setScalar(0.8); gem.add(core);
  head.add(gem);

  // halo collet + basket
  const collet = new THREE.Mesh(new THREE.TorusGeometry(1, 0.034, 10, 72), gold);
  collet.rotation.x = Math.PI / 2; collet.scale.set(0.4, 0.53, 1.2); collet.position.y = -0.03; head.add(collet);
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.16, 0.2, 8, 1, true), gold);
  basket.scale.z = 1.3; basket.position.y = -0.17; head.add(basket);

  // prongs (4 claws)
  const prongs = new THREE.Group(); head.add(prongs);
  const pGeo = new THREE.CylinderGeometry(0.03, 0.036, 1, 10); pGeo.translate(0, 0.5, 0);
  const tipGeo = new THREE.SphereGeometry(0.042, 14, 12);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const a = new THREE.Vector3(sx * 0.18, -0.24, sz * 0.24), b = new THREE.Vector3(sx * 0.235, 0.06, sz * 0.315);
    const p = new THREE.Mesh(pGeo, gold); p.position.copy(a);
    const d = b.clone().sub(a); p.scale.y = d.length(); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const t = new THREE.Mesh(tipGeo, gold); t.position.copy(b);
    prongs.add(p, t);
  }

  // small brilliants: halo + pavé shoulders (single instanced draw)
  const smallGeo = new THREE.LatheGeometry([[0.001, -0.7], [1, 0], [1, 0.08], [0.58, 0.36], [0.001, 0.36]].map(([x, y]) => new THREE.Vector2(x, y)), 8);
  const halo = [], pave = [];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; halo.push({ p: new THREE.Vector3(Math.cos(a) * 0.4, -0.02, Math.sin(a) * 0.53).add(new THREE.Vector3(0, GY, 0)), n: new THREE.Vector3(0, 1, 0), s: 0.052 }); }
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) for (const zr of [-0.075, 0.075]) {
    const ang = Math.PI / 2 + side * (0.42 + i * 0.075);
    const n = new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0);
    pave.push({ p: n.clone().multiplyScalar(R + TUBE * 0.95).setZ(zr), n, s: 0.043 - i * 0.0014 });
  }
  const all = [...halo, ...pave];
  const stones = new THREE.InstancedMesh(smallGeo, diamond, all.length); inner.add(stones);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sc = new THREE.Vector3();
  const setStones = (k) => { all.forEach((s, i) => { const f = Math.min(1, Math.max(0, k * 1.6 - (i / all.length) * 0.6)); q.setFromUnitVectors(up, s.n); sc.setScalar(s.s * f + 1e-4); m4.compose(s.p, q, sc); stones.setMatrixAt(i, m4); }); stones.instanceMatrix.needsUpdate = true; };

  // gold dust
  let dust = null;
  if (!poster) {
    const N = mobile ? 70 : 130, pos = new Float32Array(N * 3), ph = new Float32Array(N);
    for (let i = 0; i < N; i++) { const r = 1.8 + Math.random() * 2.4, t = Math.random() * 6.283, u = Math.random() * 2 - 1; pos.set([r * Math.sqrt(1 - u * u) * Math.cos(t), u * r * 0.8, r * Math.sqrt(1 - u * u) * Math.sin(t) * 0.6], i * 3); ph[i] = Math.random() * 6.283; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("ph", new THREE.BufferAttribute(ph, 1));
    dust = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, pr: { value: renderer.getPixelRatio() } },
      vertexShader: `attribute float ph;uniform float t,pr;varying float a;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);a=.35+.65*pow(.5+.5*sin(t*1.3+ph*3.),3.);gl_PointSize=(5.+7.*a)*pr*(8./-mv.z);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `varying float a;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float s=smoothstep(.5,0.,d)*.55+smoothstep(.06,0.,abs(c.x))*smoothstep(.5,.0,abs(c.y))*.5+smoothstep(.06,0.,abs(c.y))*smoothstep(.5,.0,abs(c.x))*.5;gl_FragColor=vec4(vec3(1.,.84,.5)*s*a,s*a);}`,
    }));
    scene.add(dust);
  }

  // state
  const S = { intro: poster || reduced ? 1 : 0, scroll: 0, px: 0, py: 0, tx: 0, ty: 0, spin: 0 };
  const applyIntro = () => {
    const k = S.intro, e = 1 - Math.pow(1 - k, 3);
    gem.position.y = (1 - e) * 1.6; gem.rotation.y = (1 - e) * 2.4;
    prongs.scale.set(1, Math.max(0.001, Math.min(1, k * 1.4 - 0.25)), 1);
    setStones(k);
    band.material.opacity = 1;
  };
  let W = 1, H = 1, base = { x: 0, y: 0, s: 1 };
  const layout = () => {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    const sr = stage.getBoundingClientRect();
    const vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), vw = vh * camera.aspect;
    const cx = (sr.left - r.left + sr.width / 2) / W, cy = (sr.top - r.top + sr.height / 2) / H;
    base = { x: (cx - 0.5) * vw, y: (0.5 - cy) * vh, s: Math.min(sr.width / W * vw, sr.height / H * vh) / 2.9 };
  };
  layout();
  applyIntro();
  try { await renderer.compileAsync(scene, camera); } catch {}
  const ro = new ResizeObserver(layout); ro.observe(canvas); ro.observe(stage);

  let raf = 0, last = performance.now(), running = false, first = true, dead = false;
  const frame = (now) => {
    raf = 0; if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduced && !poster) S.spin += dt * 0.32;
    S.px += (S.tx - S.px) * 0.05; S.py += (S.ty - S.py) * 0.05;
    applyIntro();
    const sc = S.scroll;
    ring.position.set(base.x, base.y + sc * 0.6, 0);
    ring.scale.setScalar(base.s * (1 - sc * 0.18));
    ring.rotation.set(0.42 + sc * 0.55 + S.py * 0.12, -0.5 + S.spin + sc * Math.PI * 0.9 + S.px * 0.25, 0.08);
    if (dust) { dust.material.uniforms.t.value = now / 1000; dust.position.copy(ring.position); dust.scale.setScalar(base.s); dust.rotation.y = S.spin * 0.25; }
    renderer.render(scene, camera);
    if (first) { first = false; onFirstFrame?.(); }
    if (running && !reduced) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  const start = () => { if (running) return; running = true; last = performance.now(); kick(); };
  const stop = () => { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };

  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stop(); dead = true; onLost?.(); }, { once: true });
  if (!poster && matchMedia("(pointer: fine)").matches) addEventListener("pointermove", (e) => { S.tx = e.clientX / innerWidth - 0.5; S.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

  return {
    S, start, stop, kick, layout,
    setIntro(v) { S.intro = v; kick(); },
    setScroll(v) { S.scroll = v; kick(); },
    dispose() { stop(); dead = true; ro.disconnect(); renderer.dispose(); pmrem.dispose(); },
  };
}
