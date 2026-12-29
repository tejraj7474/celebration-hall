// Draws the hall photos with WebGL2: camera moves with depth, fairy lights, candles and hall lights.
import { SCENES } from '../data/scenes'

export const MAX_FLAMES = 12
const VERT = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0,1);}`
const FRAG = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D photo,photoOut,depth;
uniform vec2 res,focus,pan,mouse;uniform vec4 box;
uniform float t,zoom,alpha,hall,fairy,wind;uniform vec4 flame[12];uniform int flames;uniform vec3 wipe;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,7.)),h(vec2(i+1.,7.)),f);}
float tk(vec2 c){float p=h(c);return .5+.5*sin(t*(1.1+p*2.2)+p*40.);}
void main(){
 vec2 q=(v-box.xy)/box.zw,u=q;float d=.2;
 for(int i=0;i<4;i++){d=texture(depth,clamp(u,0.,1.)).r;u=focus+(q-pan-focus)/(1.03+zoom*(.6+d*.8))-mouse*(d-.15)*.05;}
 // balloons, flowers and curtains move a little, as if the air conditioning is on
 u+=vec2(sin(t*.7+u.y*7.+d*5.),cos(t*.55+u.x*6.+d*4.))*.0013*smoothstep(.12,.4,d);
 u.x+=sin(t*.5+u.x*38.)*.0007*(1.-smoothstep(.12,.3,d));
 float asp=box.w*res.y/(box.z*res.x),wSum=1e-4,offSum=0.,keep=0.,amb=0.;vec3 glow=vec3(0);
 for(int i=0;i<flames;i++){vec4 f=flame[i];vec2 e=u-f.xy;e.y*=asp;float r2=dot(e,e);
  float k=.65+.35*n1(t*5.+f.z*31.)+.15*sin(t*11.+f.z*9.);
  float w=exp(-r2/.0005);wSum+=w;offSum+=w*(1.-f.w);keep+=exp(-r2/.0007)*f.w;amb+=f.w*k*exp(-r2/.03);
  u.x-=((n1(t*3.+f.z*17.)-.5)*.007+wind*(.010+.006*n1(t*9.+f.z*5.)))*f.w*exp(-r2/.0003)*smoothstep(.008,-.012,e.y);
  glow+=vec3(1.,.55,.2)*k*f.w*(.34*exp(-r2/.0003)+.13*exp(-r2/.007));}
 float off=offSum/wSum*smoothstep(0.,.02,wSum);keep=clamp(keep,0.,1.);
 vec3 c=mix(texture(photo,u).rgb,texture(photoOut,u).rgb,off);
 vec3 lo=textureLod(photo,u,3.2).rgb;
 float lum=dot(c,vec3(.3,.6,.1)),loL=dot(lo,vec3(.3,.6,.1));
 float warm=smoothstep(0.,.16,c.r-c.b);
 float hot=smoothstep(.66,.92,lum)*warm*smoothstep(.0,.12,lum-loL);
 float soft=smoothstep(.72,.95,lum)*warm;
 vec2 g=u*vec2(30.,30.*asp),ce=floor(g),w2=smoothstep(0.,1.,g-ce);
 float tw=mix(mix(tk(ce),tk(ce+vec2(1,0)),w2.x),mix(tk(ce+vec2(0,1)),tk(ce+vec2(1,1)),w2.x),w2.y);
 // fairy lights and neon off: flatten the small bright points, cool the warm wash
 vec3 offC=min(c,lo*1.03)*vec3(.6,.64,.74);
 c=mix(offC,c,max(fairy,keep));
 // hall lights: the room goes dark, small lights and candles stay bright
 float stay=max(hot*fairy*.85,keep*.9);
 vec3 room=mix(vec3(.2,.155,.13),vec3(1.),hall);
 vec3 lit=c*mix(room,vec3(1.),stay);
 lit+=c*soft*max(tw-.62,-.1)*.5*fairy*mix(.5,1.,hall);
 vec3 bl=max(textureLod(photo,u,3.).rgb-.52,0.)+max(textureLod(photo,u,4.5).rgb-.5,0.)*.8;
 lit+=bl*vec3(1.,.72,.42)*(.1+.16*tw*hot+.04*sin(t*.8))*fairy*mix(1.25,1.,hall);
 lit+=c*vec3(1.,.74,.5)*min(amb,1.6)*(1.-hall)*.55+glow*mix(1.5,.8,hall);
 vec3 back=textureLod(photo,clamp(v*.8+.1,0.,1.),6.).rgb*.3*mix(.4,1.,hall);
 float m=smoothstep(0.,.14,q.x)*smoothstep(1.,.9,q.x);if(box.z>=.999)m=box.y+box.w<.99?smoothstep(1.,.8,q.y):1.;
 float al=alpha;vec3 fin=mix(back,lit,m);
 // clock wipe: x = start angle, y = part uncovered clockwise, z = part uncovered the other way (all in turns)
 if(wipe.y>=0.){vec2 k=(v-.5)*res;float a=fract(atan(k.x,-k.y)/6.28318-wipe.x+1.),px=1.2/max(length(k),1.)/6.28318;
  float on=max(smoothstep(wipe.y+px,wipe.y-px,a),smoothstep(1.-wipe.z-px,1.-wipe.z+px,a));al*=on;
  fin+=vec3(1.,.78,.4)*exp(-abs(a-wipe.y)*90.)*step(a,wipe.y)*step(.001,wipe.y)*(1.-smoothstep(.9,1.,wipe.y+wipe.z))*.9;}
 o=vec4(fin,al);}`

const jobs = {}
// fetch first: a blob is always safe to use as a WebGL texture. A plain image is the fallback.
export function picture(url) {
  jobs[url] ??= fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((b) => createImageBitmap(b)).catch(
    () => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = url })
  )
  return jobs[url]
}

export class HallRenderer {
  constructor(canvas, { scenes = SCENES, maxDpr = 1.5 } = {}) {
    this.list = scenes
    this.canvas = canvas
    this.maxDpr = maxDpr
    this.ready = false
    this.scenes = []
    this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false })
    this.lost = () => { this.ready = false; canvas.dataset.ready = 'false' }
    canvas.addEventListener('webglcontextlost', this.lost)
    this.resize()
  }

  async load() {
    const gl = this.gl
    if (!gl) return false
    const program = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return false }
      gl.attachShader(program, s)
    }
    gl.linkProgram(program); gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    this.u = new Proxy({}, { get: (cache, k) => (cache[k] ??= gl.getUniformLocation(program, k)) })
    gl.uniform1i(this.u.photoOut, 1); gl.uniform1i(this.u.depth, 2)
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    this.scenes = await Promise.all(this.list.map(async (s) => {
      const [photo, out, depth] = await Promise.all([picture(s.photo), s.out ? picture(s.out) : null, picture(s.depth)])
      const p = this.texture(photo)
      const small = Object.assign(document.createElement('canvas'), { width: 46, height: 64 })
      const c = small.getContext('2d'); c.drawImage(depth, 0, 0, 46, 64)
      return { aspect: photo.width / photo.height, photo: p, out: out ? this.texture(out) : p, depth: this.texture(depth), map: c.getImageData(0, 0, 46, 64).data }
    }))
    if (this.dead) return false
    this.ready = true
    this.canvas.dataset.ready = 'true'
    return true
  }

  texture(img) {
    const gl = this.gl, t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return t
  }

  resize() {
    const r = Math.min(devicePixelRatio || 1, this.maxDpr)
    this.w = this.canvas.clientWidth; this.h = this.canvas.clientHeight
    this.canvas.width = this.w * r; this.canvas.height = this.h * r
  }

  aspect(i) { return this.scenes[i]?.aspect ?? 0.72 }

  // Photo rectangle that covers the whole canvas, as [x, y, width, height] fractions of it.
  cover(i, fx = 0.5, fy = 0.5) {
    const a = this.aspect(i), w = Math.max(this.w, this.h * a), h = w / a
    return [((this.w - w) * fx) / this.w, ((this.h - h) * fy) / this.h, w / this.w, h / this.h]
  }

  // Where a point of the photo is on the canvas right now, in pixels.
  project(l, [x, y]) {
    const s = this.scenes[l.i]; if (!s) return [0, 0]
    const d = s.map[(Math.min(63, Math.floor(y * 64)) * 46 + Math.min(45, Math.floor(x * 46))) * 4] / 255
    const k = 1.03 + l.zoom * (0.6 + d * 0.8), p = l.pan ?? [0, 0], m = l.mouse ?? [0, 0]
    const at = (u, i) => l.focus[i] + p[i] + (u + m[i] * (d - 0.15) * 0.05 - l.focus[i]) * k
    return [(l.box[0] + at(x, 0) * l.box[2]) * this.w, (l.box[1] + at(y, 1) * l.box[3]) * this.h]
  }

  draw(layers, time) {
    if (!this.ready) return
    const gl = this.gl, u = this.u
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    for (const l of layers) {
      const s = this.scenes[l.i], flames = this.list[l.i].flames ?? []
      ;[s.photo, s.out, s.depth].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t) })
      gl.uniform2f(u.res, this.w, this.h); gl.uniform4f(u.box, ...l.box); gl.uniform2f(u.focus, ...l.focus)
      gl.uniform2f(u.pan, ...(l.pan ?? [0, 0])); gl.uniform2f(u.mouse, ...(l.mouse ?? [0, 0]))
      gl.uniform1f(u.t, time); gl.uniform1f(u.zoom, l.zoom); gl.uniform1f(u.alpha, l.alpha ?? 1)
      gl.uniform1f(u.hall, l.hall ?? 1); gl.uniform1f(u.fairy, l.fairy ?? 1); gl.uniform1f(u.wind, l.wind ?? 0); gl.uniform3f(u.wipe, ...(l.wipe ?? [0, -1, 0]))
      const data = new Float32Array(MAX_FLAMES * 4)
      flames.forEach((f, i) => data.set([f[0], f[1], i * 0.37 + 0.1, l.lit ? l.lit[i] : 1], i * 4))
      gl.uniform4fv(u['flame[0]'], data); gl.uniform1i(u.flames, flames.length)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
  }

  destroy() {
    this.dead = true; this.ready = false
    this.canvas.removeEventListener('webglcontextlost', this.lost)
  }
}
