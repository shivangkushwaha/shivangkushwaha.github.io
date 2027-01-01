// Grain art: every visual on the page is a sheet of fine threads made of light grains, folded into a different form.
// One offscreen WebGL2 context draws each visible slot and copies it into that slot's 2D canvas.
import { _ as runtime } from './index-DBOV3ng0.js';
const { jsx } = runtime();

// Aurora palette: each form blends one pair.
const MINT = ['#12c9a0', '#a5f5dc'], SKY = ['#3aa0ff', '#8ff0e0'], VIOLET = ['#7a5cff', '#8ff0e0'], LIME = ['#1fd18a', '#d9ffb0'];
// m: 0 ribbon, 1 twisted ring, 2 sphere, 3 dunes, 4 double helix, 5 layers. p: twist, wave, width, phase. r: yaw, pitch, scale, lift.
const S = (m, p, c, r = [0, 0, 1, 0]) => ({ m, p, c, r });
const FORMS = {
  agents: S(2, [0, .13, 0, 0], MINT, [.3, .3, 1, 0]),
  rag: S(5, [0, .11, 0, .6], SKY, [.5, .5, .95, 0]),
  llms: S(4, [1.5, .36, .2, 0], VIOLET, [.2, .25, 1, 0]),
  memory: S(1, [3, 0, .3, 0], VIOLET, [.35, .7, 1.05, 0]),
  backend: S(0, [1.6, .22, .5, 1.2], LIME, [0, .2, 1, 0]),
  databases: S(3, [0, .34, 0, 0], LIME, [.2, .5, 1, 0]),
  chain: S(4, [1.25, .42, .24, 1], SKY, [.25, .3, 1, 0]),
  aether: S(0, [1.9, .2, .72, .4], MINT, [0, .15, 1, 0]),
  ruv: S(1, [4, 0, .34, 0], VIOLET, [.5, .75, 1.12, 0]),
  rawi: S(5, [0, .15, 0, 0], LIME, [.6, .5, 1, 0]),
  freightflow: S(0, [1.3, .3, .55, 2.4], SKY, [0, .2, 1, 0]),
  soul: S(2, [0, .2, 0, 0], VIOLET, [.2, .4, 1.02, 0]),
  superone: S(4, [1.7, .44, .24, .5], SKY, [.3, .3, 1, 0]),
  qinsights: S(3, [0, .4, 0, 1.5], LIME, [.35, .6, 1, 0]),
  optiml: S(0, [2.6, .16, .6, 4.1], MINT, [0, .1, 1, 0]),
  hero: S(0, [1.45, .2, .8, 5.35], MINT, [0, .12, 1, 0]),
  finale: S(3, [0, .26, 0, .4], MINT, [.1, .5, 1, -.3]),
};
const career = n => S(1, [2 + n % 3, 0, .15 + n * .02, n * .9], [MINT, SKY, VIOLET, LIME][n % 4], [n % 2 ? .28 : -.28, .3, 1.2, 0]);
// In the hero, topic forms sit a little smaller and lower so they clear the buttons above.
const TOPICS = Object.fromEntries(['agents', 'rag', 'llms', 'memory', 'backend', 'databases'].map(k => { const o = FORMS[k], r = [...o.r]; if (o.m % 3) { r[2] *= .74; r[3] = -.14; } return [k, { ...o, r }]; }));
const pick = (kind, s) => kind === 'hero' ? TOPICS[s.selected] || FORMS.hero : kind === 'career' ? career(s.active || 0) : FORMS[kind === 'finale' ? kind : s.id] || FORMS.hero;

const VERT = `#version 300 es
precision highp float;
uniform float T,A,K,IN,PX,AL,LIGHT; uniform vec2 GRID,PT; uniform float PS,TH;
uniform int MA,MB; uniform vec4 PA,PB,RA,RB; uniform vec3 A1,A2,B1,B2;
out vec4 col;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 form(int m,vec4 p,vec2 q){
  float u=q.x,v=q.y-.5,s=u*6.2832,t=T;
  if(m==0){
    float f=p.x*s*.5+p.w+.6*sin(s*.7+t*.32)+t*.1, w=p.z*(.72+.34*sin(s*.9+p.w*2.+t*.22)), r=v*2.*w;
    return vec3((u-.5)*2.5*A+r*.3*sin(f),p.y*sin(s*.8+p.w+t*.24)+r*cos(f)+.022*sin(r*11.+s*3.+t*.8),r*sin(f));
  }
  if(m==1){
    float f=s*p.x*.5+p.w+t*.22, R=.62+.05*sin(s*3.+t*.5), r=v*2.*p.z;
    return vec3((R+r*cos(f))*cos(s),(R+r*cos(f))*sin(s),r*sin(f)+.05*sin(s*2.+t*.6));
  }
  if(m==2){
    float y=1.-2.*q.y, k=sqrt(max(0.,1.-y*y)); vec3 n=vec3(k*cos(s),y,k*sin(s));
    float d=sin(n.x*4.+t*.6)*sin(n.y*5.-t*.45)+.6*sin(n.z*6.+n.x*3.+t*.5);
    return n*(.7+p.y*d);
  }
  if(m==3){
    float x=(u-.5)*3.1*max(A,1.),z=v*2.9;
    return vec3(x,p.y*(.6*sin(x*1.5+p.w+t*.35)+.5*sin(z*2.6+x*.9-t*.42)+.25*sin(x*3.1-z*2.+t*.5)),z);
  }
  if(m==4){
    float k=step(.5,u),a=fract(u*2.),L=min(A,1.9)*2.,f=a*6.2832*p.x+k*3.1416+p.w+t*.3, r=p.y+v*p.z;
    return vec3((a-.5)*L+v*.1,r*cos(f),r*sin(f)+v*p.z*.5);
  }
  float n=floor(q.y*5.),g=fract(q.y*5.)-.5,x=(u-.5)*1.75;
  return vec3(x,(n-2.)*.25+p.y*(sin(x*3.+n*.9+t*.5+p.w)*.5+.5*sin(g*4.+x*2.-t*.4)),g*1.3);
}
vec3 view(vec3 p,vec4 r){ p.yz=rot(r.y)*p.yz; p.xz=rot(r.x+.12*sin(T*.13))*p.xz; p*=r.z; p.y+=r.w; return p; }
void main(){
  float id=float(gl_VertexID),c=mod(id,GRID.x),l=floor(id/GRID.x),h1=h(id+1.),h2=h(id*1.7+9.),h3=h(id*2.3+4.);
  vec2 q=(vec2(c,l)+vec2(h1,mix(h2,.5,TH)))/GRID; // TH=1 lines grains up into threads
  float k=smoothstep(0.,1.,clamp(K*1.6-h3*.6,0.,1.)), e=smoothstep(0.,1.,clamp(IN*1.7-h2*.7,0.,1.));
  vec3 p=mix(view(form(MA,PA,q),RA),view(form(MB,PB,q),RB),k);
  vec3 j=vec3(h1,h2,h3)-.5;
  p+=j*sin(k*3.1416)*.55+j*(1.-e)*1.6;
  float dust=step(.985,h3); p=mix(p,j*vec3(2.6*A,2.3,1.)+.03*sin(T*.3+h1*40.),dust);
  float z=1./(1.3-p.z*.42); vec2 o=p.xy*z*1.28;
  vec2 d=o-PT; float f=PS*exp(-dot(d,d)*9.);
  o+=f*(normalize(d+1e-4)*.16+vec2(-d.y,d.x)*.5+j.xy*.2);
  gl_Position=vec4(o.x/A,o.y,0,1);
  gl_PointSize=PX*(.8+h1*h1*1.3)*z*1.15*(1.+f);
  float mixc=clamp(q.x*.65+.35*sin(q.y*6.+T*.3)+.2*(h2-.5),0.,1.);
  vec3 C=mix(mix(A1,A2,mixc),mix(B1,B2,mixc),k);
  C=mix(C,vec3(1),LIGHT>.5?0.:.12+.2*h1*h1);
  if(LIGHT>.5) C*=.62;
  float near=clamp(.62+p.z*.55,.16,1.15);
  col=vec4(C,AL*near*e*(1.+f*1.2)*(dust>.5?.8:1.));
}`;
const FRAG = `#version 300 es
precision mediump float; in vec4 col; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5); float a=col.a*smoothstep(.5,.18,d); o=vec4(col.rgb*a,a); }`;

const still = matchMedia('(prefers-reduced-motion: reduce)'), doc = document.documentElement;
const small = matchMedia('(pointer: coarse)').matches || innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4;
const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
const slots = new Map();
let gl, U = {}, soft = false, raf = 0, last = 0, px = -1e4, py = 0;

function start() {
  const c = document.createElement('canvas');
  gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl) return gl = null;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  soft = /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  const P = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(P, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('grain shader', gl.getShaderInfoLog(s));
  }
  gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return gl = null;
  gl.useProgram(P); gl.bindVertexArray(gl.createVertexArray()); gl.enable(gl.BLEND);
  U = new Proxy({}, { get: (o, k) => k in o ? o[k] : o[k] = gl.getUniformLocation(P, k) });
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; gl = null; });
  c.addEventListener('webglcontextrestored', () => { start(); wake(); });
}

function draw(s, dt) {
  const d = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75), w = Math.round(s.el.clientWidth * d), h = Math.round(s.el.clientHeight * d);
  if (!w || !h) return;
  if (s.el.width !== w || s.el.height !== h) { s.el.width = w; s.el.height = h; }
  const c = gl.canvas, calm = still.matches;
  // The shared buffer only ever grows, so mixed slot sizes do not reallocate it every frame.
  if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  s.t += dt; s.in = calm ? 1 : Math.min(1, s.in + dt / 1.8); s.k = calm ? 1 : Math.min(1, s.k + dt / 1.5);
  const b = s.el.getBoundingClientRect(), A = w / h, mx = (px - b.left) / b.width, my = (py - b.top) / b.height;
  const over = !calm && mx > 0 && mx < 1 && my > 0 && my < 1;
  if (over) { const g = s.ps < .02 ? 1 : Math.min(1, dt * 9); s.mx += ((mx * 2 - 1) * A - s.mx) * g; s.my += (1 - my * 2 - s.my) * g; }
  s.ps += ((over ? 1 : 0) - s.ps) * Math.min(1, dt * 5);
  const light = doc.dataset.theme === 'light', big = s.kind === 'hero' || s.kind === 'finale', f = soft ? .35 : small ? .5 : 1;
  // Grain count follows the slot's area, so wide cards are as dense as small ones.
  const n = Math.max(26e3, Math.min(big ? 11e4 : 9e4, w * h / d / d * .125)) * f, rows = big ? 46 : 35, cols = Math.round(n / rows);
  gl.uniform1f(U.TH, 1); gl.viewport(0, 0, w, h); gl.scissor(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.blendFunc(gl.ONE, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
  gl.uniform1f(U.T, s.t); gl.uniform1f(U.A, A); gl.uniform1f(U.K, s.k); gl.uniform1f(U.IN, s.in); gl.uniform1f(U.PX, d * (big ? 1.7 : 1.5));
  gl.uniform1f(U.AL, (light ? .5 : .5) / Math.sqrt(f)); gl.uniform1f(U.LIGHT, light ? 1 : 0); gl.uniform2f(U.GRID, cols, rows);
  gl.uniform2f(U.PT, s.mx, s.my); gl.uniform1f(U.PS, s.ps);
  const a = s.a, z = s.b;
  gl.uniform1i(U.MA, a.m); gl.uniform1i(U.MB, z.m); gl.uniform4fv(U.PA, a.p); gl.uniform4fv(U.PB, z.p);
  const fit = r => { const v = [...r]; v[2] *= Math.min(1, A * 1.02); return v; };
  gl.uniform4fv(U.RA, a.m % 3 ? fit(a.r) : a.r); gl.uniform4fv(U.RB, z.m % 3 ? fit(z.r) : z.m === 2 ? fit(z.r) : z.r);
  gl.uniform3fv(U.A1, rgb(a.c[0])); gl.uniform3fv(U.A2, rgb(a.c[1])); gl.uniform3fv(U.B1, rgb(z.c[0])); gl.uniform3fv(U.B2, rgb(z.c[1]));
  gl.drawArrays(gl.POINTS, 0, cols * rows);
  // Second pass: fewer, much larger, very faint grains give the sheet its silky glow.
  const gr = Math.round(Math.sqrt(n / 3.2) * .36), gc = Math.round(n * .15 / gr);
  gl.uniform1f(U.TH, 0);
  gl.uniform2f(U.GRID, gc, gr); gl.uniform1f(U.PX, d * (big ? 15 : 10)); gl.uniform1f(U.AL, light ? .022 : .036);
  gl.drawArrays(gl.POINTS, 0, gc * gr);
  s.g.clearRect(0, 0, w, h); s.g.drawImage(c, 0, c.height - h, w, h, 0, 0, w, h);
}

function frame(t) {
  raf = 0;
  if (!gl) return;
  const min = soft ? 120 : small ? 30 : 0, dt = Math.min((t - last) / 1000, .05);
  if (t - last >= min) {
    last = t;
    for (const [el, s] of slots) { if (!el.isConnected) { seen.unobserve(el); sized.unobserve(el); slots.delete(el); } else if (s.on) draw(s, dt); }
  }
  if (!still.matches && !document.hidden && [...slots.values()].some(s => s.on)) raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
const seen = new IntersectionObserver(l => { for (const e of l) { const s = slots.get(e.target); if (s) s.on = e.isIntersecting; } wake(); }, { rootMargin: '8%' });
const sized = new ResizeObserver(wake);
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') px = -1e4; }, { passive: true });
addEventListener('pointercancel', () => { px = -1e4; }, { passive: true });
new MutationObserver(wake).observe(doc, { attributeFilter: ['data-theme'] });
document.addEventListener('visibilitychange', wake); still.addEventListener('change', wake);

function place(el, kind, scene) {
  if (gl === undefined) start();
  const next = pick(kind, scene);
  let s = slots.get(el);
  if (!s) {
    s = { el, kind, g: el.getContext('2d'), a: next, b: next, k: 1, in: 0, t: Math.random() * 20, on: false, mx: 0, my: 0, ps: 0 };
    if (kind === 'hero' || kind === 'finale') s.t = 0;
    slots.set(el, s); seen.observe(el); sized.observe(el);
  } else if (kind === 'career' ? next.p[3] !== s.b.p[3] : next !== s.b) { s.a = s.k > .5 ? s.b : s.a; s.b = next; s.k = 0; }
  wake();
}
export default function Grain({ kind, scene }) {
  if (kind === 'lab') return null;
  return jsx('canvas', { className: `grain grain-${kind}`, ref: el => { if (el) place(el, kind, scene); } });
}
