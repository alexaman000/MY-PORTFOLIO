"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The elastic layer under Scatter List. The entries' text is drawn again on a WebGL canvas (the DOM copy turns
 * transparent but stays for links, hover, focus and screen readers), each entry on a fine mesh. Every entry has a
 * follower on a spring that chases it; the gap between the two is how far the entry stretches. The front of the text
 * moves with the entry, the back trails behind by the gap and the top and bottom edges a little more, so a gliding
 * title bends like a sheet pulled through water, with a light motion blur along the stretch. When the entry stops the
 * spring pulls the text back together, a touch past and back, and it rests crisp, pixel for pixel on the DOM text.
 * It runs only while something moves.
 */

export type ElasticSettings = { stretch: number; blur: number; aberration: number };

const VERT = `#version 300 es
in vec2 aPos;
uniform vec4 uRect;  // device pixels from the top left: x, y, width, height
uniform vec4 uSlot;  // the entry's slot in the atlas: u0, v0, u1, v1
uniform vec2 uView;
uniform vec2 uLead;  // how far the entry is ahead of its follower, device pixels, y down
uniform float uBack; // this copy's extra trail, for the motion blur
out vec2 vUv;
void main() {
  vec2 local = aPos * uRect.zw;
  vec2 p = uRect.xy + local;
  float len = length(uLead);
  if (len > 0.001) {
    vec2 dir = uLead / len;
    vec2 side = vec2(-dir.y, dir.x);
    vec2 c = local - uRect.zw * 0.5;
    // How far back along the motion a point is (0 at the front, 1 at the back), and how far out to the side.
    float along = 0.5 * (abs(dir.x) * uRect.z + abs(dir.y) * uRect.w);
    float across = 0.5 * (abs(side.x) * uRect.z + abs(side.y) * uRect.w);
    float t = clamp(0.5 - dot(c, dir) / (2.0 * along), 0.0, 1.0);
    float s = clamp(dot(c, side) / across, -1.0, 1.0);
    // The back trails most, the edges a little more than the middle, so the text bows as it's pulled.
    float lag = t * t * 0.85 + s * s * 0.15 * (0.4 + 0.6 * t);
    p -= uLead * (lag + uBack);
  }
  vUv = mix(uSlot.xy, uSlot.zw, aPos);
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uAtlas;
uniform vec3 uInk;
uniform float uAlpha;
uniform vec2 uSplit; // the chromatic split, in atlas units: red one way along the stretch, blue the other
out vec4 o;
void main() {
  float r = texture(uAtlas, vUv + uSplit).a;
  float g = texture(uAtlas, vUv).a;
  float b = texture(uAtlas, vUv - uSplit).a;
  o = vec4(uInk * vec3(r, g, b), max(r, max(g, b))) * uAlpha;
}`;

const PAD = 8; // device pixels around each entry in the atlas, for glyphs that overhang their box
const GX = 32; // mesh columns
const GY = 8; // mesh rows
const COPIES = 8; // copies drawn along the stretch for the motion blur

type Slot = { x: number; y: number; w: number; h: number };

export function createElasticLayer(
  box: HTMLElement,
  canvas: HTMLCanvasElement,
  list: HTMLElement,
  entries: HTMLElement[],
  settings: () => ElasticSettings
) {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("ScatterList shader:", gl.getShaderInfoLog(s));
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, "aPos");
  gl.linkProgram(prog);
  const u = Object.fromEntries(
    ["uRect", "uSlot", "uView", "uLead", "uBack", "uAtlas", "uInk", "uAlpha", "uSplit"].map((n) => [
      n,
      gl.getUniformLocation(prog, n),
    ])
  );

  // One mesh for every entry: a grid from 0 to 1, fine enough to bend smoothly.
  const verts: number[] = [];
  for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) verts.push(x / GX, y / GY);
  const idx: number[] = [];
  for (let y = 0; y < GY; y++)
    for (let x = 0; x < GX; x++) {
      const a = y * (GX + 1) + x;
      idx.push(a, a + 1, a + GX + 1, a + 1, a + GX + 2, a + GX + 1);
    }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

  // The text's colour comes from the field (the list itself turns transparent, so never read it from there); focus
  // rings keep it through --ink.
  const ink = getComputedStyle(box).color;
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.fillStyle = ink;
  probe.fillRect(0, 0, 1, 1);
  const inkRGB = Array.from(probe.getImageData(0, 0, 1, 1).data.slice(0, 3)).map((v) => v / 255);
  list.style.setProperty("--ink", ink);
  list.style.color = "transparent";

  let W = 0;
  let H = 0;
  let dpr = 1;
  const atlas = gl.createTexture()!;
  let atlasW = 1;
  let atlasH = 1;
  let slots: Slot[] = [];

  // Each entry's text drawn into one atlas at the screen's pixel density, word by word where the DOM put each word, so
  // the canvas copy lines up with the real text exactly.
  const paintAtlas = () => {
    const c = document.createElement("canvas");
    const sizes = entries.map((el) => ({
      w: Math.max(1, Math.ceil(el.offsetWidth * dpr) + PAD * 2),
      h: Math.max(1, Math.ceil(el.offsetHeight * dpr) + PAD * 2),
    }));
    const width = Math.min(4096, Math.max(1024, ...sizes.map((s) => s.w)));
    let x = 0;
    let y = 0;
    let row = 0;
    slots = sizes.map((s) => {
      if (x + s.w > width) {
        x = 0;
        y += row;
        row = 0;
      }
      const slot = { x, y, w: s.w, h: s.h };
      x += s.w;
      row = Math.max(row, s.h);
      return slot;
    });
    atlasW = width;
    atlasH = Math.max(1, y + row);
    c.width = atlasW;
    c.height = atlasH;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.textBaseline = "alphabetic";
    const range = document.createRange();
    entries.forEach((el, i) => {
      const at = el.getBoundingClientRect();
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const cs = getComputedStyle(node.parentElement!);
        const size = parseFloat(cs.fontSize);
        g.font = `${cs.fontStyle} ${cs.fontWeight} ${size * dpr}px ${cs.fontFamily}`;
        const track = parseFloat(cs.letterSpacing) || 0;
        if ("letterSpacing" in g)
          (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${track * dpr}px`;
        const content = node.textContent ?? "";
        for (const m of content.matchAll(/\S+/g)) {
          range.setStart(node, m.index!);
          range.setEnd(node, m.index! + m[0].length);
          const r = range.getClientRects()[0];
          if (!r) continue;
          const mt = g.measureText(m[0]);
          const asc = mt.fontBoundingBoxAscent / dpr;
          const desc = mt.fontBoundingBoxDescent / dpr;
          const base = r.top - at.top + (r.height - asc - desc) / 2 + asc;
          g.fillText(m[0], slots[i].x + PAD + (r.left - at.left) * dpr, slots[i].y + PAD + base * dpr);
        }
      }
    });
    range.detach();
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  // Where each entry is right now, in CSS pixels, and how strongly it shows (the opening fade).
  const place = (el: HTMLElement) => {
    const h = el.offsetHeight;
    const x = Number(gsap.getProperty(el, "x")) || 0;
    const y = (Number(gsap.getProperty(el, "y")) || 0) + ((Number(gsap.getProperty(el, "yPercent")) || 0) * h) / 100;
    const o = Number(gsap.getProperty(el, "opacity"));
    return { x, y, w: el.offsetWidth, h, o: Number.isFinite(o) ? o : 1 };
  };

  // Every entry rests at full ink. Hovering or focusing one keeps it crisp and fades the rest, eased like the DOM
  // version.
  const DIM = 0.2;
  const FADE = 0.3; // seconds, on an ease in and out
  const glow = entries.map(() => ({ now: 1, from: 1, goal: 1, t0: 0 }));
  const lit = new Set<number>();
  const relight = () => {
    const t = performance.now();
    glow.forEach((g, k) => {
      const goal = lit.size === 0 || lit.has(k) ? 1 : DIM;
      if (goal === g.goal) return;
      // Start the new fade from wherever the last one had got to, so quick hovers never jump.
      g.from = g.now;
      g.goal = goal;
      g.t0 = t;
    });
    kick(FADE * 1000 + 200);
  };
  const lights = entries.map((el, i) => {
    const on = () => (lit.add(i), relight());
    const off = () => {
      if (el.matches(":hover") || el.matches(":focus-within")) return;
      lit.delete(i);
      relight();
    };
    el.addEventListener("pointerenter", on);
    el.addEventListener("pointerleave", off);
    el.addEventListener("focusin", on);
    el.addEventListener("focusout", off);
    return () => {
      el.removeEventListener("pointerenter", on);
      el.removeEventListener("pointerleave", off);
      el.removeEventListener("focusin", on);
      el.removeEventListener("focusout", off);
    };
  });

  // Each entry's follower, on a spring a little under critical damping: it trails a gliding entry, which is the
  // stretch, and swings a touch past when the entry stops, which is the snap back.
  const follow = entries.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, fresh: true }));
  const K = 140;
  const C = 2 * Math.sqrt(K) * 0.62;
  const spring = (dt: number) => {
    let moving = false;
    entries.forEach((el, i) => {
      const p = place(el);
      const f = follow[i];
      // A jump (a re-deal on resize) moves the follower with it instead of stretching across the screen.
      if (f.fresh || Math.hypot(p.x - f.x, p.y - f.y) > 600) {
        f.x = p.x;
        f.y = p.y;
        f.vx = f.vy = 0;
        f.fresh = false;
        return;
      }
      const n = Math.ceil(dt / (1 / 240));
      const h = dt / n;
      for (let k = 0; k < n; k++) {
        f.vx += (K * (p.x - f.x) - C * f.vx) * h;
        f.vy += (K * (p.y - f.y) - C * f.vy) * h;
        f.x += f.vx * h;
        f.y += f.vy * h;
      }
      if (Math.abs(p.x - f.x) + Math.abs(p.y - f.y) > 0.05 || Math.abs(f.vx) + Math.abs(f.vy) > 0.5) moving = true;
    });
    return moving;
  };

  const show = () => {
    const { stretch, blur, aberration } = settings();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    // Added up, so the motion blur's copies average out; entries rarely overlap.
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.uniform1i(u.uAtlas, 0);
    gl.uniform3f(u.uInk, inkRGB[0], inkRGB[1], inkRGB[2]);
    gl.uniform2f(u.uView, canvas.width, canvas.height);
    entries.forEach((el, i) => {
      const s = slots[i];
      if (!s) return;
      const p = place(el);
      const a = p.o * glow[i].now;
      if (a <= 0.001) return;
      const f = follow[i];
      // The stretch: about half the spring's lag, kept within the entry's height.
      let lx = (p.x - f.x) * 0.5 * stretch;
      let ly = (p.y - f.y) * 0.5 * stretch;
      const len = Math.hypot(lx, ly);
      const most = Math.max(1, p.h) * Math.max(stretch, 0.01);
      if (len > most) {
        lx *= most / len;
        ly *= most / len;
      }
      gl.uniform4f(u.uRect, Math.round(p.x * dpr) - PAD, Math.round(p.y * dpr) - PAD, s.w, s.h);
      gl.uniform4f(u.uSlot, s.x / atlasW, s.y / atlasH, (s.x + s.w) / atlasW, (s.y + s.h) / atlasH);
      gl.uniform2f(u.uLead, lx * dpr, ly * dpr);
      // Chromatic aberration while it moves: the colours split along the stretch, growing with it up to a few pixels
      // (inside the atlas padding), and close to nothing as the entry lands.
      const stretched = Math.hypot(lx, ly) * dpr;
      const split = Math.min(stretched * 0.12 * aberration, 6);
      gl.uniform2f(
        u.uSplit,
        stretched > 0.001 ? ((lx * dpr) / stretched) * (split / atlasW) : 0,
        stretched > 0.001 ? ((ly * dpr) / stretched) * (split / atlasH) : 0
      );
      const copies = Math.hypot(lx, ly) > 0.5 && blur > 0 ? COPIES : 1;
      gl.uniform1f(u.uAlpha, a / copies);
      for (let k = 0; k < copies; k++) {
        gl.uniform1f(u.uBack, copies > 1 ? (k / (copies - 1)) * 0.22 * blur : 0);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
    });
    gl.disable(gl.BLEND);
  };

  const layout = () => {
    W = box.clientWidth;
    H = box.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    follow.forEach((f) => (f.fresh = true));
    paintAtlas();
  };

  // The loop rides GSAP's ticker, so it draws after the tweens have moved the entries, and runs only while something
  // moves: a shuffle, a hover, and until every entry has sprung back. Then nothing until the next input.
  let busyUntil = 0;
  let running = false;
  let visible = true;
  let then = 0;
  let disposed = false;
  const tick = () => {
    const now = performance.now();
    const dt = Math.min(1 / 20, Math.max(1 / 240, (now - then) / 1000));
    then = now;
    let glowing = false;
    glow.forEach((g) => {
      const p = Math.min(1, (now - g.t0) / (FADE * 1000));
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // cubic in and out
      g.now = g.from + (g.goal - g.from) * e;
      if (p < 1) glowing = true;
    });
    const moving = spring(dt);
    if (!visible || (now > busyUntil && !moving && !glowing)) {
      gsap.ticker.remove(tick);
      running = false;
      glow.forEach((g) => (g.now = g.goal));
      follow.forEach((f) => (f.fresh = true));
      spring(dt);
    }
    show();
  };
  const kick = (ms: number) => {
    const now = performance.now();
    busyUntil = Math.max(busyUntil, now + ms);
    if (running || !visible || disposed) return;
    running = true;
    then = now;
    gsap.ticker.add(tick);
  };

  const io = new IntersectionObserver(([e]) => {
    visible = Boolean(e?.isIntersecting);
    if (visible) show();
  });
  io.observe(box);

  layout();
  show();
  document.fonts.ready.then(() => {
    if (disposed) return;
    paintAtlas();
    show();
  });

  return {
    /** Keep the layer drawing for at least this long. */
    kick,
    /** Size everything again, after the field has been resized. */
    resize() {
      layout();
      show();
    },
    dispose() {
      disposed = true;
      gsap.ticker.remove(tick);
      io.disconnect();
      lights.forEach((off) => off());
      list.style.color = "";
      list.style.removeProperty("--ink");
      // Free what we made, but keep the context: React's dev double mount hands the same canvas back.
      gl.deleteTexture(atlas);
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.clearColor(0, 0, 0, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
  };
}

gsap.registerPlugin(useGSAP);

export type ScatterItem = {
  title: string;
  /** A line under the title. */
  note?: string;
  href?: string;
  /** Optional interactive action when clicked instead of navigating to href. */
  onSelect?: () => void;
};

type Props = {
  items: ScatterItem[];
  /** How long a shuffle takes, in seconds. */
  duration?: number;
  /** Draw the text on an elastic layer (WebGL): a gliding title stretches and bows along its path, with a light motion
   *  blur, and springs back crisp when it lands. Off, or without WebGL, the plain text glides. */
  elastic?: boolean;
  /** How far a gliding entry stretches, 0 to 2. */
  stretch?: number;
  /** How much motion blur along the stretch, 0 to 2. */
  blur?: number;
  /** How far the colours split apart while an entry moves, 0 to 2. */
  aberration?: number;
  /** Show the Scatter and List switch in the top right corner. */
  toggle?: boolean;
  /** Optional callback fired whenever an item is clicked. */
  onItemClick?: (item: ScatterItem, index: number) => void;
  /** Anything to show over the field, like a heading. */
  children?: ReactNode;
  className?: string;
};

/** The hidden grid the entries are dealt into, by screen width: columns and rows. */
const grid = (w: number) => (w >= 1024 ? [4, 3] : w >= 640 ? [3, 4] : [2, 6]);

/**
 * A list scattered across one screen. On arrival every entry is dealt out from one point to its own cell of a hidden
 * grid, so none overlap; a scroll, a swipe or a click on the empty field deals them all again and they glide there
 * together. The List switch flies every entry into tidy columns in order, and Scatter (or a scroll) throws them back
 * out. A hovered entry stays crisp while the rest fade.
 */
export function ScatterList({
  items,
  duration = 1,
  elastic = true,
  stretch = 1,
  blur = 1,
  aberration = 1,
  toggle = true,
  onItemClick,
  children,
  className = "",
}: Props) {
  const [mode, setMode] = useState<"scatter" | "list">("scatter");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hasWebGL, setHasWebGL] = useState(elastic);
  const api = useRef<{ arrange: (to: "scatter" | "list") => void } | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const settings = useRef({ stretch, blur, aberration, duration });
  useEffect(() => {
    settings.current = { stretch, blur, aberration, duration };
  });
  // Set up again only when the entries really change, not whenever a parent hands over a new array.
  const itemsKey = items.map((it) => `${it.title}\u0000${it.note ?? ""}\u0000${it.href ?? ""}`).join("\u0001");

  useGSAP(
    () => {
      const box = field.current!;
      const entries = gsap.utils.toArray<HTMLElement>("[data-entry]", box);
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let busy = false;
      let last = 0;
      let hasDealt = false;
      let currentMode: "scatter" | "list" = "scatter";

      // A new deal: shuffle the cells, then put each entry at a random spot inside its cell, inset from the edges.
      const deal = () => {
        const W = box.clientWidth;
        const H = box.clientHeight;
        const [cols, rows] = grid(W);
        const padX = W * 0.03;
        const top = H * 0.16;
        const cw = (W - padX * 2) / cols;
        const ch = (H - top - H * 0.06) / rows;
        const cells = gsap.utils.shuffle([...Array(cols * rows).keys()]);
        return entries.map((el, i) => {
          const c = cells[i % cells.length];
          const room = Math.max(0, cw - el.offsetWidth - 12);
          const roomY = Math.max(0, ch - el.offsetHeight - 12);
          const col = c % cols;
          const row = Math.floor(c / cols);
          return {
            x: padX + col * cw + 6 + Math.random() * room,
            y: top + row * ch + 6 + Math.random() * roomY,
          };
        });
      };

      // Tidy columns in order for List mode.
      const tidy = () => {
        const W = box.clientWidth;
        const H = box.clientHeight;
        const cols = W >= 1024 ? (entries.length <= 4 ? 2 : 3) : W >= 640 ? 2 : entries.length > 5 ? 2 : 1;
        const rows = Math.max(1, Math.ceil(entries.length / cols));
        const padX = W * 0.04;
        const top = H * 0.16;
        const cw = (W - padX * 2) / cols;
        const ch = Math.min(112, Math.max(66, (H - top - H * 0.05) / rows));
        return entries.map((_, i) => {
          const col = Math.floor(i / rows);
          const row = i % rows;
          return {
            x: padX + col * cw,
            y: top + row * ch,
          };
        });
      };

      const layer =
        elastic && !reduced && canvas.current && list.current
          ? createElasticLayer(box, canvas.current, list.current, entries, () => settings.current)
          : null;
      setHasWebGL(Boolean(layer));

      const arrange = (to: "scatter" | "list", immediate = false) => {
        currentMode = to;
        const spots = to === "list" ? tidy() : deal();
        const d = immediate || reduced ? 0 : settings.current.duration;
        if (layer) layer.kick(d * 1000 + 1800);
        gsap.killTweensOf(entries);
        if (d === 0) {
          entries.forEach((el, i) => {
            const spot = spots[i];
            if (spot) gsap.set(el, { x: spot.x, y: spot.y, yPercent: 0, opacity: 1 });
          });
          busy = false;
          return;
        }
        busy = true;
        gsap.to(entries, {
          x: (i) => spots[i]?.x ?? 0,
          y: (i) => spots[i]?.y ?? 0,
          yPercent: 0,
          opacity: 1,
          duration: d,
          ease: "power3.out",
          stagger: { each: 0.03, from: "random" },
          onComplete: () => {
            busy = false;
          },
        });
      };

      api.current = {
        arrange: (to) => {
          arrange(to);
        },
      };

      // Stack entries at one central point before dealing on arrival.
      if (reduced) {
        hasDealt = true;
        arrange("scatter", true);
      } else {
        gsap.set(entries, {
          x: box.clientWidth * 0.42,
          y: box.clientHeight * 0.45,
          yPercent: 0,
          opacity: 0,
        });
      }

      const io = new IntersectionObserver(
        ([entry]) => {
          if (!hasDealt && entry?.isIntersecting) {
            hasDealt = true;
            arrange("scatter");
          }
        },
        { threshold: 0.12 }
      );
      io.observe(box);

      const redeal = () => {
        const now = performance.now();
        if (now - last < 550) return;
        last = now;
        setMode("scatter");
        arrange("scatter");
      };

      const onClick = (e: MouseEvent) => {
        if ((e.target as HTMLElement).closest("[data-entry], button, a, [data-scatter-ignore]")) return;
        redeal();
      };

      const onWheel = () => {
        if (busy) return;
        redeal();
      };

      let touchX = 0;
      let touchY = 0;
      const onPointerDown = (e: PointerEvent) => {
        if (e.pointerType !== "touch") return;
        touchX = e.clientX;
        touchY = e.clientY;
      };
      const onPointerUp = (e: PointerEvent) => {
        if (e.pointerType !== "touch") return;
        const dx = Math.abs(e.clientX - touchX);
        const dy = Math.abs(e.clientY - touchY);
        // Only re-deal on intentional horizontal swipe so vertical page scrolling stays smooth on mobile.
        if (dx > 44 && dx > dy * 1.4) redeal();
      };

      box.addEventListener("click", onClick);
      box.addEventListener("wheel", onWheel, { passive: true });
      box.addEventListener("pointerdown", onPointerDown, { passive: true });
      box.addEventListener("pointerup", onPointerUp, { passive: true });

      let prevW = box.clientWidth;
      let prevH = box.clientHeight;
      const ro = new ResizeObserver(() => {
        const w = box.clientWidth;
        const h = box.clientHeight;
        if (w === prevW && h === prevH) return;
        prevW = w;
        prevH = h;
        layer?.resize();
        if (hasDealt) arrange(currentMode, true);
      });
      ro.observe(box);

      return () => {
        io.disconnect();
        ro.disconnect();
        box.removeEventListener("click", onClick);
        box.removeEventListener("wheel", onWheel);
        box.removeEventListener("pointerdown", onPointerDown);
        box.removeEventListener("pointerup", onPointerUp);
        api.current = null;
        layer?.dispose();
      };
    },
    {
      scope: field,
      dependencies: [itemsKey, elastic],
      revertOnUpdate: true,
    }
  );

  return (
    <div
      ref={field}
      className={cn(
        "relative min-h-[460px] w-full select-none overflow-hidden text-[#171412] sm:min-h-[520px]",
        className
      )}
    >
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />

      {(children || toggle) && (
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-7 sm:pt-6">
          <div data-scatter-ignore>{children}</div>

          {toggle && (
            <div
              data-scatter-ignore
              role="group"
              aria-label="Layout mode"
              className="ml-auto inline-flex items-center gap-1 rounded-full border border-[#171412]/15 bg-[#f6f4f0]/90 p-1 backdrop-blur-sm"
            >
              {(["scatter", "list"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => {
                    setMode(m);
                    api.current?.arrange(m);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full px-3.5 py-1 font-mono-tech text-[11px] uppercase tracking-wider transition-colors",
                    mode === m ? "bg-[#171412] text-[#f6f4f0]" : "text-[#6e655e] hover:text-[#171412]"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <ul ref={list} className="pointer-events-none absolute inset-0 z-10 m-0 list-none p-0">
        {items.map((item, i) => {
          const dimFallback = !hasWebGL && hoveredIdx !== null && hoveredIdx !== i;
          const inner = (
            <>
              <span className="block font-display text-sm font-black leading-tight tracking-tight sm:text-xl lg:text-2xl">
                {item.title}
              </span>
              {item.note && (
                <span className="mt-1 block font-mono-tech text-[9.5px] uppercase tracking-wider opacity-70 sm:text-xs">
                  {item.note}
                </span>
              )}
            </>
          );

          const sharedClass =
            "block w-full rounded-sm text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink,#171412)]";

          return (
            <li
              key={`${item.title}-${i}`}
              data-entry
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx((prev) => (prev === i ? null : prev))}
              onFocus={() => setHoveredIdx(i)}
              onBlur={() => setHoveredIdx((prev) => (prev === i ? null : prev))}
              style={dimFallback ? { opacity: 0.2 } : undefined}
              className="pointer-events-auto absolute left-0 top-0 max-w-[144px] transition-opacity duration-300 sm:max-w-[215px] lg:max-w-[255px]"
            >
              {item.onSelect || onItemClick ? (
                <button
                  type="button"
                  onClick={() => {
                    item.onSelect?.();
                    onItemClick?.(item, i);
                  }}
                  className={sharedClass}
                >
                  {inner}
                </button>
              ) : item.href ? (
                <a
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className={sharedClass}
                >
                  {inner}
                </a>
              ) : (
                <div className="text-left">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
