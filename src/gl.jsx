// gl.jsx - hand written WebGL components, no libraries.
// FlutedGlass, BeamCanvas, GlobeCanvas, Starfield.
// Every component fails soft: if WebGL or a shader is unavailable the canvas
// stays transparent and the parent background shows through.
import { useEffect, useRef } from 'react'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const TAU = Math.PI * 2

// ---------------------------------------------------------------- helpers

function getGL(canvas, opts) {
  try {
    return canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts)
  } catch (e) {
    return null
  }
}

function compileShader(gl, type, src) {
  const sh = gl.createShader(type)
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn('[gl] shader compile failed:', gl.getShaderInfoLog(sh))
    gl.deleteShader(sh)
    return null
  }
  return sh
}

function makeProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('[gl] program link failed:', gl.getProgramInfoLog(prog))
    gl.deleteProgram(prog)
    return null
  }
  return prog
}

function uniformLocs(gl, prog, names) {
  const out = {}
  for (const n of names) out[n] = gl.getUniformLocation(prog, n)
  return out
}

const QUAD_VS = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

function makeQuad(gl) {
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  return buf
}

function drawQuad(gl, prog, buf) {
  const loc = gl.getAttribLocation(prog, 'aPos')
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  if (loc >= 0) {
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  }
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  if (loc >= 0) gl.disableVertexAttribArray(loc)
}

// Size the drawing buffer from the CSS box. Buffer dimensions are quantised
// to 64px steps so a continuously resizing parent (scroll zoom globe) does
// not reallocate the GPU buffer every frame. Returns null for a 0 box.
function fitCanvas(canvas, dprCap) {
  const cssW = canvas.clientWidth
  const cssH = canvas.clientHeight
  if (!cssW || !cssH) return null
  const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
  const w = Math.max(64, Math.ceil((cssW * dpr) / 64) * 64)
  const h = Math.max(64, Math.ceil((cssH * dpr) / 64) * 64)
  if (canvas.width !== w) canvas.width = w
  if (canvas.height !== h) canvas.height = h
  return { cssW, cssH, w, h, dpr: w / cssW }
}

// Watch a canvas for size changes. Calls onResize when the box may have
// changed; the render loop does the actual fit. Returns a disconnect fn.
function watchResize(canvas, onResize) {
  let ro = null
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(onResize)
    ro.observe(canvas)
  }
  window.addEventListener('resize', onResize)
  return () => {
    if (ro) ro.disconnect()
    window.removeEventListener('resize', onResize)
  }
}

// Track whether a canvas is on screen so loops can pause offscreen.
function watchVisibility(canvas) {
  const state = { visible: true }
  let io = null
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      entries => { state.visible = entries[0].isIntersecting },
      { threshold: 0, rootMargin: '100px' }
    )
    io.observe(canvas)
  }
  state.disconnect = () => { if (io) io.disconnect() }
  return state
}

// ------------------------------------------------------------ FlutedGlass
// Full parent canvas. The src image is cover fit, then refracted through
// vertical fluted ribs: horizontal sin profile offset per rib, chromatic
// split growing toward rib edges, a shimmer band driven by time and scroll,
// and a dark teal grade with vignette.

const FLUTED_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform float uTime;
uniform float uScroll;

void main() {
  vec2 pos = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);

  // Cover fit UV, focal point centred horizontally, 62% down vertically.
  float scale = max(uRes.x / uImg.x, uRes.y / uImg.y);
  vec2 disp = uImg * scale;
  vec2 baseUv = (pos - (uRes - disp) * vec2(0.5, 0.62)) / disp;

  // Vertical fluted ribs. Pitch is 32px at 1920 wide, scaled by width.
  float pitch = clamp(32.0 * uRes.x / 1920.0, 12.0, 36.0);
  float rib = pos.x / pitch;
  float phase = fract(rib);
  float c = phase - 0.5;
  // Sin profile refraction: each rib sweeps the sample across its width,
  // with a hard jump at the rib boundary, like real fluted glass.
  float offsetPx = sin(c * 3.14159265) * pitch * 0.10;
  // Chromatic split, strongest at rib edges.
  float edge = pow(abs(c) * 2.0, 3.0);
  float splitPx = pitch * 0.025 * edge;
  vec2 duv = vec2(1.0 / disp.x, 0.0);
  float r = texture2D(uTex, baseUv + duv * (offsetPx + splitPx)).r;
  float g = texture2D(uTex, baseUv + duv * offsetPx).g;
  float b = texture2D(uTex, baseUv + duv * (offsetPx - splitPx)).b;
  vec3 col = vec3(r, g, b);

  // Cylindrical rib shading: bright rib centres, dark seams.
  float shade = 0.97 + 0.05 * cos(c * 3.14159265);
  float seam = 1.0 - smoothstep(0.0, 0.10, 0.5 - abs(c));
  col *= shade * (1.0 - seam * 0.03);
  float glintLine = pow(clamp(1.0 - abs(c + 0.18) * 3.0, 0.0, 1.0), 3.0);
  col += vec3(0.30, 0.65, 0.75) * glintLine * 0.025;

  // Shimmer: a slow diagonal sweep plus per rib glints, both moved by
  // time and by page scroll so the glass reacts as you scroll past it.
  float sweep = pow(0.5 + 0.5 * sin(pos.x * 0.0035 + pos.y * 0.0012 - uTime * 0.45 - uScroll * 0.004), 6.0);
  float glint = pow(max(cos(c * 3.14159265), 0.0), 3.0)
    * (0.5 + 0.5 * sin(uTime * 0.8 + uScroll * 0.012 + floor(rib) * 0.45));
  col += vec3(0.35, 0.75, 0.85) * (sweep * 0.04 + glint * 0.02);
  // Bright cyan-white bloom upper centre, where the beam lands.
  float bloom = exp(-pow(length((vUv - vec2(0.53, 0.80)) * vec2(1.15, 1.7)), 2.0) * 3.2);
  col += vec3(0.45, 0.80, 0.90) * bloom * 0.30;

  // Dark teal grade.
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(lum), 0.10);
  col *= vec3(0.80, 1.00, 1.04);
  col += (1.0 - clamp(lum, 0.0, 1.0)) * vec3(0.0, 0.025, 0.032);

  // Vignette plus a darker foot so overlaid copy stays readable.
  vec2 q = vUv - 0.5;
  q.x *= uRes.x / max(uRes.y, 1.0);
  col *= 1.0 - 0.42 * smoothstep(0.35, 1.05, length(q));
  col *= 1.0 - 0.18 * (1.0 - smoothstep(0.0, 0.45, vUv.y));

  gl_FragColor = vec4(col, 1.0);
}
`

export function FlutedGlass({ src, className }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !src) return undefined
    const gl = getGL(canvas, { alpha: true, antialias: false, depth: false, stencil: false })
    if (!gl) return undefined
    const prog = makeProgram(gl, QUAD_VS, FLUTED_FS)
    if (!prog) return undefined
    const quad = makeQuad(gl)
    const U = uniformLocs(gl, prog, ['uTex', 'uRes', 'uImg', 'uTime', 'uScroll'])
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)

    let cancelled = false
    let texReady = false
    let imgW = 1
    let imgH = 1
    let img = null
    const load = withCors => {
      img = new Image()
      if (withCors) img.crossOrigin = 'anonymous'
      img.onload = () => {
        if (cancelled) return
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
          imgW = img.naturalWidth || img.width || 1
          imgH = img.naturalHeight || img.height || 1
          texReady = true
        } catch (e) {
          texReady = false
        }
      }
      img.onerror = () => {
        if (cancelled) return
        // Retry once without CORS; if that uploads it will taint and the
        // texImage2D catch above leaves the parent background in place.
        if (withCors && !/^(data|blob):/.test(src)) load(false)
      }
      img.src = src
    }
    load(true)

    const vis = watchVisibility(canvas)
    let dims = null
    let needsFit = true
    const unwatch = watchResize(canvas, () => { needsFit = true })

    let raf = 0
    let last = performance.now()
    let time = 0
    const frame = now => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!vis.visible || document.hidden || !texReady) return
      if (needsFit || !dims) {
        dims = fitCanvas(canvas, 1.5)
        needsFit = false
        if (!dims) return
      }
      time += dt
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(prog)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(U.uTex, 0)
      gl.uniform2f(U.uRes, dims.cssW, dims.cssH)
      gl.uniform2f(U.uImg, imgW, imgH)
      gl.uniform1f(U.uTime, time)
      gl.uniform1f(U.uScroll, window.scrollY || 0)
      drawQuad(gl, prog, quad)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      unwatch()
      vis.disconnect()
      if (img) { img.onload = null; img.onerror = null }
      gl.deleteTexture(tex)
      gl.deleteBuffer(quad)
      gl.deleteProgram(prog)
    }
  }, [src])

  return (
    <canvas
      ref={ref}
      className={className}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
    />
  )
}

// ------------------------------------------------------------- BeamCanvas
// Fixed full viewport canvas, additive beam of light at x = 1020/1920 of
// the width. The document-space tip follows scrollY + 55% of the viewport
// height, with dwell pauses at [data-beam-dwell] elements: when the raw
// tip enters [top, top + 140] the tip holds at top, then catches up over
// the next 500px of scroll. Dwells are composed in sorted order, each
// transform is monotonic, so the composed tip is monotonic and reverses
// cleanly on scroll up. [data-flare] elements within 300px of the tip get
// a horizontal lens flare scaled by proximity. window.__beamTip exposes
// the document-space tip for verification.

const BEAM_FS = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uBeamX;
uniform float uTipY;
uniform float uTime;
uniform float uFlareCount;
uniform vec3 uFlares[8];

void main() {
  vec2 pos = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  float dx = pos.x - uBeamX;
  vec3 col = vec3(0.0);
  float a = 0.0;

  // Beam body: only above the tip, brighter toward the head.
  float above = 1.0 - smoothstep(uTipY - 1.5, uTipY + 1.5, pos.y);
  float along = clamp(pos.y / max(uTipY, 1.0), 0.0, 1.0);
  float vert = mix(0.45, 1.0, pow(along, 1.5)) * above;
  float travel = pow(0.5 + 0.5 * sin(pos.y * 0.018 - uTime * 4.0), 8.0);

  float core = exp(-dx * dx / (2.0 * 1.4 * 1.4));
  float bloomIn = exp(-dx * dx / (2.0 * 16.0 * 16.0));
  float bloomOut = exp(-dx * dx / (2.0 * 52.0 * 52.0));
  col += vec3(0.85, 0.98, 1.00) * core * (0.95 + travel * 0.35) * vert;
  a += core * vert;
  col += vec3(0.10, 0.75, 0.90) * bloomIn * (0.38 + travel * 0.18) * vert;
  a += bloomIn * 0.38 * vert;
  col += vec3(0.02, 0.45, 0.62) * bloomOut * 0.22 * vert;
  a += bloomOut * 0.22 * vert;

  // Travelling head glow.
  vec2 hd = vec2(dx, pos.y - uTipY);
  float hd2 = dot(hd, hd);
  float pulse = 0.85 + 0.15 * sin(uTime * 3.1);
  float head = exp(-hd2 / (2.0 * 13.0 * 13.0)) * 0.90
    + exp(-hd2 / (2.0 * 55.0 * 55.0)) * 0.35;
  col += vec3(0.75, 0.97, 1.00) * head * pulse;
  a += head * pulse;

  // Impact lens flares. uFlares[i] = (viewportY, proximity 0..1, unused).
  // Ellipse is 500x40 at full proximity, scaled by proximity.
  for (int i = 0; i < 8; i++) {
    if (float(i) >= uFlareCount) break;
    vec3 f = uFlares[i];
    float s = max(f.y, 0.001);
    vec2 d = pos - vec2(uBeamX, f.x);
    if (abs(d.y) > 90.0 || abs(d.x) > 340.0) continue;
    vec2 radii = vec2(250.0, 20.0) * s;
    float e = length(d / radii);
    float ellipse = exp(-e * e * 2.2);
    float streak = exp(-abs(d.y) / 2.5) * exp(-abs(d.x) / (250.0 * s));
    vec2 g1 = d - vec2(150.0 * s, 0.0);
    vec2 g2 = d + vec2(210.0 * s, 0.0);
    float ghosts = exp(-dot(g1, g1) / (2.0 * 14.0 * 14.0)) * 0.35
      + exp(-dot(g2, g2) / (2.0 * 20.0 * 20.0)) * 0.22;
    float inten = (ellipse * 0.55 + streak * 0.65 + ghosts) * pow(s, 1.4);
    col += vec3(0.55, 0.92, 1.00) * inten;
    a += inten;
  }

  gl_FragColor = vec4(min(col, vec3(1.25)), clamp(a, 0.0, 1.0));
}
`

const PARTICLE_VS = `
attribute vec2 aPos;
attribute float aSize;
attribute float aAlpha;
uniform vec2 uRes;
uniform float uDpr;
varying float vAlpha;
void main() {
  vAlpha = aAlpha;
  gl_PointSize = aSize * uDpr;
  gl_Position = vec4(aPos.x / uRes.x * 2.0 - 1.0, 1.0 - aPos.y / uRes.y * 2.0, 0.0, 1.0);
}
`

const PARTICLE_FS = `
precision highp float;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float a = vAlpha * (1.0 - smoothstep(0.35, 1.0, d));
  gl_FragColor = vec4(vec3(0.65, 0.95, 1.0) * a, a);
}
`

const MAX_PARTICLES = 220

export function BeamCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    const gl = getGL(canvas, { alpha: true, antialias: false, depth: false, stencil: false })
    if (!gl) return undefined
    const prog = makeProgram(gl, QUAD_VS, BEAM_FS)
    const pProg = makeProgram(gl, PARTICLE_VS, PARTICLE_FS)
    if (!prog || !pProg) {
      if (prog) gl.deleteProgram(prog)
      if (pProg) gl.deleteProgram(pProg)
      return undefined
    }
    const quad = makeQuad(gl)
    const U = uniformLocs(gl, prog, ['uRes', 'uBeamX', 'uTipY', 'uTime', 'uFlareCount', 'uFlares[0]'])
    const PU = uniformLocs(gl, pProg, ['uRes', 'uDpr'])
    const pPosLoc = gl.getAttribLocation(pProg, 'aPos')
    const pSizeLoc = gl.getAttribLocation(pProg, 'aSize')
    const pAlphaLoc = gl.getAttribLocation(pProg, 'aAlpha')
    const posBuf = gl.createBuffer()
    const sizeBuf = gl.createBuffer()
    const alphaBuf = gl.createBuffer()
    const posArr = new Float32Array(MAX_PARTICLES * 2)
    const sizeArr = new Float32Array(MAX_PARTICLES)
    const alphaArr = new Float32Array(MAX_PARTICLES)

    let dims = null
    let needsFit = true
    const unwatch = watchResize(canvas, () => { needsFit = true })
    let last = performance.now()
    const onVis = () => { last = performance.now() }
    document.addEventListener('visibilitychange', onVis)

    let dwellEls = []
    let flareEls = []
    let lastQuery = -1e9
    const particles = []
    let spawnAcc = 0
    let prevTip = null
    let time = 0
    let raf = 0

    const frame = now => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (document.hidden) return
      if (needsFit || !dims) {
        dims = fitCanvas(canvas, 1.5)
        needsFit = false
        if (!dims) return
      }
      time += dt

      if (now - lastQuery > 600) {
        lastQuery = now
        dwellEls = Array.from(document.querySelectorAll('[data-beam-dwell]'))
        flareEls = Array.from(document.querySelectorAll('[data-flare]'))
      }

      const scrollY = window.scrollY || 0
      const beamX = (window.innerWidth * 1020) / 1920
      const raw = scrollY + window.innerHeight * 0.55

      // Dwell composition, sorted by document top.
      const tops = dwellEls
        .map(el => el.getBoundingClientRect().top + scrollY)
        .sort((x, y) => x - y)
      let tip = raw
      for (const top of tops) {
        if (tip <= top) continue
        if (tip <= top + 140) tip = top
        else if (tip < top + 640) tip = top + (tip - top - 140) * (640 / 500)
      }
      window.__beamTip = tip
      const tipY = tip - scrollY
      const tipVel = prevTip === null || dt <= 0 ? 0 : (tip - prevTip) / dt
      prevTip = tip

      // Flares near the tip, strongest first, capped at the uniform size.
      const flares = []
      for (const el of flareEls) {
        const top = el.getBoundingClientRect().top + scrollY
        const dist = Math.abs(top - tip)
        if (dist < 300) flares.push({ y: top - scrollY, s: 1 - dist / 300 })
      }
      flares.sort((x, y) => y.s - x.s)
      const flareData = new Float32Array(24)
      const flareCount = Math.min(flares.length, 8)
      for (let i = 0; i < flareCount; i++) {
        flareData[i * 3] = flares[i].y
        flareData[i * 3 + 1] = flares[i].s
        flareData[i * 3 + 2] = 0
      }

      // Particles spawn at the head and drift in document space, so they
      // trail upward through the viewport as the page scrolls.
      spawnAcc += dt * (34 + Math.min(Math.abs(tipVel) * 0.03, 80))
      while (spawnAcc >= 1 && particles.length < MAX_PARTICLES) {
        spawnAcc -= 1
        particles.push({
          x: beamX + (Math.random() - 0.5) * 7,
          docY: tip + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 30,
          vy: -14 - Math.random() * 34,
          age: 0,
          life: 1.2 + Math.random() * 1.3,
          size: 1.4 + Math.random() * 2.4,
          seed: Math.random() * TAU,
        })
      }
      if (spawnAcc > 4) spawnAcc = 4
      let pCount = 0
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.age += dt
        if (p.age >= p.life) { particles.splice(i, 1); continue }
        p.x += (p.vx + Math.sin(time * 2.2 + p.seed) * 9) * dt
        p.docY += p.vy * dt
        p.vx *= 1 - dt * 0.6
        const vy = p.docY - scrollY
        if (vy < -60 || vy > dims.cssH + 60) continue
        posArr[pCount * 2] = p.x
        posArr[pCount * 2 + 1] = vy
        sizeArr[pCount] = p.size
        alphaArr[pCount] = Math.sin((p.age / p.life) * Math.PI) * 0.85
        pCount++
      }

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      gl.disable(gl.DEPTH_TEST)

      gl.useProgram(prog)
      gl.uniform2f(U.uRes, dims.cssW, dims.cssH)
      gl.uniform1f(U.uBeamX, beamX)
      gl.uniform1f(U.uTipY, tipY)
      gl.uniform1f(U.uTime, time)
      gl.uniform1f(U.uFlareCount, flareCount)
      if (U['uFlares[0]']) gl.uniform3fv(U['uFlares[0]'], flareData)
      drawQuad(gl, prog, quad)

      if (pCount > 0) {
        gl.useProgram(pProg)
        gl.uniform2f(PU.uRes, dims.cssW, dims.cssH)
        gl.uniform1f(PU.uDpr, dims.dpr)
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
        gl.bufferData(gl.ARRAY_BUFFER, posArr.subarray(0, pCount * 2), gl.DYNAMIC_DRAW)
        if (pPosLoc >= 0) {
          gl.enableVertexAttribArray(pPosLoc)
          gl.vertexAttribPointer(pPosLoc, 2, gl.FLOAT, false, 0, 0)
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf)
        gl.bufferData(gl.ARRAY_BUFFER, sizeArr.subarray(0, pCount), gl.DYNAMIC_DRAW)
        if (pSizeLoc >= 0) {
          gl.enableVertexAttribArray(pSizeLoc)
          gl.vertexAttribPointer(pSizeLoc, 1, gl.FLOAT, false, 0, 0)
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, alphaBuf)
        gl.bufferData(gl.ARRAY_BUFFER, alphaArr.subarray(0, pCount), gl.DYNAMIC_DRAW)
        if (pAlphaLoc >= 0) {
          gl.enableVertexAttribArray(pAlphaLoc)
          gl.vertexAttribPointer(pAlphaLoc, 1, gl.FLOAT, false, 0, 0)
        }
        gl.drawArrays(gl.POINTS, 0, pCount)
        if (pPosLoc >= 0) gl.disableVertexAttribArray(pPosLoc)
        if (pSizeLoc >= 0) gl.disableVertexAttribArray(pSizeLoc)
        if (pAlphaLoc >= 0) gl.disableVertexAttribArray(pAlphaLoc)
      }
      gl.disable(gl.BLEND)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      unwatch()
      document.removeEventListener('visibilitychange', onVis)
      if (window.__beamTip !== undefined) delete window.__beamTip
      gl.deleteBuffer(quad)
      gl.deleteBuffer(posBuf)
      gl.deleteBuffer(sizeBuf)
      gl.deleteBuffer(alphaBuf)
      gl.deleteProgram(prog)
      gl.deleteProgram(pProg)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 5,
        display: 'block',
      }}
    />
  )
}

// ------------------------------------------------------------ GlobeCanvas
// Dotted WebGL sphere. About 9000 fibonacci points, land from an fbm noise
// mask biased toward rough continent centres (computed once in JS, cached
// across instances), brighter city speckle on land, fresnel fade at the
// limb, dim backface, five great circle arcs with a travelling pulse, and
// a pulsing Karachi marker (label is the parent's job). light=true draws
// dark dots for a light background, otherwise cyan on dark. zoom 0..1
// scales the radius from 0.62 to 1.0 of the canvas. size caps the CSS box;
// the canvas still fills a smaller parent.

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function latLonToVec(lat, lon) {
  const phi = (lat * Math.PI) / 180
  const lam = (lon * Math.PI) / 180
  return [Math.cos(phi) * Math.sin(lam), Math.sin(phi), Math.cos(phi) * Math.cos(lam)]
}

function hash3(x, y, z) {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return n - Math.floor(n)
}

function valueNoise3(x, y, z) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const xf = x - xi
  const yf = y - yi
  const zf = z - zi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const w = zf * zf * (3 - 2 * zf)
  const lerp = (a, b, t) => a + (b - a) * t
  return lerp(
    lerp(
      lerp(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u),
      lerp(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u),
      v
    ),
    lerp(
      lerp(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u),
      lerp(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u),
      v
    ),
    w
  )
}

function fbm3(x, y, z) {
  let sum = 0
  let amp = 0.5
  let fx = x
  let fy = y
  let fz = z
  for (let i = 0; i < 4; i++) {
    sum += amp * valueNoise3(fx, fy, fz)
    fx = fx * 2.03 + 11.3
    fy = fy * 2.03 + 7.9
    fz = fz * 2.03 + 5.1
    amp *= 0.5
  }
  return sum / 0.9375
}

// Rough continent centres: [lat, lon, angular radius in radians].
const CONTINENTS = [
  [48, -102, 0.62],
  [-14, -62, 0.48],
  [6, 20, 0.58],
  [50, 18, 0.42],
  [48, 88, 0.72],
  [16, 104, 0.38],
  [-25, 134, 0.36],
  [72, -40, 0.30],
]

const ARC_CITIES = [
  [[24.86, 67.0], [51.5, -0.12]], // Karachi to London
  [[24.86, 67.0], [25.2, 55.27]], // Karachi to Dubai
  [[24.86, 67.0], [1.35, 103.8]], // Karachi to Singapore
  [[51.5, -0.12], [40.7, -74.0]], // London to New York
  [[24.86, 67.0], [-33.87, 151.21]], // Karachi to Sydney
]

const GLOBE_POINTS = 9000
const ARC_SEGMENTS = 64
let globeGeometry = null

function getGlobeGeometry() {
  if (globeGeometry) return globeGeometry
  const rand = mulberry32(20261223)
  const centres = CONTINENTS.map(([lat, lon, r]) => ({ v: latLonToVec(lat, lon), r }))
  // Interleaved: x, y, z, kind (0 ocean, 1 land, 2 city, 3 marker), sizeMul, seed
  const points = new Float32Array(GLOBE_POINTS * 6)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < GLOBE_POINTS; i++) {
    const y = 1 - (i / (GLOBE_POINTS - 1)) * 2
    const ring = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i
    const x = Math.cos(theta) * ring
    const z = Math.sin(theta) * ring

    let bump = 0
    for (const c of centres) {
      const dot = clamp(x * c.v[0] + y * c.v[1] + z * c.v[2], -1, 1)
      const angle = Math.acos(dot)
      const b = Math.exp(-((angle / c.r) * (angle / c.r)))
      if (b > bump) bump = b
    }
    const coast = fbm3(x * 2.4 + 5.2, y * 2.4 + 1.3, z * 2.4 + 2.8)
    const detail = fbm3(x * 6.0 + 1.7, y * 6.0 + 8.4, z * 6.0 + 3.3)
    const polar = Math.max(0, Math.abs(y) - 0.82) * 0.55
    const score = bump * 0.62 + coast * 0.55 + (detail - 0.5) * 0.18 - polar
    const land = score > 0.62
    const city = land && rand() < 0.16
    const kind = city ? 2 : land ? 1 : 0
    const o = i * 6
    points[o] = x
    points[o + 1] = y
    points[o + 2] = z
    points[o + 3] = kind
    points[o + 4] = kind === 2 ? 1.35 : kind === 1 ? 1.0 : 0.72
    points[o + 5] = rand()
  }

  // Arcs, interleaved: x, y, z, t along arc, pulse offset.
  const arcs = new Float32Array(ARC_CITIES.length * (ARC_SEGMENTS + 1) * 5)
  ARC_CITIES.forEach(([[lat1, lon1], [lat2, lon2]], ai) => {
    const a = latLonToVec(lat1, lon1)
    const b = latLonToVec(lat2, lon2)
    const dot = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)
    const omega = Math.acos(dot)
    const sinOmega = Math.max(Math.sin(omega), 1e-5)
    const lift = 0.06 + 0.16 * (omega / Math.PI)
    for (let s = 0; s <= ARC_SEGMENTS; s++) {
      const t = s / ARC_SEGMENTS
      const ka = Math.sin((1 - t) * omega) / sinOmega
      const kb = Math.sin(t * omega) / sinOmega
      const alt = 1 + Math.sin(t * Math.PI) * lift
      const o = (ai * (ARC_SEGMENTS + 1) + s) * 5
      arcs[o] = (a[0] * ka + b[0] * kb) * alt
      arcs[o + 1] = (a[1] * ka + b[1] * kb) * alt
      arcs[o + 2] = (a[2] * ka + b[2] * kb) * alt
      arcs[o + 3] = t
      arcs[o + 4] = ai * 0.19
    }
  })

  const k = latLonToVec(24.86, 67.0)
  const marker = new Float32Array([k[0], k[1], k[2], 3, 3.0, 0])

  globeGeometry = { points, arcs, marker }
  return globeGeometry
}

const GLOBE_POINT_VS = `
attribute vec3 aPos;
attribute float aKind;
attribute float aSize;
attribute float aSeed;
uniform mat3 uRot;
uniform vec2 uScale;
uniform float uTime;
uniform float uLight;
uniform float uPointScale;
varying vec4 vColor;
varying float vKind;

void main() {
  vec3 p = uRot * aPos;
  float front = p.z * 0.5 + 0.5;
  // Backface dim plus fresnel style fade toward the limb.
  float fade = (0.10 + 0.90 * pow(front, 2.1))
    * (0.55 + 0.45 * pow(clamp(p.z, 0.0, 1.0), 0.6));

  vec3 darkCol;
  vec3 lightCol;
  float alpha;
  if (aKind < 0.5) {
    darkCol = vec3(0.08, 0.42, 0.55); alpha = 0.28;
    lightCol = vec3(0.10, 0.28, 0.33);
  } else if (aKind < 1.5) {
    darkCol = vec3(0.25, 0.85, 0.95); alpha = 0.95;
    lightCol = vec3(0.03, 0.30, 0.36);
  } else if (aKind < 2.5) {
    darkCol = vec3(1.00, 0.88, 0.62);
    lightCol = vec3(0.75, 0.42, 0.08);
    alpha = 0.80 + 0.20 * sin(uTime * 2.0 + aSeed * 40.0);
  } else {
    darkCol = vec3(1.00, 0.85, 0.45);
    lightCol = vec3(0.85, 0.45, 0.05);
    alpha = 1.0;
    fade = smoothstep(-0.12, 0.28, p.z);
  }
  if (aKind < 2.5 && uLight > 0.5) alpha *= 0.92;
  vColor = vec4(mix(darkCol, lightCol, uLight), alpha * fade);
  vKind = aKind;

  float size = uPointScale * aSize * (0.72 + 0.50 * front);
  if (aKind > 2.5) size = uPointScale * aSize * (1.0 + 0.22 * sin(uTime * 3.0));
  gl_PointSize = size;
  gl_Position = vec4(p.xy * uScale, -p.z * 0.45, 1.0);
}
`

const GLOBE_POINT_FS = `
precision highp float;
varying vec4 vColor;
varying float vKind;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float a = vColor.a;
  if (vKind > 2.5) {
    float ring = 1.0 - smoothstep(0.05, 0.20, abs(d - 0.72));
    float core = 1.0 - smoothstep(0.18, 0.34, d);
    a *= max(ring, core);
  } else {
    a *= 1.0 - smoothstep(0.72, 1.0, d);
  }
  if (a < 0.012) discard;
  gl_FragColor = vec4(vColor.rgb * a, a);
}
`

const GLOBE_ARC_VS = `
attribute vec3 aPos;
attribute float aT;
attribute float aOffset;
uniform mat3 uRot;
uniform vec2 uScale;
uniform float uTime;
uniform float uLight;
varying vec4 vColor;

void main() {
  vec3 p = uRot * aPos;
  float backFade = mix(0.06, 1.0, smoothstep(-0.35, 0.15, p.z));
  float head = fract(uTime * 0.14 + aOffset);
  float d = aT - head;
  float pulse = exp(-d * d / (2.0 * 0.10 * 0.10));
  float ends = smoothstep(0.0, 0.06, aT) * (1.0 - smoothstep(0.94, 1.0, aT));
  vec3 base = mix(vec3(0.15, 0.80, 0.95), vec3(0.00, 0.48, 0.58), uLight);
  vec3 col = mix(base, vec3(1.0), pulse * 0.55 * (1.0 - uLight));
  float a = (0.42 + 0.58 * pulse) * backFade * ends;
  vColor = vec4(col, a);
  gl_PointSize = 2.0 + 5.0 * pulse;
  gl_Position = vec4(p.xy * uScale, -p.z * 0.45 - 0.02, 1.0);
}
`

const GLOBE_ARC_FS = `
precision highp float;
uniform float uIsPoint;
varying vec4 vColor;
void main() {
  if (uIsPoint > 0.5 && length(gl_PointCoord - 0.5) > 0.5) discard;
  gl_FragColor = vec4(vColor.rgb * vColor.a, vColor.a);
}
`

export function GlobeCanvas({ size, light, paused, zoom, labels }) {
  const ref = useRef(null)
  const labelRefs = useRef([])
  const propsRef = useRef({ light, paused, zoom })
  useEffect(() => { propsRef.current = { light, paused, zoom } })

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    const gl = getGL(canvas, { alpha: true, antialias: true, depth: true, stencil: false })
    if (!gl) return undefined
    const pointProg = makeProgram(gl, GLOBE_POINT_VS, GLOBE_POINT_FS)
    const arcProg = makeProgram(gl, GLOBE_ARC_VS, GLOBE_ARC_FS)
    if (!pointProg || !arcProg) {
      if (pointProg) gl.deleteProgram(pointProg)
      if (arcProg) gl.deleteProgram(arcProg)
      return undefined
    }
    const geo = getGlobeGeometry()
    const makeBuf = data => {
      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      return buf
    }
    const pointBuf = makeBuf(geo.points)
    const arcBuf = makeBuf(geo.arcs)
    const markerBuf = makeBuf(geo.marker)
    const PU = uniformLocs(gl, pointProg, ['uRot', 'uScale', 'uTime', 'uLight', 'uPointScale'])
    const AU = uniformLocs(gl, arcProg, ['uRot', 'uScale', 'uTime', 'uLight', 'uIsPoint'])
    const pLocs = {
      aPos: gl.getAttribLocation(pointProg, 'aPos'),
      aKind: gl.getAttribLocation(pointProg, 'aKind'),
      aSize: gl.getAttribLocation(pointProg, 'aSize'),
      aSeed: gl.getAttribLocation(pointProg, 'aSeed'),
    }
    const aLocs = {
      aPos: gl.getAttribLocation(arcProg, 'aPos'),
      aT: gl.getAttribLocation(arcProg, 'aT'),
      aOffset: gl.getAttribLocation(arcProg, 'aOffset'),
    }
    const bindPoints = buf => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      const stride = 6 * 4
      const set = (loc, n, off) => {
        if (loc < 0) return
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride, off)
      }
      set(pLocs.aPos, 3, 0)
      set(pLocs.aKind, 1, 12)
      set(pLocs.aSize, 1, 16)
      set(pLocs.aSeed, 1, 20)
    }
    const unbindPoints = () => {
      for (const loc of Object.values(pLocs)) if (loc >= 0) gl.disableVertexAttribArray(loc)
    }

    const vis = watchVisibility(canvas)
    let dims = null
    let needsFit = true
    const unwatch = watchResize(canvas, () => { needsFit = true })

    // Start facing Karachi (lon 67), tilted toward the viewer.
    let angle = (-67 * Math.PI) / 180
    const tilt = 0.34
    let time = 0
    let last = performance.now()
    let raf = 0

    const frame = now => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!vis.visible || document.hidden) return
      if (needsFit || !dims) {
        dims = fitCanvas(canvas, 2)
        needsFit = false
        if (!dims) return
      }
      const props = propsRef.current
      if (!props.paused) {
        time += dt
        angle += dt * 0.055
      }
      const zoomV = clamp(props.zoom === undefined ? 0 : props.zoom, 0, 1)
      const radius = 0.62 + 0.38 * zoomV
      const minDim = Math.min(dims.cssW, dims.cssH)
      const scaleX = (radius * minDim) / dims.cssW
      const scaleY = (radius * minDim) / dims.cssH
      const lightV = props.light ? 1 : 0
      const pointScale = clamp(minDim / 150, 2.2, 7) * dims.dpr

      // R = Rx(tilt) * Ry(angle), column major for uniformMatrix3fv.
      const c = Math.cos(angle)
      const s = Math.sin(angle)
      const ct = Math.cos(tilt)
      const st = Math.sin(tilt)
      const rot = new Float32Array([
        c, st * s, -ct * s,
        0, ct, st,
        s, -st * c, ct * c,
      ])

      // Anchor labels to surface points, hide on the backside.
      if (labels) labels.forEach(([, lat, lon], li) => {
        const el = labelRefs.current[li]
        if (!el) return
        const v = latLonToVec(lat, lon)
        const px = c * v[0] + s * v[2]
        const py = st * s * v[0] + ct * v[1] - st * c * v[2]
        const pz = -ct * s * v[0] + st * v[1] + ct * c * v[2]
        const o = Math.min(1, Math.max(0, (pz - 0.12) / 0.33))
        el.style.left = (50 + px * scaleX * 50) + '%'
        el.style.top = (50 - py * scaleY * 50) + '%'
        el.style.opacity = o
        el.style.visibility = o <= 0 ? 'hidden' : 'visible'
      })

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clearDepth(1)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.enable(gl.DEPTH_TEST)
      gl.depthFunc(gl.LESS)

      gl.useProgram(pointProg)
      gl.uniformMatrix3fv(PU.uRot, false, rot)
      gl.uniform2f(PU.uScale, scaleX, scaleY)
      gl.uniform1f(PU.uTime, time)
      gl.uniform1f(PU.uLight, lightV)
      gl.uniform1f(PU.uPointScale, pointScale)
      gl.depthMask(true)
      bindPoints(pointBuf)
      gl.drawArrays(gl.POINTS, 0, GLOBE_POINTS)
      unbindPoints()

      gl.useProgram(arcProg)
      gl.uniformMatrix3fv(AU.uRot, false, rot)
      gl.uniform2f(AU.uScale, scaleX, scaleY)
      gl.uniform1f(AU.uTime, time)
      gl.uniform1f(AU.uLight, lightV)
      gl.depthMask(false)
      gl.bindBuffer(gl.ARRAY_BUFFER, arcBuf)
      if (aLocs.aPos >= 0) {
        gl.enableVertexAttribArray(aLocs.aPos)
        gl.vertexAttribPointer(aLocs.aPos, 3, gl.FLOAT, false, 20, 0)
      }
      if (aLocs.aT >= 0) {
        gl.enableVertexAttribArray(aLocs.aT)
        gl.vertexAttribPointer(aLocs.aT, 1, gl.FLOAT, false, 20, 12)
      }
      if (aLocs.aOffset >= 0) {
        gl.enableVertexAttribArray(aLocs.aOffset)
        gl.vertexAttribPointer(aLocs.aOffset, 1, gl.FLOAT, false, 20, 16)
      }
      gl.uniform1f(AU.uIsPoint, 0)
      for (let i = 0; i < ARC_CITIES.length; i++) {
        gl.drawArrays(gl.LINE_STRIP, i * (ARC_SEGMENTS + 1), ARC_SEGMENTS + 1)
      }
      // Pulse heads as round points so the travelling pulse reads at size.
      gl.uniform1f(AU.uIsPoint, 1)
      gl.drawArrays(gl.POINTS, 0, ARC_CITIES.length * (ARC_SEGMENTS + 1))
      for (const loc of Object.values(aLocs)) if (loc >= 0) gl.disableVertexAttribArray(loc)

      // Karachi marker last, on top of arcs.
      gl.useProgram(pointProg)
      bindPoints(markerBuf)
      gl.drawArrays(gl.POINTS, 0, 1)
      unbindPoints()

      gl.depthMask(true)
      gl.disable(gl.DEPTH_TEST)
      gl.disable(gl.BLEND)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      unwatch()
      vis.disconnect()
      gl.deleteBuffer(pointBuf)
      gl.deleteBuffer(arcBuf)
      gl.deleteBuffer(markerBuf)
      gl.deleteProgram(pointProg)
      gl.deleteProgram(arcProg)
    }
  }, [])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={ref}
        aria-hidden="true"
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          maxWidth: size || undefined,
          maxHeight: size || undefined,
          aspectRatio: '1 / 1',
          marginInline: 'auto',
        }}
      />
      {(labels || []).map(([name], li) => (
        <span key={name} ref={el => { labelRefs.current[li] = el }} className="globelab">{name}</span>
      ))}
    </div>
  )
}

// -------------------------------------------------------------- Starfield
// Absolute inset canvas: fbm teal nebula fog plus two hash grid star
// layers and a sparse bright layer, all drifting slowly. Edges fade to
// transparent so it blends into the section background.

const STARFIELD_FS = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}

float starLayer(vec2 p, float scale, float density, float t) {
  vec2 g = p * scale;
  vec2 id = floor(g);
  vec2 f = fract(g);
  float h = hash(id);
  if (h < density) return 0.0;
  vec2 centre = vec2(hash(id + 7.1), hash(id + 3.7));
  float dist = length(f - centre);
  float twinkle = 0.55 + 0.45 * sin(t * (1.5 + h * 3.0) + h * 80.0);
  float s = exp(-dist * dist * 220.0) * twinkle;
  return s * smoothstep(density, 1.0, h);
}

void main() {
  vec2 asp = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * asp;
  vec2 drift = vec2(uTime * 0.008, uTime * 0.003);

  float fog = fbm(p * 2.6 + drift);
  float fog2 = fbm(p * 5.5 - drift * 1.7 + 3.7);
  vec3 base = mix(vec3(0.004, 0.043, 0.071), vec3(0.008, 0.078, 0.110), vUv.y);
  vec3 col = mix(base, vec3(0.015, 0.23, 0.27), smoothstep(0.42, 0.85, fog) * 0.75);
  col += vec3(0.02, 0.35, 0.42) * pow(smoothstep(0.55, 0.95, fog2), 2.0) * 0.35;
  col += vec3(0.10, 0.55, 0.65) * pow(clamp((fog - 0.68) / 0.32, 0.0, 1.0), 2.0) * 0.18;

  vec2 sp = p + vec2(uTime * 0.002, 0.0);
  float stars = starLayer(sp, 55.0, 0.72, uTime) * 0.85
    + starLayer(sp + 4.7, 110.0, 0.82, uTime) * 0.55
    + starLayer(sp + 9.2, 28.0, 0.93, uTime) * 1.1;
  col += vec3(0.81, 0.94, 1.0) * stars;

  float edgeFade = smoothstep(0.0, 0.16, vUv.y) * (1.0 - smoothstep(0.84, 1.0, vUv.y))
    * smoothstep(0.0, 0.05, vUv.x) * (1.0 - smoothstep(0.95, 1.0, vUv.x));
  gl_FragColor = vec4(col * edgeFade, edgeFade);
}
`

export function Starfield({ className }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    const gl = getGL(canvas, { alpha: true, antialias: false, depth: false, stencil: false })
    if (!gl) return undefined
    const prog = makeProgram(gl, QUAD_VS, STARFIELD_FS)
    if (!prog) return undefined
    const quad = makeQuad(gl)
    const U = uniformLocs(gl, prog, ['uRes', 'uTime'])

    const vis = watchVisibility(canvas)
    let dims = null
    let needsFit = true
    const unwatch = watchResize(canvas, () => { needsFit = true })

    let raf = 0
    let last = performance.now()
    let time = 0
    const frame = now => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!vis.visible || document.hidden) return
      if (needsFit || !dims) {
        dims = fitCanvas(canvas, 1.5)
        needsFit = false
        if (!dims) return
      }
      time += dt
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.useProgram(prog)
      gl.uniform2f(U.uRes, dims.cssW, dims.cssH)
      gl.uniform1f(U.uTime, time)
      drawQuad(gl, prog, quad)
      gl.disable(gl.BLEND)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      unwatch()
      vis.disconnect()
      gl.deleteBuffer(quad)
      gl.deleteProgram(prog)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      className={className}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
    />
  )
}
