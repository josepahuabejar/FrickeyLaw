import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import bake from './bake.json';

const NAVY = new THREE.Color('#14235a'), ORANGE = new THREE.Color('#f06200');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function stoneTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = 150 + Math.random() * 70; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); return t;
}
function wordTexture(word, w, h) {
  const c = document.createElement('canvas'); c.width = 1536; c.height = Math.round(1536 * h / w);
  const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '10px';
  let s = 210; x.font = `700 ${s}px "Besley Variable"`;
  s = Math.min(s, s * 1290 / x.measureText(word).width); x.font = `700 ${s}px "Besley Variable"`;
  const cx = c.width / 2, cy = c.height / 2 + s * .04;
  x.fillStyle = 'rgba(0,0,0,.45)'; x.fillText(word, cx, cy - 5);
  x.fillStyle = 'rgba(255,255,255,.28)'; x.fillText(word, cx, cy + 4);
  x.fillStyle = '#eef2fb'; x.fillText(word, cx, cy);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const ES = { 'THE STOP': 'LA PARADA', 'THE ARREST': 'EL ARRESTO', 'THE SEARCH': 'EL CATEO', 'THE EVIDENCE': 'LA PRUEBA', 'THE MACHINE': 'LA MÁQUINA', 'THE CLOCK': 'EL RELOJ' };

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .5;
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 80);

  const sun = new THREE.DirectionalLight('#fff1e0', 2.5); sun.position.set(-5, 10, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 3; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -11, right: 7, top: 9, bottom: -5, near: 1, far: 32 });
  const rim = new THREE.DirectionalLight('#a9c0ff', 1.6); rim.position.set(7, 4, -6);
  scene.add(sun, rim);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: '#0a1536', opacity: .3 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const rough = stoneTexture();
  const meshes = bake.blocks.map((b, i) => {
    const g = new RoundedBoxGeometry(b.s[0] - .012, b.s[1] - .012, b.s[2], 3, .022);
    const base = NAVY.clone().offsetHSL(0, 0, ((i * 37) % 7 - 3) * .006);
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: base, roughness: .72, roughnessMap: rough, bumpMap: rough, bumpScale: .5, clearcoat: .35, clearcoatRoughness: .38 }));
    m.castShadow = m.receiveShadow = true; m.userData = { ...b, base, hot: 0 };
    if (b.n) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(b.s[0] - .1, b.s[1] - .08),
        new THREE.MeshStandardMaterial({ map: wordTexture(document.documentElement.lang === 'es' ? ES[b.n] : b.n, b.s[0] - .1, b.s[1] - .08), transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 }));
      p.position.z = b.s[2] / 2 + .002; p.receiveShadow = true; m.add(p);
    }
    scene.add(m); return m;
  });

  // state the page animates
  const st = { intro: 0, fall: 0, hot: [0, 0, 0, 0, 0, 0], cx: 5, cy: 1.35, cz: 11.4, tx: 0, ty: 2.62, ox: .215, oy: 0, mx: 0, my: 0 };
  const F = bake.frames, qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  let W = 1, H = 1, was; renderer.shadowMap.autoUpdate = false;

  function render() {
    const f = clamp(st.fall) * (F.length - 1), i0 = Math.floor(f), i1 = Math.min(F.length - 1, i0 + 1), k = f - i0;
    meshes.forEach((m, i) => {
      const a = F[i0], b = F[i1], o = i * 7, u = m.userData;
      m.position.set(a[o] + (b[o] - a[o]) * k, a[o + 1] + (b[o + 1] - a[o + 1]) * k, a[o + 2] + (b[o + 2] - a[o + 2]) * k);
      qa.set(a[o + 3], a[o + 4], a[o + 5], a[o + 6]).normalize(); qb.set(b[o + 3], b[o + 4], b[o + 5], b[o + 6]).normalize();
      m.quaternion.copy(qa.slerp(qb, k));
      const hot = u.n ? st.hot[u.c] : 0;
      m.material.color.lerpColors(u.base, ORANGE, hot);
      m.material.envMapIntensity = 1 - hot * .6; m.material.clearcoat = .35 * (1 - hot);
      if (u.n) m.position.z = Math.max(m.position.z, hot * (u.c === 0 ? .3 : .62));
      // assembly on load: each block drops into place
      const t = clamp((st.intro * 1.9 - i / meshes.length) / .9), e = 1 - Math.pow(1 - t, 3);
      m.position.y += (1 - e) * (5 + i * .25); m.position.z -= (1 - e) * 1.5; m.rotation.z += (1 - e) * (i % 2 ? .35 : -.35);
      m.visible = t > 0;
    });
    const narrow = W / H < .8;
    camera.fov = narrow ? 44 : W / H < 1.3 ? 38 : 32; camera.aspect = W / H;
    camera.position.set(st.cx + st.mx * .5, st.cy - st.my * .3, st.cz); camera.lookAt(st.tx, st.ty, 0);
    camera.setViewOffset(W, H, -W * (narrow ? 0 : st.ox), narrow ? H * st.oy : 0, W, H);
    const key = st.intro + '|' + st.fall + '|' + st.hot; if (key !== was) { was = key; renderer.shadowMap.needsUpdate = true; }   // shadows only when a block moves
    renderer.render(scene, camera);
  }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.setSize(W, H, false);
  }
  resize();
  return { st, render, resize, warm: () => renderer.compileAsync(scene, camera) };
}
