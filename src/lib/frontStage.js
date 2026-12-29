// In front of the hall: velvet curtains that open, and 3D foil balloon letters.
import { picture } from './hallRenderer'

const QUAD = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0,1);}`

const CURTAIN = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform vec2 res,mouse;uniform float t,open,light,gust,bulbs;uniform vec4 left,right;uniform vec3 tint;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float ease(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
// e = width at the top, width where it is gathered, width at the floor, height of the gather
float edge(float y,vec4 e){
 float k=min(y/e.w,1.),b=max(0.,(y-e.w)/(1.-e.w));
 float x=e.y+(e.x-e.y)*sqrt(max(0.,1.-k*k))+(e.z-e.y)*(1.-exp(-3.*b));
 float go=ease(open*1.4-.4*y);
 return mix(.503,x,go)+(sin(t*.9+y*4.)*.0022+sin(t*1.7+y*9.)*.001)*(.4+y)*(1.+gust*5.);
}
float folds(float s,float y,float n){
 float p=s*n*6.283+1.3*sin(y*2.6+s*4.)+1.6*n2(vec2(s*5.,y*1.6))+sin(t*.6+s*9.)*.16*y;
 return sin(p)*.62+sin(p*2.3+1.7)*.22+sin(p*.47+4.)*.34;
}
vec4 drape(vec2 q,vec4 e,float n,float side){
 float x=side>0.?q.x:1.-q.x,E=edge(q.y,e),d=(E-x)*res.x; // d = pixels inside the edge
 if(d<-70.)return vec4(0);
 if(d<0.)return vec4(0,0,0,.62*exp(d/22.)*smoothstep(-70.,-30.,d));
 vec2 m=(q-mouse)*vec2(res.x/res.y,1.);float near=exp(-dot(m,m)*26.);
 float s=x/E+near*.018*sin(t*2.6+q.y*7.)*(1.+gust*2.);
 float p=folds(s,q.y,n),ds=.35/n/6.283,dp=(folds(s+ds,q.y,n)-p)/(ds*n*6.283);
 vec3 N=normalize(vec3(-dp*side*1.15,.12,1.)),Lr=normalize(vec3(.62,.34,.7)),Lt=normalize(vec3(-.25,.8,.55));
 float ao=smoothstep(-1.15,.75,p),room=.55+.75*exp(-(E-x)*3.2);
 float df=max(0.,dot(N,Lr))*room+max(0.,dot(N,Lt))*.38*smoothstep(1.1,0.,q.y);
 float nap=.94+.12*n2(q*res*vec2(.9,.22));
 float sheen=pow(1.-N.z,1.6);
 vec3 c=tint*(.1+1.05*df*ao)*nap+(tint*1.5+vec3(.10,.05,.03))*sheen*.62*ao*room;
 c*=mix(.38,1.,light);
 c+=vec3(1.,.42,.14)*(1.-light)*exp(-(E-x)*4.5)*ao*.16*(.85+.15*sin(t*7.)*sin(t*3.1));
 // gold braid along the edge
 float g=smoothstep(12.,10.5,d)*smoothstep(1.,2.2,d);
 float tw=sin((q.y*res.y+d*1.6)*.55)*.5+.5,bar=sin((d-1.)/11.*3.14);
 vec3 gold=mix(vec3(.30,.13,.03),vec3(1.,.80,.42),bar*(.35+.65*tw))*mix(.55,1.,light);
 c=mix(c,gold,g);c*=1.-.45*smoothstep(26.,11.,d)*(1.-g)*step(10.5,d);
 float s1=smoothstep(0.,1.6,d),al=.62+.38*s1;return vec4(c*s1/al,al);
}
void main(){
 vec4 a=drape(v,left,left.y>.25?11.:5.,1.),b=drape(v,right,5.,-1.);
 vec4 c=vec4(a.rgb*a.a+b.rgb*b.a*(1.-a.a),a.a+b.a*(1.-a.a));
 // two swags of bulbs hanging across the top of the curtain
 if(bulbs>0.){float W=edge(.05,left);
  for(int k=0;k<2;k++){float K=float(k),n=17.-K*4.,sag=(.13+K*.10),y0=.085+K*.012;
   float u=v.x/W,i=floor(u*n+.5);vec3 gl=vec3(0);float wy=y0+sag*4.*clamp(u,0.,1.)*(1.-clamp(u,0.,1.))+sin(t*.8+u*6.)*.002;
   float wire=smoothstep(1.4,.4,abs(v.y-wy)*res.y)*step(u,1.)*.35;c.rgb=mix(c.rgb,vec3(.10,.03,.02),wire*c.a);
   for(float j=-1.;j<2.;j++){float I=i+j;if(I<0.||I>n)continue;float U=I/n;vec2 p=vec2(U*W,y0+sag*4.*U*(1.-U)+sin(t*.8+U*6.)*.002+.008);
    float r=length((v-p)*res),f=.68+.32*sin(t*(1.2+h(vec2(I,K))*2.)+I*2.4+K);
    gl+=(vec3(1.,.93,.74)*smoothstep(4.2,2.2,r)+vec3(1.,.62,.24)*(.55*exp(-r*r/60.)+.16*exp(-r*r/900.)))*f;}
   c.rgb+=gl*bulbs*c.a;}}
 o=c;}`

const LETTER_V = `#version 300 es
in vec3 a; // u, v, side
uniform sampler2D shape;uniform vec2 res;uniform vec3 at;uniform float size,puff,flat_;uniform mat3 rot;
out vec2 uv;out float side;
void main(){uv=a.xy;side=a.z;float hgt=flat_>.5?0.:texture(shape,uv).a;
 vec3 p=vec3((uv.x-.5)*size,(uv.y-.5)*size,a.z*hgt*size*.86*puff);
 p=rot*p;float k=1100./(1100.-p.z-at.z);vec2 s=at.xy+p.xy*k;
 gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,-p.z/2000.,1);}`

const LETTER_F = `#version 300 es
precision highp float;in vec2 uv;in float side;out vec4 o;
uniform sampler2D shape,cover,room;uniform mat3 rot;uniform float t,puff,light,flat_,seed,fade,shade;uniform vec3 metal,velvet;uniform vec2 where;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float box(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return smoothstep(b,-b,max(d.x,d.y));}
vec3 env(vec3 r){ // the hall as the foil sees it: lit curtain on the right, velvet on the left, carpet below
 vec2 p=r.xy/(1.+max(r.z,-.6)*.55);
 vec3 c=textureLod(room,vec2(.5+p.x*.46,.5+p.y*.46),5.).rgb;c=mix(vec3(dot(c,vec3(.33))),c,.6);c=c*c*2.3+.05;
 c=mix(c,velvet*.42,smoothstep(-.15,-.9,p.x)*.6);
 c+=(velvet*.6+vec3(.05,.03,.02))*smoothstep(.2,1.,p.y);
 c+=vec3(1.,.95,.85)*(2.3*box(p,vec2(-.34,-.56),vec2(.30,.10),.05)+1.25*box(p,vec2(.52,-.18),vec2(.09,.42),.06)+.7*box(p,vec2(-.72,.12),vec2(.035,.36),.04));
 vec2 g=p*13.;vec2 i=floor(g);float tw=step(.72,h(i+seed));c+=vec3(1.,.75,.4)*tw*exp(-dot(fract(g)-.5,fract(g)-.5)*26.)*(.6+.4*sin(t*2.+h(i)*20.))*.8;
 return c;}
void main(){
 if(flat_>.5){float s=0.;for(int i=0;i<16;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*.022;s+=texture(cover,uv+vec2(cos(a),sin(a))*r).r;}
  o=vec4(0,0,0,s/16.*shade*fade*puff);return;}
 float c=texture(cover,uv).r,w=max(fwidth(c),.02),al=smoothstep(.5-w,.5+w,c);if(al<.02)discard;
 vec4 k=texture(shape,uv);vec3 n=normalize(k.xyz+vec3(0,0,1e-4));
 // creases running in from the seam, the way foil balloons pucker
 vec2 grad=n.xy,tan_=vec2(-grad.y,grad.x)/max(length(grad),.05);float rim=smoothstep(.35,.98,length(grad));
 float cr=n2(vec2(dot(uv,tan_)*46.+seed*7.,dot(uv,grad)*5.))-.5,cr2=n2(uv*15.+seed)-.5,cr3=n2(vec2(dot(uv,tan_)*92.,seed))-.5;
 n.xy+=tan_*(cr*.55+cr3*.12)*rim+vec2(cr2,n2(uv*13.+seed+9.)-.5)*.17;
 n.xy*=mix(.35,1.,puff);n=normalize(n);n.z*=side;n=rot*n;
 vec3 r=reflect(vec3(0,0,-1),n);r.x+=where.x*.25;r.y+=where.y*.15;
 float fr=pow(1.-max(n.z,0.),4.);
 vec3 e=env(r);vec3 col=e*mix(metal,vec3(1.,.95,.85),fr*.6)+metal*vec3(.95,.80,.62)*.20;
 col*=mix(.55,1.,smoothstep(.02,.28,k.a))*mix(.42,1.,light);
 col+=vec3(1.,.45,.14)*(1.-light)*max(0.,n.x*.8+n.y*.5)*.55;
 float seam=smoothstep(.86,.5,c);col=mix(col,metal*.62*mix(.5,1.,light),seam*.55);
 col*=1.22;col=col/(1.+col*.30)*1.2;col=pow(col,vec3(.78));
 al*=fade;o=vec4(col*al,al);}`

const LINE_V = `#version 300 es
in vec3 a;uniform vec2 res;out float s;void main(){s=a.z;gl_Position=vec4(a.x/res.x*2.-1.,1.-a.y/res.y*2.,0,1);}`
const LINE_F = `#version 300 es
precision highp float;in float s;out vec4 o;uniform vec3 metal;uniform float light;void main(){float a=.9*smoothstep(0.,.12,1.-abs(s)*.0-0.);vec3 c=mix(metal*.35,vec3(1.,.93,.75),s)*mix(.45,1.,light);o=vec4(c*a,a);}`

const N = 128
const glyphs = new Map()

// Turns one character into an inflated shape by solving for a stretched membrane, so strokes puff up like real foil.
function buildGlyph(ch) {
  if (glyphs.has(ch)) return glyphs.get(ch)
  const S = N * 2, cv = Object.assign(document.createElement('canvas'), { width: S, height: S }), c = cv.getContext('2d', { willReadFrequently: true })
  const font = (px) => `800 ${px}px "Figtree Variable", "Noto Sans Devanagari", "Noto Sans Kannada", sans-serif`
  let px = 236
  const measure = () => { c.font = font(px); const m = c.measureText(ch); return { l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, u: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent } }
  let m = measure()
  const room = 214, over = Math.max((m.l + m.r) / room, (m.u + m.d) / room)
  if (over > 1) { px /= over; m = measure() }
  const fat = px * 0.075
  c.lineJoin = c.lineCap = 'round'; c.lineWidth = fat; c.fillStyle = c.strokeStyle = '#fff'
  const x = S / 2 + (m.l - m.r) / 2, y = S / 2 + (m.u - m.d) / 2
  c.fillText(ch, x, y); c.strokeText(ch, x, y)
  const src = c.getImageData(0, 0, S, S).data, cover = new Uint8Array(S * S)
  for (let i = 0; i < S * S; i++) cover[i] = src[i * 4 + 3]
  const inside = new Uint8Array(N * N), u = new Float32Array(N * N)
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    const p = j * 2 * S + i * 2
    inside[j * N + i] = cover[p] + cover[p + 1] + cover[p + S] + cover[p + S + 1] > 510 ? 1 : 0
  }
  for (let k = 0; k < 130; k++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    const p = j * N + i
    if (inside[p]) u[p] += 1.82 * ((u[p - 1] + u[p + 1] + u[p - N] + u[p + N] + 2) / 4 - u[p])
  }
  let shape = new Float32Array(N * N * 4)
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    const p = j * N + i; if (!inside[p]) continue
    const h = Math.sqrt(Math.max(0, u[p])), gx = (u[p - 1] - u[p + 1]) / 4, gy = (u[p - N] - u[p + N]) / 4, l = Math.hypot(gx, gy, h) || 1
    shape.set([gx / l, gy / l, h / l, h / N], p * 4)
  }
  for (let k = 0; k < 3; k++) { // carry normals a little past the edge so filtering stays clean
    const next = shape.slice()
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const p = j * N + i; if (shape[p * 4] || shape[p * 4 + 1] || shape[p * 4 + 2]) continue
      let a = 0, b = 0, z = 0, n = 0
      for (const q of [p - 1, p + 1, p - N, p + N]) if (shape[q * 4] || shape[q * 4 + 1] || shape[q * 4 + 2]) { a += shape[q * 4]; b += shape[q * 4 + 1]; z += shape[q * 4 + 2]; n++ }
      if (n) next.set([a / n, b / n, z / n, 0], p * 4)
    }
    shape = next
  }
  const g = { shape, cover, width: (m.l + m.r + fat) / S, height: (m.u + m.d + fat) / S }
  glyphs.set(ch, g)
  return g
}

export const splitName = (text) => {
  const clean = text.toLocaleUpperCase().normalize('NFC').trim()
  const parts = window.Intl?.Segmenter ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(clean)].map((s) => s.segment) : [...clean]
  return parts.filter((c) => /[\p{L}\p{N}]/u.test(c)).slice(0, 12)
}

export class FrontStage {
  constructor(canvas) {
    this.canvas = canvas; this.letters = []; this.gone = []; this.textures = new Map(); this.word = ''; this.gust = 0
    this.pointer = { x: -999, y: -999, vx: 0, vy: 0 }
    const gl = (this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true }))
    this.ok = false
    if (!gl) return
    this.lost = (e) => { e.preventDefault(); this.ok = false }
    canvas.addEventListener('webglcontextlost', this.lost)
    this.curtain = this.program(QUAD, CURTAIN); this.letter = this.program(LETTER_V, LETTER_F); this.line = this.program(LINE_V, LINE_F)
    if (!this.curtain || !this.letter || !this.line) return
    this.quad = this.buffer(new Float32Array([-1, -1, 3, -1, -1, 3]))
    const G = 56, v = [], tri = []
    for (const side of [-1, 1]) for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) v.push(i / G, j / G, side)
    for (let s = 0; s < 2; s++) for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const p = s * (G + 1) ** 2 + j * (G + 1) + i; tri.push(p, p + 1, p + G + 1, p + 1, p + G + 2, p + G + 1) }
    this.mesh = this.buffer(new Float32Array(v)); this.count = tri.length
    this.index = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.index); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tri), gl.STATIC_DRAW)
    this.strip = gl.createBuffer()
    this.room = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.room)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([150, 110, 70, 255]))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    this.resize()
    this.ok = true
  }

  async load() {
    const gl = this.gl
    if (!this.ok) return
    await Promise.all([picture('photos/carpet.webp').then((img) => {
      gl.bindTexture(gl.TEXTURE_2D, this.room); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT)
    }).catch(() => {}), document.fonts.load('800 100px "Figtree Variable"').catch(() => {})])
    this.fonts = true
  }

  program(vs, fs) {
    const gl = this.gl, p = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null }
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    return { p, a: gl.getAttribLocation(p, 'a'), u: new Proxy({}, { get: (c, k) => (c[k] ??= gl.getUniformLocation(p, k)) }) }
  }

  buffer(data) { const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b }

  use(program, buffer, size) {
    const gl = this.gl
    gl.useProgram(program.p); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.enableVertexAttribArray(program.a); gl.vertexAttribPointer(program.a, size, gl.FLOAT, false, 0, 0)
    gl.uniform2f(program.u.res, this.w, this.h)
  }

  textureOf(ch) {
    if (this.textures.has(ch)) return this.textures.get(ch)
    const gl = this.gl, g = buildGlyph(ch)
    const make = (unit, ...args) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, ...args)
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
      return t
    }
    const t = { ...g, shapeTex: make(0, gl.RGBA16F, N, N, 0, gl.RGBA, gl.FLOAT, g.shape), coverTex: make(1, gl.R8, N * 2, N * 2, 0, gl.RED, gl.UNSIGNED_BYTE, g.cover) }
    this.textures.set(ch, t)
    return t
  }

  resize() {
    const r = Math.min(devicePixelRatio || 1, 1.5)
    this.w = this.canvas.clientWidth; this.h = this.canvas.clientHeight
    this.canvas.width = this.w * r; this.canvas.height = this.h * r
    this.zoneKey = ''
  }

  // Spell rows of letters inside a rectangle [x, y, width, height]. Letters that change are swapped for new ones.
  spell(rows, zone) {
    if (!this.ok || !this.fonts) return
    const key = zone.map(Math.round).join()
    const word = rows.map((r) => r.join('')).join('|')
    if (word === this.word && key === this.zoneKey) return
    const fresh = word !== this.word
    this.word = word; this.zoneKey = key
    const [zx, zy, zw, zh] = zone, gap = 0.0, glyph = (c) => (c === ' ' ? { width: 0.3, blank: true } : { ...this.textureOf(c), ch: c })
    const lay = (split) => {
      const lines = split.map((r) => r.map(glyph))
      const wide = Math.max(...lines.map((l) => l.reduce((s, g) => s + g.width + gap, -gap)))
      return { lines, size: Math.min(zw / wide, zh / (0.86 * (lines.length - 1) + 1.02), 250) }
    }
    const one = rows[0], half = Math.ceil(one.length / 2), long = rows.length === 1 && one.length > 8 // long names go on two lines
    const { size, lines } = lay(long ? [one.slice(0, half), one.slice(half)] : rows)
    const homes = lines.flatMap((line, r) => {
      const total = line.reduce((s, g) => s + g.width + gap, -gap) * size
      let x = zx + Math.max(0, Math.min((zw - total) / 2, zw * 0.04))
      return line.map((g, i) => {
        const w = g.width * size, k = line.length > 1 ? i / (line.length - 1) - 0.5 : 0, cx = x + w / 2; x += w + gap * size
        return g.blank ? null : { ch: g.ch, hx: cx, hy: zy + zh / 2 + (r - (lines.length - 1) / 2) * size * 0.86 + k * k * size * 0.22 - size * 0.03 + ((i + r) % 2 ? size * 0.035 : -size * 0.035), tilt: k * 0.2 + ((i * 7 + r * 3) % 5 - 2) * 0.03, size }
      })
    })
    const old = this.letters
    this.letters = homes.filter(Boolean).map((home, i) => {
      const { ch } = home
      const same = old[i] && old[i].ch === ch && !old[i].used ? old[i] : null
      if (same) { same.used = true; return Object.assign(same, home) }
      return { ...home, x: home.hx, y: home.hy + home.size * 0.5, vx: 0, vy: 0, rx: 0.5, ry: (i % 2 ? 1 : -1) * 0.9, wx: 0, wy: 0, rz: 0, wz: 0, puff: 0, pv: 0, wait: (fresh && old.length ? 0.12 : 0) + i * 0.07, p: i * 1.7 + 0.4, seed: (i * 3.7 + ch.charCodeAt(0)) % 17 }
    })
    old.forEach((l) => { if (!l.used) this.gone.push({ ...l, vy: -60 }) })
    this.letters.forEach((l) => { delete l.used })
  }

  tap(x, y) {
    const hit = this.letters.find((l) => Math.hypot(l.x - x, l.y - y) < l.size * 0.42)
    if (!hit) return false
    hit.wy += x < hit.x ? 13 : -13; hit.vy -= 190; hit.vx += (hit.x - x) * 4; hit.pv -= 5
    return true
  }

  step(t, dt) {
    const m = this.pointer
    for (const l of this.letters) {
      if ((l.wait -= dt) > 0) continue
      l.pv += ((1 - l.puff) * 90 - l.pv * 9) * dt; l.puff = Math.max(0, l.puff + l.pv * dt)
      const dx = l.x - m.x, dy = l.y - m.y, d = Math.hypot(dx, dy), near = Math.max(0, 1 - d / (l.size * 0.95))
      const push = near * near * (400 + Math.min(900, Math.hypot(m.vx, m.vy)))
      l.vx += ((l.hx + Math.sin(t * 0.55 + l.p) * 5 - l.x) * 26 - l.vx * 3.6 + (dx / (d || 1)) * push) * dt
      l.vy += ((l.hy + Math.sin(t * 0.8 + l.p * 1.3) * 7 - l.y) * 26 - l.vy * 3.6 + (dy / (d || 1)) * push) * dt
      l.wy += ((Math.sin(t * 0.6 + l.p) * 0.3 - l.ry) * 15 - l.wy * 2.3 + near * m.vx * 0.022) * dt
      l.wx += ((Math.sin(t * 0.5 + l.p * 2) * 0.13 - l.rx) * 17 - l.wx * 2.6 - near * m.vy * 0.016) * dt
      l.wz += ((l.tilt + Math.sin(t * 0.7 + l.p) * 0.035 - l.rz) * 20 - l.wz * 3 + l.vx * 0.004) * dt
      l.x += l.vx * dt; l.y += l.vy * dt; l.rx += l.wx * dt; l.ry += l.wy * dt; l.rz += l.wz * dt
      if (l.ry > Math.PI) l.ry -= 6.2832; if (l.ry < -Math.PI) l.ry += 6.2832
    }
    for (const l of this.gone) { l.vy -= 620 * dt * (0.8 + (l.seed % 3) * 0.2); l.y += l.vy * dt; l.x += Math.sin(t * 2 + l.p) * 30 * dt; l.ry += dt * (l.seed % 2 ? 1.4 : -1.4); l.rz += dt * 0.25 * Math.sin(l.p) }
    this.gone = this.gone.filter((l) => l.y > -l.size)
    m.vx *= Math.exp(-dt * 8); m.vy *= Math.exp(-dt * 8); this.gust *= Math.exp(-dt * 1.4)
  }

  draw(t, dt, { open, left, right, tint, metal, light, bulbs, still, shade = 0.5 }) {
    if (!this.ok || !this.w) return
    const gl = this.gl
    if (still) for (const l of this.letters) Object.assign(l, { x: l.hx, y: l.hy, puff: 1, rx: 0, ry: 0.18, rz: l.tilt, wait: 0 })
    else this.step(t, dt)
    if (still) this.gone = []
    gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clearColor(0, 0, 0, 0); gl.disable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    this.use(this.curtain, this.quad, 2)
    let u = this.curtain.u
    gl.disable(gl.BLEND)
    gl.uniform1f(u.t, t); gl.uniform1f(u.open, open); gl.uniform1f(u.light, light); gl.uniform1f(u.gust, this.gust); gl.uniform1f(u.bulbs, bulbs)
    gl.uniform4f(u.left, ...left); gl.uniform4f(u.right, ...right); gl.uniform3f(u.tint, ...tint); gl.uniform2f(u.mouse, this.pointer.x / this.w, this.pointer.y / this.h)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const list = [...this.gone, ...this.letters].filter((l) => l.puff > 0.01)
    if (!list.length) return

    // curled ribbons
    this.use(this.line, this.strip, 3); gl.uniform3f(this.line.u.metal, ...metal); gl.uniform1f(this.line.u.light, light)
    for (const l of list) {
      const pts = [], n = 44, long = l.size * 0.46 * Math.min(1, l.puff)
      for (let i = 0; i <= n; i++) {
        const k = i / n, a = k * 19 - t * 1.1 + l.p, r = l.size * 0.035 * Math.min(1, k * 2.2)
        const x = l.x - Math.sin(l.rz) * l.size * 0.36 + Math.sin(a) * r - l.vx * 0.05 * k * k + Math.sin(t * 0.7 + l.p) * 5 * k, y = l.y + l.size * 0.34 + k * long - l.vy * 0.03 * k
        const w = 0.7 + Math.abs(Math.cos(a)) * 1.5, s = 0.25 + 0.7 * Math.max(0, Math.cos(a - 0.6))
        pts.push(x - w, y, s, x + w, y + 0.8, s)
      }
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, pts.length / 3)
    }

    this.use(this.letter, this.mesh, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.index); u = this.letter.u
    gl.uniform1i(u.shape, 0); gl.uniform1i(u.cover, 1); gl.uniform1i(u.room, 2); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.room)
    gl.uniform1f(u.t, t); gl.uniform3f(u.velvet, ...tint); gl.uniform1f(u.shade, shade); gl.uniform1f(u.light, light); gl.uniform3f(u.metal, ...metal)
    const half = this.count / 2
    for (const shadow of [true, false]) for (const l of list) {
      const g = this.textureOf(l.ch), size = l.size * (0.55 + 0.45 * Math.min(1.12, l.puff))
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.shapeTex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, g.coverTex)
      const [cx, sx, cy, sy, cz, sz] = [Math.cos(l.rx), Math.sin(l.rx), Math.cos(l.ry), Math.sin(l.ry), Math.cos(l.rz), Math.sin(l.rz)]
      gl.uniformMatrix3fv(u.rot, false, [cz * cy, sz * cy, -sy, cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx, cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx])
      gl.uniform1f(u.size, size); gl.uniform1f(u.puff, Math.min(1.15, l.puff)); gl.uniform1f(u.seed, l.seed); gl.uniform1f(u.fade, Math.min(1, l.puff * 3)); gl.uniform1f(u.flat_, shadow ? 1 : 0)
      gl.uniform2f(u.where, (l.x / this.w) * 2 - 1, (l.y / this.h) * 2 - 1)
      if (shadow) {
        gl.uniform3f(u.at, l.x - size * 0.1, l.y + size * 0.13, 0); gl.drawElements(gl.TRIANGLES, half, gl.UNSIGNED_SHORT, 0)
      } else {
        gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.uniform3f(u.at, l.x, l.y, 0)
        const back = Math.cos(l.ry) * Math.cos(l.rx) > 0 ? [0, half] : [half, 0]
        for (const k of back) gl.drawElements(gl.TRIANGLES, half, gl.UNSIGNED_SHORT, k * 2)
        gl.disable(gl.DEPTH_TEST)
      }
    }
  }

  destroy() { this.ok = false; this.canvas.removeEventListener('webglcontextlost', this.lost) }
}
