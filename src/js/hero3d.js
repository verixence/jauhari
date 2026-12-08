// JAUHARI hero — procedural rose-gold solitaire with round-brilliant diamonds.
// PBR metal lit by a Poly Haven studio HDRI (CC0), custom refraction + chromatic-dispersion diamond shader,
// twinkling glints, desktop-only half-res bloom, adaptive DPR and scroll-driven camera.
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

const BG_TOP = "#1d1720", BG_MID = "#0f0d12", BG_BOT = "#08070a";
function bgTexture() {
  const c = document.createElement("canvas"); c.width = 16; c.height = 256;
  const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, BG_TOP); gr.addColorStop(0.55, BG_MID); gr.addColorStop(1, BG_BOT);
  g.fillStyle = gr; g.fillRect(0, 0, 16, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function brilliant(seg = 16) {
  const prof = [[0.001, -0.86], [0.42, -0.5], [1, -0.02], [1, 0.035], [0.8, 0.19], [0.56, 0.32], [0.001, 0.32]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(prof, seg).toNonIndexed();
}
const diamondVS = `varying vec3 vW;void main(){vec4 lp=vec4(position,1.);
#ifdef USE_INSTANCING
lp=instanceMatrix*lp;
#endif
vec4 w=modelMatrix*lp;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const diamondFS = `uniform samplerCube env;uniform float boost,t;varying vec3 vW;
float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.71)))*43758.5);}
vec3 bounce(vec3 v,vec3 n,vec3 q,float ior){vec3 r=refract(v,n,1./ior);vec3 b1=normalize(vec3(h(q)-.5,-1.2,h(q.zyx)-.5));vec3 r2=reflect(r,b1);vec3 b2=normalize(vec3(h(q*1.7)-.5,h(q.yxz)-.5,-1.));return reflect(r2,b2);}
void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));vec3 v=normalize(vW-cameraPosition);if(dot(n,v)>0.)n=-n;
vec3 q=floor(n*18.+.5)/18.;
vec3 rr=textureCube(env,bounce(v,n,q,2.30)).rgb,gg=textureCube(env,bounce(v,n,q,2.42)).rgb,bb=textureCube(env,bounce(v,n,q,2.56)).rgb;
vec3 refr=vec3(rr.r,gg.g,bb.b);
vec3 refl=textureCube(env,reflect(v,n)).rgb;float F=.17+.83*pow(1.-max(dot(-v,n),0.),5.);
float lum=dot(refr,vec3(.33));vec3 fire=refr+ (refr-vec3(lum))*.8;
vec3 c=(fire*(1.-F)+refl*F)*boost+vec3(.05,.05,.06);
float tw=pow(max(0.,sin(t*1.7+h(q)*40.)),24.);c+=vec3(1.)*tw*.8*step(.8,h(q*3.1));
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

export async function initHero({ canvas, stage, reduced, poster, onFirstFrame, onLost }) {
  const mobile = matchMedia("(max-width: 899px)").matches || !matchMedia("(pointer: fine)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile || !!poster, alpha: !!poster, powerPreference: "high-performance", preserveDrawingBuffer: !!poster });
  const MAXDPR = poster ? 1 : Math.min(devicePixelRatio || 1, mobile ? 1.75 : 1.6);
  let dpr = poster ? 1 : Math.min(MAXDPR, mobile ? 1.5 : 1.35);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = poster ? null : bgTexture();
  const hdr = await new HDRLoader().setDataType(THREE.HalfFloatType).loadAsync(mobile ? "/media/env/studio-256.hdr" : "/media/env/studio-512.hdr");
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(hdr).texture;
  scene.environmentRotation = new THREE.Euler(0, 1.2, 0);
  const cubeRT = new THREE.WebGLCubeRenderTarget(mobile ? 128 : 256, { type: THREE.HalfFloatType }).fromEquirectangularTexture(renderer, hdr);
  hdr.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 80);
  const rose = new THREE.MeshPhysicalMaterial({ color: 0xf0b8a2, metalness: 1, roughness: 0.14, clearcoat: 0.4, clearcoatRoughness: 0.08, envMapIntensity: 1.25 });
  const roseSat = new THREE.MeshPhysicalMaterial({ color: 0xe9a990, metalness: 1, roughness: 0.32, envMapIntensity: 1.1 });
  const diamond = new THREE.ShaderMaterial({ uniforms: { env: { value: cubeRT.texture }, boost: { value: 2.2 }, t: { value: 0 } }, vertexShader: diamondVS, fragmentShader: diamondFS });

  const R = 1, TUBE = 0.08;
  const ring = new THREE.Group(), inner = new THREE.Group(); inner.position.y = -0.32; ring.add(inner); scene.add(ring);
  const bandGeo = new THREE.TorusGeometry(R, TUBE, mobile ? 36 : 56, mobile ? 150 : 220);
  const band = new THREE.Mesh(bandGeo, rose); band.scale.z = 1.9; inner.add(band);
  // knife-edge highlight inner band (satin)
  const innerBand = new THREE.Mesh(new THREE.TorusGeometry(R - 0.055, 0.03, 16, 160), roseSat); innerBand.scale.z = 3.6; inner.add(innerBand);
  const gemGeo = brilliant(16);
  const GY = R + TUBE + 0.3, GS = 0.36;
  const head = new THREE.Group(); head.position.y = GY; inner.add(head);
  const gem = new THREE.Mesh(gemGeo, diamond); gem.scale.setScalar(GS); head.add(gem);
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.1, 0.26, 12, 1, true), rose); basket.position.y = -0.2; head.add(basket);
  const gallery = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 8, 48), rose); gallery.rotation.x = Math.PI / 2; gallery.position.y = -0.12; head.add(gallery);
  const prongs = new THREE.Group(); head.add(prongs);
  const pGeo = new THREE.CylinderGeometry(0.022, 0.03, 1, 8); pGeo.translate(0, 0.5, 0);
  const tipGeo = new THREE.SphereGeometry(0.034, 12, 10);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const s = new THREE.Vector3(Math.cos(a) * 0.12, -0.32, Math.sin(a) * 0.12), e = new THREE.Vector3(Math.cos(a) * 0.355, 0.04, Math.sin(a) * 0.355);
    const p = new THREE.Mesh(pGeo, rose); p.position.copy(s); const d = e.clone().sub(s); p.scale.y = d.length(); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const tip = new THREE.Mesh(tipGeo, rose); tip.position.copy(e); prongs.add(p, tip);
  }
  // pavé shoulders (instanced brilliants)
  const smallGeo = brilliant(8);
  const pave = [];
  for (const side of [-1, 1]) for (let i = 0; i < 10; i++) for (const zr of [-0.065, 0.065]) {
    const ang = Math.PI / 2 + side * (0.36 + i * 0.07), n = new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0);
    pave.push({ p: n.clone().multiplyScalar(R + TUBE * 0.92).setZ(zr), n, s: 0.038 - i * 0.0012 });
  }
  const stones = new THREE.InstancedMesh(smallGeo, diamond, pave.length); inner.add(stones);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sv = new THREE.Vector3();
  const setPave = (k) => { pave.forEach((s, i) => { const f = THREE.MathUtils.clamp(k * 1.7 - (i / pave.length) * 0.7, 0, 1); q.setFromUnitVectors(up, s.n); sv.setScalar(s.s * f + 1e-4); m4.compose(s.p, q, sv); stones.setMatrixAt(i, m4); }); stones.instanceMatrix.needsUpdate = true; };
  // loose floating brilliants
  const loose = [0, 1].map((i) => { const m = new THREE.Mesh(gemGeo, diamond); m.scale.setScalar(i ? 0.17 : 0.24); scene.add(m); return m; });

  // glints (additive star sprites)
  const GN = 7, gp = new Float32Array(GN * 3), gph = new Float32Array(GN);
  for (let i = 0; i < GN; i++) gph[i] = i * 1.7;
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute("position", new THREE.BufferAttribute(gp, 3)); gGeo.setAttribute("ph", new THREE.BufferAttribute(gph, 1));
  const glints = new THREE.Points(gGeo, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, pr: { value: dpr }, sz: { value: 1 } },
    vertexShader: `attribute float ph;uniform float t,pr,sz;varying float a;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);a=pow(max(0.,sin(t*1.1+ph*2.3)),14.);gl_PointSize=(18.+70.*a)*pr*sz*(6./-mv.z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying float a;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float s=smoothstep(.5,0.,d)*.25+(smoothstep(.035,0.,abs(c.x))+smoothstep(.035,0.,abs(c.y)))*smoothstep(.5,0.,d)*.9;float x=(smoothstep(.025,0.,abs(c.x-c.y))+smoothstep(.025,0.,abs(c.x+c.y)))*smoothstep(.3,0.,d)*.5;gl_FragColor=vec4(vec3(1.,.93,.9)*(s+x)*a,1.);}`,
  }));
  glints.renderOrder = 10; if (!poster) scene.add(glints);
  const glintSrc = () => {
    const pts = [new THREE.Vector3(0.18, 0.3, 0.1), new THREE.Vector3(-0.2, 0.25, -0.05), new THREE.Vector3(0.3, 0.05, 0.2)].map((v) => v.multiplyScalar(GS).add(new THREE.Vector3(0, GY, 0)));
    pts.push(pave[5].p.clone(), pave[26].p.clone());
    return pts;
  };
  const gLocal = glintSrc(), tmp = new THREE.Vector3();

  // post (desktop only)
  let composer = null, bloom = null;
  if (!mobile && !poster) {
    composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.35, 0.92); composer.addPass(bloom); composer.addPass(new OutputPass());
  }

  const S = { intro: poster || reduced ? 1 : 0, scroll: 0, px: 0, py: 0, tx: 0, ty: 0, spin: 0 };
  let W = 1, H = 1, base = { x: 0, y: 0, s: 1 }, aspect = 1;
  const layout = () => {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); aspect = W / H;
    renderer.setSize(W, H, false); composer?.setSize(W, H); bloom?.resolution.set(W / 2, H / 2);
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const sr = stage.getBoundingClientRect(), Z = 10, vh = 2 * Z * Math.tan(THREE.MathUtils.degToRad(15)), vw = vh * aspect;
    base = { x: ((sr.left - r.left + sr.width / 2) / W - 0.5) * vw, y: (0.5 - (sr.top - r.top + sr.height / 2) / H) * vh, s: Math.min((sr.width / W) * vw, (sr.height / H) * vh) / 3.0 };
  };
  layout();
  const ro = new ResizeObserver(layout); ro.observe(canvas); ro.observe(stage);
  const ease = (x) => 1 - Math.pow(1 - x, 3), sm = THREE.MathUtils.smoothstep;
  const pose = (now) => {
    const k = ease(Math.min(1, S.intro));
    gem.position.y = (1 - k) * 2.2; gem.rotation.y = (1 - k) * 3 + now * 0.00006;
    prongs.scale.set(1, Math.max(0.001, Math.min(1, S.intro * 1.5 - 0.3)), 1);
    setPave(S.intro);
    const p = S.scroll;
    // camera: dolly in to a macro of the stone, orbit, then pull back
    const din = sm(p, 0.0, 0.55), dout = sm(p, 0.62, 1.0);
    const target = new THREE.Vector3(0, 0, 0);
    const macro = new THREE.Vector3(base.x, base.y + (GY - 0.32) * base.s, 0);
    const look = target.clone().lerp(macro, din * (1 - dout));
    const dist = THREE.MathUtils.lerp(10, 3.1 + (mobile ? 0.6 : 0), din) + dout * 4.5;
    const orb = din * 1.05 - dout * 1.6 + S.px * 0.25, el = din * 0.32 - dout * 0.12 + S.py * 0.12;
    camera.position.set(look.x + Math.sin(orb) * dist * Math.cos(el), look.y + Math.sin(el) * dist, Math.cos(orb) * dist * Math.cos(el));
    camera.lookAt(look);
    ring.position.set(base.x, base.y, 0); ring.scale.setScalar(base.s);
    ring.rotation.set(0.38, -0.55 + S.spin, 0.06);
    loose.forEach((m, i) => { const a = now * 0.00025 * (i ? -1.3 : 1) + i * 2.6, r = (i ? 1.9 : 1.6) * base.s; m.position.set(base.x + Math.cos(a) * r, base.y + (i ? -0.9 : 0.95) * base.s + Math.sin(now * 0.0007 + i) * 0.12 * base.s, Math.sin(a) * r * 0.5 - 0.8 * base.s); m.rotation.set(now * 0.0004 + i, now * 0.0006, 0.3); m.visible = !poster; m.scale.setScalar((i ? 0.12 : 0.17) * base.s * ease(Math.min(1, Math.max(0, S.intro * 1.4 - 0.4)))); });
    ring.updateMatrixWorld(true);
    gLocal.forEach((v, i) => { tmp.copy(v); inner.localToWorld(tmp); gp.set([tmp.x, tmp.y, tmp.z], i * 3); });
    loose.forEach((m, i) => gp.set([m.position.x, m.position.y + 0.08 * base.s, m.position.z], (5 + i) * 3));
    gGeo.attributes.position.needsUpdate = true; glints.material.uniforms.sz.value = base.s;
  };

  let raf = 0, last = performance.now(), running = false, first = true, dead = false, acc = 0, nf = 0;
  const frame = (now) => {
    raf = 0; if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduced && !poster) S.spin += dt * 0.28;
    S.px += (S.tx - S.px) * 0.05; S.py += (S.ty - S.py) * 0.05;
    diamond.uniforms.t.value = now / 1000; glints.material.uniforms.t.value = now / 1000;
    pose(now);
    if (composer) composer.render(); else renderer.render(scene, camera);
    if (first) { first = false; onFirstFrame?.(); }
    // adaptive DPR
    if (!poster && !reduced) { acc += dt; nf++; if (nf === 40) { const avg = acc / nf; if (avg > 0.024 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); renderer.setPixelRatio(dpr); layout(); } else if (avg < 0.0125 && dpr < MAXDPR) { dpr = Math.min(MAXDPR, dpr + 0.15); renderer.setPixelRatio(dpr); layout(); } glints.material.uniforms.pr.value = dpr; acc = 0; nf = 0; } }
    if (running && !reduced) raf = requestAnimationFrame(frame);
  };
  pose(performance.now());
  try { await renderer.compileAsync(scene, camera); } catch {}
  const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); running = false; dead = true; onLost?.(); }, { once: true });
  if (!poster && !mobile) addEventListener("pointermove", (e) => { S.tx = e.clientX / innerWidth - 0.5; S.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  return {
    S, kick, layout,
    start() { if (running) return; running = true; last = performance.now(); kick(); },
    stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
    setScroll(v) { S.scroll = v; kick(); },
    dispose() { dead = true; ro.disconnect(); renderer.dispose(); pmrem.dispose(); cubeRT.dispose(); },
  };
}
