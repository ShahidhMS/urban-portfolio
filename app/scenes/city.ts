import * as THREE from "three";
import { clamp, lerp, ramp } from "../lib/motion";

/**
 * The hero city. Every building is one instance of a unit box; the shader draws
 * windows and edges at street level and land-use colours in plan view.
 */

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const canalX = (z: number) => 13 * Math.sin(z * 0.045 + 0.6) + z * 0.12 + 3;
const railX = (z: number) => -24 - z * 0.34;

// Land use: 0 residential, 1 commercial, 2 green, 3 civic
const PALETTE = {
  dark: { zones: ["#FB923C", "#3B82F6", "#2DD4BF", "#CBD5E1"], base: "#101A2E", edge: "#2DD4BF", win: "#FFC48A", win2: "#8FEFE1", ground: "#0D1424", street: "#24344F", water: "#1D4E89", rail: "#F8FAFC" },
  light: { zones: ["#F98A25", "#1E78E8", "#12B5A0", "#EAF1F8"], base: "#5E8FCB", edge: "#F4FAFF", win: "#1B4A86", win2: "#FFF3D6", ground: "#B4CBE3", street: "#EEF4FA", water: "#2B7FD0", rail: "#14335C" },
};

const NOISE = /* glsl */ `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
const FADE = /* glsl */ `uniform float uLight; float fade(float d){return 1.0-smoothstep(uFar*mix(0.35,0.55,uLight),uFar,d);}`;

export interface City {
  setProgress(p: number): void;
  setTheme(dark: boolean): void;
  setPointer(x: number, y: number): void;
  setActive(on: boolean): void;
  /** Starts the buildings growing. */
  launch(): void;
  dispose(): void;
}

export function createCity(canvas: HTMLCanvasElement, opts: { dark: boolean; still: boolean; small: boolean }): City {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !opts.small, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.small ? 1.5 : 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 260);

  const col = () => ({ value: new THREE.Color() });
  const shared = {
    uTime: { value: 0 }, uGrow: { value: opts.still ? 1 : 0 }, uPlan: { value: 0 }, uFar: { value: 92 },
    uBase: col(), uEdge: col(), uWin: col(), uWin2: col(), uGround: col(), uStreet: col(), uWater: col(), uRail: col(),
    uZones: { value: [0, 1, 2, 3].map(() => new THREE.Color()) }, uLight: { value: 0 },
  };

  // ---------- buildings ----------
  const N = opts.small ? 13 : 17;
  const CELL = 4;
  const lot: number[] = [], size: number[] = [], meta: number[] = [];
  for (let i = -N; i <= N; i++)
    for (let j = -N; j <= N; j++) {
      const cx = i * CELL, cz = j * CELL;
      if (Math.abs(cx - canalX(cz)) < 4.4 || Math.abs(cx - railX(cz)) < 2.4) continue;
      const r = hash(i, j);
      // two centres, left and right of the portrait
      const core = Math.exp(-((cx + 17) ** 2 + (cz + 8) ** 2) / 190) + Math.exp(-((cx - 21) ** 2 + (cz + 4) ** 2) / 230);
      const nearWater = Math.abs(cx - canalX(cz)) < 8.5;
      const zone = nearWater && r > 0.35 ? 2 : core > 0.42 ? 1 : r > 0.93 ? 3 : r < 0.08 ? 2 : 0;
      if (zone === 2) {
        lot.push(cx, cz); size.push(3.2, 0.14, 3.2); meta.push(2, r);
        continue;
      }
      const split = zone === 1 ? (r > 0.5 ? 1 : 2) : 2;
      const w = (3.2 - (split - 1) * 0.3) / split;
      for (let a = 0; a < split; a++)
        for (let b = 0; b < split; b++) {
          const q = hash(i * 7 + a, j * 13 + b);
          const h = zone === 1 ? 2.5 + core * 13 * (0.35 + q * 0.9) : zone === 3 ? 2.2 + q * 2 : 0.7 + q * 1.7;
          lot.push(cx - 1.6 + w / 2 + a * (w + 0.3), cz - 1.6 + w / 2 + b * (w + 0.3));
          size.push(w, h, w);
          meta.push(zone, q);
        }
    }
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = box.index;
  geo.setAttribute("position", box.getAttribute("position"));
  geo.setAttribute("normal", box.getAttribute("normal"));
  geo.setAttribute("aLot", new THREE.InstancedBufferAttribute(new Float32Array(lot), 2));
  geo.setAttribute("aSize", new THREE.InstancedBufferAttribute(new Float32Array(size), 3));
  geo.setAttribute("aMeta", new THREE.InstancedBufferAttribute(new Float32Array(meta), 2));
  geo.instanceCount = lot.length / 2;
  const buildings = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: shared, transparent: true,
    vertexShader: /* glsl */ `
      attribute vec2 aLot; attribute vec3 aSize; attribute vec2 aMeta;
      uniform float uGrow,uPlan; varying vec3 vL,vN,vS; varying vec2 vM; varying float vD;
      void main(){
        float delay=length(aLot)/95.0;
        float g=clamp((uGrow*1.7-delay-aMeta.y*.12)/.55,0.,1.); g=1.-pow(1.-g,3.);
        vec3 s=aSize; s.y=max(.03,s.y*g*mix(1.,.28,uPlan));
        vec3 p=position*s; vL=p; vS=s; vN=normal; vM=aMeta;
        vec4 mv=viewMatrix*vec4(p+vec3(aLot.x,0.,aLot.y),1.); vD=-mv.z;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase,uEdge,uWin,uWin2,uZones[4]; uniform float uTime,uPlan,uFar;
      varying vec3 vL,vN,vS; varying vec2 vM; varying float vD; ${NOISE} ${FADE}
      void main(){
        vec3 zone = vM.x<.5?uZones[0]:vM.x<1.5?uZones[1]:vM.x<2.5?uZones[2]:uZones[3];
        bool top=vN.y>.5; vec3 c;
        // daylight: each building carries its land-use colour from the start
        vec3 base=mix(uBase,mix(zone,vec3(.62,.86,1.)*mix(vec3(1.),zone,.35),.05+.22*vM.y),uLight);
        if(top){
          vec2 e=min(vL.xz+vS.xz*.5,vS.xz*.5-vL.xz); float d=min(e.x,e.y);
          float line=1.-smoothstep(.02,.09+vD*.0011,d);
          vec3 plan=mix(zone,mix(uBase,vec3(1.),uLight),(.16+vM.y*.34)*mix(1.,.3,uLight));
          c=mix(base*mix(1.35,1.16,uLight),plan,max(uPlan,vM.x>1.5&&vM.x<2.5?.5:0.));
          c=mix(c,mix(uEdge,zone,.35),line*mix(.75,.45,uPlan));
        } else {
          float along=abs(vN.x)>.5?vL.z:vL.x; float w=abs(vN.x)>.5?vS.z:vS.x;
          float shade=abs(vN.x)>.5?.72:1.;
          c=base*shade*mix(1.,mix(.72,1.12,clamp(vL.y/9.,0.,1.)),uLight);
          vec2 g=vec2((along+w*.5)/.36,vL.y/.44); vec2 id=floor(g),f=fract(g);
          float win=step(.2,f.x)*step(f.x,.78)*step(.26,f.y)*step(f.y,.78);
          float r=h21(id+vM.y*97.+vec2(vN.x*7.,vN.z*3.));
          float lit=step(mix(.58,.3,uLight),r)*(.72+.28*sin(uTime*.7+r*60.));
          float detail=1.-smoothstep(38.,78.,vD);
          c=mix(c,mix(uWin,uWin2,step(mix(.86,.7,uLight),r)),win*lit*detail*mix(.9,.62,uLight)*(1.-uPlan)*step(.6,vS.y));
          float ed=min(along+w*.5,w*.5-along);
          c=mix(c,uEdge,(1.-smoothstep(.0,.045+vD*.0006,ed))*.28);
          c=mix(c,zone*mix(.55,.62,uLight),uPlan*.8);
        }
        gl_FragColor=vec4(c,fade(vD)); if(gl_FragColor.a<.01)discard;
        #include <colorspace_fragment>
      }`,
  }));
  buildings.frustumCulled = false;

  // ---------- ground with streets ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vW; varying float vD; void main(){vW=position;vec4 mv=viewMatrix*vec4(position,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: /* glsl */ `uniform vec3 uGround,uStreet; uniform float uFar; varying vec3 vW; varying float vD; ${FADE}
      void main(){ vec2 g=abs(fract(vW.xz/4.+.5)-.5)*4.; float s=step(1.68,max(g.x,g.y));
        vec2 m=abs(fract(vW.xz/16.+.125)-.5)*16.; float big=step(7.75,max(m.x,m.y));
        vec3 c=mix(uGround,uStreet,s*.75+big*.25); gl_FragColor=vec4(c,fade(vD));
        #include <colorspace_fragment>
      }`,
  }));
  ground.renderOrder = -2;

  // ---------- canal and railway ribbons ----------
  const ribbon = (fx: (z: number) => number, half: number, y: number) => {
    const p: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let k = 0; k <= 120; k++) {
      const z = -84 + k * 1.4;
      p.push(fx(z) - half, y, z, fx(z) + half, y, z); uv.push(0, z, 1, z);
      if (k) { const o = k * 2; idx.push(o - 2, o, o - 1, o - 1, o, o + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  };
  const strip = (g: THREE.BufferGeometry, body: string) => {
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: shared, transparent: true, side: THREE.DoubleSide, depthWrite: false,
      vertexShader: `varying vec2 vU; varying float vD; void main(){vU=uv;vec4 mv=viewMatrix*vec4(position,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform vec3 uWater,uRail,uEdge,uGround; uniform float uTime,uFar,uPlan; varying vec2 vU; varying float vD; ${FADE} void main(){ vec3 c; float a=1.; ${body} gl_FragColor=vec4(c,a*fade(vD));
        #include <colorspace_fragment>
      }`,
    }));
    m.renderOrder = -1; m.frustumCulled = false;
    return m;
  };
  const canal = strip(ribbon(canalX, 2.5, 0.03), `float w=sin(vU.y*1.7+uTime*.9+sin(vU.x*9.)*1.2); c=uWater*(1.+.16*w); c=mix(c,uEdge,.35*(1.-smoothstep(.0,.07,min(vU.x,1.-vU.x))));`);
  const rail = strip(ribbon(railX, 0.85, 0.05), `float r=step(.3,abs(vU.x-.5))*step(abs(vU.x-.5),.42); float t=step(.55,fract(vU.y*1.1)); c=mix(uGround,uRail,max(r,t*.45*step(abs(vU.x-.5),.46))*mix(.55,.95,uPlan));`);

  // ---------- traffic ----------
  const T = opts.small ? 260 : 620;
  const tp = new Float32Array(T * 4), tc = new Float32Array(T);
  for (let k = 0; k < T; k++) {
    const lane = (Math.floor(hash(k, 3) * (2 * N)) - N) * CELL + 2;
    const dir = hash(k, 5) > 0.5 ? 1 : -1;
    tp.set([hash(k, 9) > 0.5 ? 1 : 0, lane + dir * 0.17, dir * (2.2 + hash(k, 11) * 2.6), hash(k, 13) * 136], k * 4);
    tc[k] = dir > 0 ? 1 : 0;
  }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(T * 3), 3));
  tg.setAttribute("aT", new THREE.BufferAttribute(tp, 4));
  tg.setAttribute("aC", new THREE.BufferAttribute(tc, 1));
  const traffic = new THREE.Points(tg, new THREE.ShaderMaterial({
    uniforms: { ...shared, uPx: { value: renderer.getPixelRatio() } }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `attribute vec4 aT; attribute float aC; uniform float uTime,uGrow,uPx; varying float vC,vD;
      void main(){ float s=mod(aT.w+uTime*aT.z,136.)-68.; vec3 p=aT.x>.5?vec3(s,.16,aT.y):vec3(aT.y,.16,s);
        vec4 mv=viewMatrix*vec4(p,1.); vD=-mv.z; vC=aC; gl_Position=projectionMatrix*mv; gl_PointSize=uPx*uGrow*clamp(260./vD,2.2,9.); }`,
    fragmentShader: /* glsl */ `uniform vec3 uZones[4]; uniform float uFar; varying float vC,vD; ${FADE}
      void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.1,d); vec3 c=vC>.5?uZones[0]:uZones[2]; gl_FragColor=vec4(mix(c,vec3(1.),.35*a),a*fade(vD));
        #include <colorspace_fragment>
      }`,
  }));
  traffic.frustumCulled = false;
  scene.add(ground, canal, rail, buildings, traffic);

  // ---------- state ----------
  const setTheme = (dark: boolean) => {
    const p = dark ? PALETTE.dark : PALETTE.light;
    shared.uBase.value.set(p.base); shared.uEdge.value.set(p.edge); shared.uWin.value.set(p.win); shared.uWin2.value.set(p.win2);
    shared.uGround.value.set(p.ground); shared.uStreet.value.set(p.street); shared.uWater.value.set(p.water); shared.uRail.value.set(p.rail);
    shared.uZones.value.forEach((c, i) => c.set(p.zones[i]));
    shared.uLight.value = dark ? 0 : 1;
    dirty = true;
  };
  let target = 0, prog = 0, mx = 0, my = 0, px = 0, py = 0, raf = 0, active = false, dirty = true, last = 0, start = 0, launched = false;

  const place = () => {
    const lift = ramp(prog, 0.12, 0.78);
    const el = lerp(0.2, Math.PI / 2 - 0.002, lift) + (1 - lift) * py * 0.02;
    const az = lerp(0.16, 0, lift) + px * 0.05 * (1 - lift * 0.6);
    const portrait = camera.aspect < 0.8;
    const r = lerp(portrait ? 46 : 42, portrait ? 92 : 74, lift);
    const ty = lerp(7.5, 0, lift);
    camera.position.set(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r + ty, Math.cos(az) * Math.cos(el) * r);
    camera.up.set(0, 1, 0);
    camera.lookAt(0, ty, 0);
    shared.uPlan.value = ramp(prog, 0.34, 0.72);
    shared.uFar.value = lerp(92, 190, lift);
  };
  const frame = (t: number) => {
    raf = active ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    if (!start && launched) start = t;
    if (!opts.still) {
      shared.uTime.value += dt;
      shared.uGrow.value = start ? clamp((t - start) / 2400) : 0;
    }
    const k = 1 - Math.exp(-dt * 9);
    const moved = Math.abs(target - prog) > 1e-4;
    prog = opts.still ? target : lerp(prog, target, k);
    px = lerp(px, mx, k * 0.5); py = lerp(py, my, k * 0.5);
    if (opts.still && !dirty && !moved) return;
    dirty = false;
    place();
    renderer.render(scene, camera);
  };
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  setTheme(opts.dark);

  return {
    setProgress: (p) => { target = p; },
    setTheme,
    setPointer: (x, y) => { if (!opts.still) { mx = x; my = y; } },
    launch: () => { launched = true; },
    setActive: (on) => {
      if (on === active) return;
      active = on;
      if (on) { last = 0; raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
    },
    dispose: () => {
      active = false; cancelAnimationFrame(raf); ro.disconnect();
      scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
      box.dispose(); renderer.dispose();
    },
  };
}
