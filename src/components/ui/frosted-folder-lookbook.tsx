"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/* Frosted Folder Lookbook: a translucent plastic document folder on a table. It turns
   toward the pointer, a sheen crosses the plastic and the clips catch the light. Hovering
   lifts the prints inside. Opening it pulls the binder clip off, swings the cover round its
   spine until it lands, and slides the prints out over the table; closing puts it all back. */

export type FolderSheet = {
  /** Portrait photo, about 3:4. Optional if `visual` is provided. */
  image?: string
  /** Optional React visual rendered inside the print frame instead of an img. */
  visual?: React.ReactNode
  alt?: string
  /** Small caps label, e.g. "Look 01". */
  code?: string
  title: string
  detail?: string
}

export type FrostedFolderLookbookProps = {
  /** Cover title, set in spaced capitals. */
  title?: string
  subtitle?: string
  /** Third cover line, e.g. a place and a year. */
  line?: string
  /** Small line at the bottom-left of the cover. */
  footer?: string
  /** Liquid chrome wordmark at the bottom-right of the cover. Keep it short. */
  wordmark?: string
  /** The sheets inside; the first four are used. */
  sheets?: FolderSheet[]
  openLabel?: string
  closeLabel?: string
  /** Plastic colour. */
  tint?: string
  /** Sheet paper colour. */
  paper?: string
  /** Stage colour. */
  background?: string
  /** Editorial surface mode ('dark' preserves dark table; 'editorial' matches warm paper & ink). */
  surface?: "dark" | "editorial"
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Callback when a sheet print is clicked (especially while open). */
  onSheetClick?: (sheet: FolderSheet, index: number) => void
  height?: string
  className?: string
}

const SITE = "https://kedhar-components.pages.dev/frosted-folder-lookbook/"

const DEFAULT_SHEETS: FolderSheet[] = [
  { image: SITE + "look-1.webp", alt: "Model in an oversized slate shell jacket", code: "Look 01", title: "Shell Jacket", detail: "Slate ripstop" },
  { image: SITE + "look-2.webp", alt: "Model seated in a pale blue knit and wide trousers", code: "Look 02", title: "Ice Knit", detail: "Brushed merino" },
  { image: SITE + "look-3.webp", alt: "Black cargo trousers with straps, mid stride", code: "Look 03", title: "Strap Cargo", detail: "Matte nylon" },
  { image: SITE + "look-4.webp", alt: "Model in a long translucent teal raincoat", code: "Look 04", title: "Rain Coat", detail: "Frosted teal" },
]

// #region geometry
/* Pure layout and motion maths: no DOM. The scene is a flat lay seen from above, so nothing "falls":
   things slide on the table, swing on the spine and settle on springs. step() advances the springs,
   pose() turns their state into positions. */
const ASPECT = 0.75
const SPINE = 0.07
const HINT_H = 26
const PRINT_RATIO = 1.36
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/* Blank pages that stay in the folder: centre offset, size (fractions of the folder) and angle. */
const PAPER = [
  { dx: 0.05, dy: -0.04, w: 0.9, h: 0.955, r: -1.6 },
  { dx: 0.062, dy: 0.004, w: 0.94, h: 0.93, r: 1.1 },
  { dx: 0.055, dy: 0.036, w: 0.86, h: 0.96, r: -0.5 },
]
/* The prints on top of them: sideways offset (of the folder width) and angle of each in the stack. */
const STACK = [
  { dx: -0.02, r: -2.2 },
  { dx: 0.025, r: 1.4 },
  { dx: -0.01, r: -0.8 },
  { dx: 0.015, r: 0.6 },
]
const SPREAD_R = [-3, 1.6, -1.4, 2.8]

function layoutFor(W: number, H: number, n: number) {
  const compact = W < 700
  const g = compact ? 16 : W < 1100 ? 40 : 56
  const vp = compact ? 18 : 28
  // the folder sits midway between the top of the stage and the hint under it
  const cy = (H - vp - HINT_H) / 2
  const areaH = cy * 2 - vp * 2
  // wide stages fit the open spread and the set-aside clip beside it; on phones the opened cover hangs off the left edge
  const fh = Math.max(
    120,
    Math.round(
      compact
        ? Math.min(areaH / 1.14, (W - g * 2) / 1.1 / ASPECT)
        : Math.min(areaH / 1.3, H * 0.66, (W / 2 - g) / 1.23 / ASPECT)
    )
  )
  const fw = Math.round(fh * ASPECT)
  const closed = { x: W / 2 - fw / 2, y: cy - fh / 2 }
  // prints keep one size, in the folder and on the table
  const cols = compact ? 2 : Math.max(1, n)
  const rows = Math.ceil(Math.max(1, n) / cols)
  const gap = Math.max(12, Math.round(fw * 0.06))
  // a turned print is wider than its box: keep the turned corners inside the gutter too
  const turn = Math.sin(((compact ? 1.5 : 3) * Math.PI) / 180) * (PRINT_RATIO / 2)
  const pw = Math.floor(
    Math.min(
      (W - g * 2 - gap * (cols - 1)) / (cols + turn * 2),
      fw * 0.66,
      compact ? (fh * 1.1 - gap * (rows - 1)) / rows / PRINT_RATIO : fw
    )
  )
  const ph = Math.round(pw * PRINT_RATIO)
  const cards = []
  for (let i = 0; i < n; i++) {
    const c = i % cols
    const r = Math.floor(i / cols)
    const inRow = Math.min(cols, n - r * cols)
    cards.push({
      x: W / 2 + (c - (inRow - 1) / 2) * (pw + gap),
      y: cy + (r - (rows - 1) / 2) * (ph + gap),
      r: compact ? SPREAD_R[i % 4] * 0.5 : SPREAD_R[i % 4],
    })
  }
  // binder clip: where its jaw sits on the folder edge, and where it comes to rest on the table once pulled off
  const bcW = fw * (compact ? 0.24 : 0.27)
  const jaw = { x: closed.x + fw - (bcW * 8) / 120, y: closed.y + fh * 0.415 }
  const hintTop = H - vp - HINT_H
  const rest = compact
    ? { x: W / 2 + fw * 0.3, y: closed.y + fh + (hintTop - closed.y - fh) * 0.52, r: -16 }
    : { x: jaw.x + fw * 0.43 + bcW * 0.92, y: closed.y + fh * 0.97, r: 18 }
  const via = compact
    ? { x: jaw.x + bcW * 0.55, y: jaw.y + (rest.y - jaw.y) * 0.35 }
    : { x: jaw.x + (rest.x - jaw.x) * 0.85, y: jaw.y }
  return { W, H, compact, g, vp, cy, fw, fh, closed, pw, ph, gap, cards, n, bcW, jaw, rest, via }
}

type Layout = ReturnType<typeof layoutFor>
type Motion = { cover: number; vc: number; clip: number; vk: number; prints: number[]; vp: number[] }

function restState(n: number, open: boolean): Motion {
  const v = open ? 1 : 0
  return {
    cover: v,
    vc: 0,
    clip: v,
    vk: 0,
    prints: Array.from({ length: n }, () => v),
    vp: Array.from({ length: n }, () => 0),
  }
}

/* Advance the springs by ms. Order comes from conditions, not from a clock:
   opening: the clip comes off, then the cover swings and lands, then prints leave from the top of the stack;
   closing: prints go home from the bottom of the stack, then the cover swings shut, then the clip goes back on.
   Returns true once everything is at rest. */
function step(S: Motion, open: boolean, ms: number) {
  const n = S.prints.length
  let left = Math.min(ms, 100) / 1000
  while (left > 1e-6) {
    const dt = Math.min(left, 0.008)
    left -= dt
    // clip: critically damped slide
    const clipTo = open || S.cover > 0.02 ? 1 : 0
    S.vk += ((clipTo - S.clip) * 110 - S.vk * 19) * dt
    S.clip += S.vk * dt
    // cover: swings on the spine toward a point just past the table, so it lands with speed and bounces once or twice
    let home = true
    for (let i = 0; i < n; i++) if (S.prints[i] > 0.06) home = false
    const coverTo = open ? (S.clip > 0.4 || S.cover > 0.001 ? 1.07 : -0.07) : home ? -0.07 : 1.07
    S.vc += ((coverTo - S.cover) * 22 - S.vc * 5.4) * dt
    S.cover += S.vc * dt
    if (S.cover > 1) {
      S.cover = 1
      S.vc = S.vc > 0.3 ? -S.vc * 0.3 : 0
    } else if (S.cover < 0) {
      S.cover = 0
      S.vc = S.vc < -0.3 ? -S.vc * 0.24 : 0
    }
    // prints: each waits for its neighbour to get going, then slides out on a slightly springy pull
    for (let i = 0; i < n; i++) {
      const p = S.prints[i]
      const to = open
        ? (S.cover > 0.56 && (i === n - 1 || S.prints[i + 1] > 0.2)) || p > 0.02
          ? 1
          : 0
        : i === 0 || S.prints[i - 1] < 0.8 || p < 0.98
          ? 0
          : 1
      S.vp[i] += ((to - p) * 90 - S.vp[i] * 15.5) * dt
      S.prints[i] = p + S.vp[i] * dt
    }
  }
  const goal = open ? 1 : 0
  let still = Math.abs(S.clip - goal) < 0.002 && Math.abs(S.vk) < 0.02 && S.cover === goal && S.vc === 0
  for (let i = 0; i < n; i++) if (Math.abs(S.prints[i] - goal) > 0.002 || Math.abs(S.vp[i]) > 0.02) still = false
  if (still) {
    S.clip = goal
    S.vk = 0
    for (let i = 0; i < n; i++) {
      S.prints[i] = goal
      S.vp[i] = 0
    }
  }
  return still
}

/* lift: 0..1, how far a hover has raised the prints inside the closed folder. */
function pose(L: Layout, S: Motion, lift: number) {
  const angle = clamp01(S.cover) * 180
  const cos = Math.cos((angle * Math.PI) / 180)
  // the camera keeps the whole folder centred as the cover unfolds to the left; on phones the back cover stays put
  const leftEdge = L.compact ? 0 : Math.min(0, SPINE * L.fw + (1 - SPINE) * L.fw * cos)
  const bx = L.W / 2 - (leftEdge + L.fw) / 2
  const by = L.closed.y
  const prints = []
  for (let i = 0; i < L.n; i++) {
    const k = STACK[i % 4]
    const p = S.prints[i]
    const pc = clamp01(p)
    const hx = bx + L.fw * (0.535 + k.dx)
    const hy = by + L.fh * (0.04 + i * 0.012) + L.ph / 2 - lift * (1 - clamp01(S.cover * 6)) * (0.06 + 0.012 * i) * L.fh
    const c = L.cards[i]
    // a sliding print swings a little against its direction of travel and straightens as it stops
    const swing = Math.max(-5, Math.min(5, S.vp[i] * 1.5)) * (c.x < hx ? 1 : -1)
    prints.push({
      x: hx + (c.x - hx) * p,
      y: hy + (c.y - hy) * p,
      r: k.r + (c.r - k.r) * p + swing * Math.sin(pc * Math.PI),
      p,
    })
  }
  // clip: along a curve from the jaw position to its resting place, turning as it goes
  const u = Math.max(0, Math.min(1.02, S.clip))
  const jx = (1 - u) * (1 - u) * L.jaw.x + 2 * (1 - u) * u * L.via.x + u * u * L.rest.x
  const jy = (1 - u) * (1 - u) * L.jaw.y + 2 * (1 - u) * u * L.via.y + u * u * L.rest.y
  return {
    bx,
    by,
    angle,
    // the cover is edge-on at 90deg: its printed face and the print order change there, where neither shows
    front: angle < 90,
    // glare as the plastic swings through the light
    flash: Math.sin((angle * Math.PI) / 180) * 0.2,
    clip: { x: jx, y: jy, r: L.rest.r * u },
    prints,
  }
}
// #endregion

const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")"

const CSS =
  ".ffl-root{position:relative;overflow:hidden;width:100%;touch-action:pan-y;background:var(--ffl-bg);color:#f6f4f0;font-family:var(--font-sans,ui-sans-serif,system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif);-webkit-font-smoothing:antialiased;isolation:isolate}" +
  ".ffl-root img{max-width:none}" +
  ".ffl-glow{position:absolute;inset:0;pointer-events:none;background:radial-gradient(52% 46% at 50% 47%,color-mix(in srgb,var(--ffl-tint) 16%,transparent),transparent 72%)}" +
  ".ffl-rig{position:absolute;inset:0;perspective:1900px}" +
  ".ffl-shell{position:absolute;left:0;top:0;perspective:2600px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
  ".ffl-back{position:absolute;inset:0;z-index:1;border-radius:3px 11px 11px 3px;background:linear-gradient(180deg,color-mix(in srgb,var(--ffl-tint) 24%,#1b1715),#171412 34%,#120f0e 70%,color-mix(in srgb,var(--ffl-tint) 28%,#1b1715));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ffl-tint) 42%,transparent),0 36px 70px -28px rgba(23,20,18,.55)}" +
  ".ffl-tab{position:absolute;z-index:1;left:100%;top:52%;width:3.6%;height:25%;margin-left:-1px;border-radius:0 7px 7px 0;background:linear-gradient(180deg,color-mix(in srgb,var(--ffl-tint) 48%,#171412),color-mix(in srgb,var(--ffl-tint) 28%,#171412));box-shadow:inset -1px 0 0 color-mix(in srgb,var(--ffl-tint) 65%,#fff)}" +
  ".ffl-paper{position:absolute;z-index:1;border-radius:2px;background:linear-gradient(180deg,#f6f4f0,#ece8e0);box-shadow:0 0 0 1px rgba(23,20,18,.12),0 6px 16px -8px rgba(23,20,18,.35)}" +
  ".ffl-ruled:after{content:'';position:absolute;inset:9% 11% 12%;background:repeating-linear-gradient(180deg,transparent 0 3.2%,rgba(23,20,18,.09) 3.2% 3.5%)}" +
  ".ffl-sheet{position:absolute;left:0;top:0;z-index:2}" +
  ".ffl-in{position:absolute;inset:0;display:flex;flex-direction:column;padding:var(--ffl-m);background:var(--ffl-paper);border-radius:3px;box-shadow:0 0 0 1px rgba(23,20,18,.16),0 12px 26px -10px rgba(23,20,18,.42);transition:transform .38s cubic-bezier(.2,.8,.2,1),box-shadow .38s}" +
  ".ffl-photo{position:relative;flex:1 1 0;min-height:0;overflow:hidden;border-radius:2px;background:#171412}" +
  ".ffl-photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}" +
  ".ffl-cap{flex:none;display:grid;grid-template-columns:1fr auto;column-gap:8px;row-gap:3px;align-items:baseline;padding-top:var(--ffl-m);color:#171412;font-size:var(--ffl-c);line-height:1.25}" +
  ".ffl-name{font-weight:700;letter-spacing:-.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".ffl-code{font-family:var(--font-mono,monospace);font-size:.76em;letter-spacing:.14em;text-transform:uppercase;color:#ff4829;white-space:nowrap}" +
  ".ffl-det{grid-column:1 / -1;font-family:var(--font-mono,monospace);font-size:.78em;color:#6e655e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".ffl-open .ffl-sheet:hover .ffl-in{transform:translateY(-8px);box-shadow:0 0 0 1px rgba(255,72,41,.45),0 26px 44px -14px rgba(23,20,18,.48)}" +
  ".ffl-cover{position:absolute;z-index:3;top:0;bottom:0;right:0;border-radius:2px 11px 11px 2px;" +
  "background:linear-gradient(90deg,color-mix(in srgb,var(--ffl-tint) 22%,transparent),transparent 9%,transparent 93%,color-mix(in srgb,var(--ffl-tint) 20%,transparent))," +
  "linear-gradient(180deg,color-mix(in srgb,var(--ffl-tint) 24%,rgba(34,28,25,.88)),rgba(26,22,20,.93) 18%,rgba(19,16,14,.97) 56%,rgba(24,20,18,.93) 80%,color-mix(in srgb,var(--ffl-tint) 28%,rgba(28,23,20,.9)));" +
  "-webkit-backdrop-filter:blur(7px) saturate(1.15);backdrop-filter:blur(7px) saturate(1.15);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ffl-tint) 48%,transparent),inset 0 0 46px color-mix(in srgb,var(--ffl-tint) 14%,transparent)}" +
  ".ffl-cover:before{content:'';position:absolute;inset:0;border-radius:inherit;background-image:NOISE_URL;opacity:.11;mix-blend-mode:overlay;pointer-events:none}" +
  ".ffl-sheen{position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(100deg,transparent 22%,rgba(255,244,236,var(--ffl-fl)) 50%,transparent 78%),radial-gradient(60% 46% at var(--ffl-lx) var(--ffl-ly),rgba(255,244,236,.22),rgba(255,244,236,.05) 46%,transparent 70%)}" +
  ".ffl-face{position:absolute;inset:0;transition:opacity .08s}" +
  ".ffl-head{position:absolute;left:13.5%;right:10%;top:29%;display:grid;row-gap:.85em;text-transform:uppercase;font-family:var(--font-mono,monospace);font-size:var(--ffl-s);letter-spacing:.26em;line-height:1.15;color:rgba(246,244,240,.82)}" +
  ".ffl-title{margin:0 0 .25em;font-family:var(--font-display,inherit);font-size:var(--ffl-t);font-weight:800;letter-spacing:.14em;color:#faf8f5}" +
  ".ffl-head p{margin:0}" +
  ".ffl-foot{position:absolute;left:13.5%;right:8%;bottom:4.8%;display:flex;align-items:center;justify-content:space-between;gap:6%}" +
  ".ffl-foot p{margin:0;flex:none;text-transform:uppercase;font-family:var(--font-mono,monospace);font-size:var(--ffl-s);letter-spacing:.24em;line-height:1;color:rgba(246,244,240,.75)}" +
  ".ffl-mark{flex:0 1 52%;min-width:0;height:auto;display:block;overflow:visible}" +
  ".ffl-spine{position:absolute;z-index:4;left:0;top:0;bottom:0;border-radius:3px 0 0 3px;pointer-events:none;background:linear-gradient(90deg,rgba(250,248,245,.94),rgba(232,226,216,.7) 30%,rgba(248,244,238,.82) 34%,rgba(196,188,176,.58) 63%,rgba(242,238,230,.68) 67%,rgba(155,146,136,.44));box-shadow:inset 1px 0 0 rgba(255,255,255,.8),-10px 0 26px -12px rgba(23,20,18,.35)}" +
  ".ffl-pclip{position:absolute;left:5.6%;overflow:visible;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.38))}" +
  ".ffl-bclip{position:absolute;z-index:9;left:0;top:0;overflow:visible;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(23,20,18,.35))}" +
  ".ffl-hint{position:absolute;left:0;right:0;margin:0 auto;width:max-content;display:flex;align-items:center;gap:.8em;padding:0 14px;border:1px solid rgba(23,20,18,.18);background:rgba(250,248,245,.92);cursor:pointer;color:#171412;font-family:var(--font-mono,monospace);font-size:10px;line-height:1;letter-spacing:.26em;text-transform:uppercase;border-radius:999px;transition:border-color .25s,background-color .25s,color .25s}" +
  ".ffl-hint:hover{border-color:#171412;background:#171412;color:#f6f4f0}" +
  ".ffl-hint--dark{border-color:rgba(223,243,246,.2);background:rgba(15,17,16,.78);color:rgba(223,243,246,.76)}" +
  ".ffl-hint--dark:hover{border-color:rgba(223,243,246,.6);background:rgba(223,243,246,.12);color:#f1fbfc}" +
  ".ffl-hint:focus-visible{outline:2px solid var(--ffl-tint);outline-offset:2px}" +
  ".ffl-hint i{display:block;width:5px;height:5px;border-radius:50%;background:var(--ffl-tint);box-shadow:0 0 8px var(--ffl-tint)}" +
  "@media (prefers-reduced-motion:reduce){.ffl-in,.ffl-hint{transition:none}.ffl-open .ffl-sheet:hover .ffl-in{transform:none}}"

const STYLE = CSS.replace("NOISE_URL", NOISE)

export function FrostedFolderLookbook({
  title = "File 01",
  subtitle = "Capsule wardrobe lookbook",
  line = "Studio archive · 2027",
  footer = "Handle with care",
  wordmark = "Folio",
  sheets = DEFAULT_SHEETS,
  openLabel = "Open file",
  closeLabel = "Close file",
  tint = "#ff4829",
  paper = "#faf8f5",
  background = "#ece8e0",
  surface = "editorial",
  defaultOpen = false,
  onOpenChange,
  onSheetClick,
  height = "580px",
  className,
}: FrostedFolderLookbookProps) {
  const list = React.useMemo(() => sheets.slice(0, 4), [sheets])
  const n = list.length
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const [open, setOpen] = React.useState(defaultOpen)
  const [L, setL] = React.useState<Layout | null>(null)

  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const shellRef = React.useRef<HTMLDivElement | null>(null)
  const coverRef = React.useRef<HTMLDivElement | null>(null)
  const faceRef = React.useRef<HTMLDivElement | null>(null)
  const bclipRef = React.useRef<SVGSVGElement | null>(null)
  const sheetRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const gradRef = React.useRef<SVGLinearGradientElement | null>(null)
  const lightRef = React.useRef<SVGFEDistantLightElement | null>(null)
  const glossRef = React.useRef<SVGRectElement | null>(null)
  const m = React.useRef({
    L: null as Layout | null,
    S: restState(n, defaultOpen),
    open: defaultOpen,
    raf: 0,
    last: 0,
    reduced: false,
    mx: 0,
    my: 0,
    tx: 0,
    ty: 0,
    vx: 0,
    vy: 0,
    hover: 0,
    lift: 0,
    vl: 0,
  })

  const paint = React.useCallback(() => {
    const s = m.current
    const lay = s.L
    const shell = shellRef.current
    const cover = coverRef.current
    if (!lay || !shell || !cover) return
    const P = pose(lay, s.S, s.lift)
    const amp = 10 - 7.5 * (P.angle / 180)
    shell.style.transformOrigin = (lay.W / 2 - P.bx).toFixed(1) + "px " + (lay.cy - P.by).toFixed(1) + "px"
    shell.style.transform =
      "translate3d(" +
      P.bx.toFixed(2) +
      "px," +
      P.by.toFixed(2) +
      "px,0) rotateX(" +
      (-s.ty * amp).toFixed(3) +
      "deg) rotateY(" +
      (s.tx * amp).toFixed(3) +
      "deg)"
    shell.style.setProperty("--ffl-lx", (50 + s.tx * 40).toFixed(1) + "%")
    shell.style.setProperty("--ffl-ly", (38 + s.ty * 34).toFixed(1) + "%")
    shell.style.setProperty("--ffl-fl", P.flash.toFixed(3))
    cover.style.transform = "rotateY(" + (-P.angle).toFixed(2) + "deg)"
    if (faceRef.current) faceRef.current.style.opacity = P.front ? "1" : "0"
    for (let i = 0; i < P.prints.length; i++) {
      const el = sheetRefs.current[i]
      if (!el) continue
      const q = P.prints[i]
      // inside the folder the prints sit deeper than the cover, so they slide a little against it as it tilts
      const deep = (1 - Math.max(0, Math.min(1, q.p))) * lay.fw * 0.007 * (1 + i * 0.2)
      el.style.transform =
        "translate3d(" +
        (q.x - lay.pw / 2 - P.bx - s.tx * deep).toFixed(2) +
        "px," +
        (q.y - lay.ph / 2 - P.by - s.ty * deep).toFixed(2) +
        "px,0) rotate(" +
        q.r.toFixed(3) +
        "deg)"
      el.style.zIndex = P.front ? "2" : "6"
    }
    // the clip lies on the table, not on the folder: take the folder's own travel back out
    const bc = bclipRef.current
    if (bc) {
      bc.style.transform =
        "translate3d(" +
        (P.clip.x - lay.jaw.x - (P.bx - lay.closed.x)).toFixed(2) +
        "px," +
        (P.clip.y - lay.jaw.y - (P.by - lay.closed.y)).toFixed(2) +
        "px,0) rotate(" +
        P.clip.r.toFixed(2) +
        "deg)"
    }
    if (lightRef.current) {
      lightRef.current.setAttribute("azimuth", (215 + s.tx * 55).toFixed(1))
      lightRef.current.setAttribute("elevation", (42 - s.ty * 24).toFixed(1))
    }
    if (gradRef.current) {
      gradRef.current.setAttribute("gradientTransform", `translate(${(s.tx * 0.22).toFixed(3)} 0)`)
    }
    if (glossRef.current) {
      glossRef.current.setAttribute("x", (110 + s.tx * 95).toFixed(1))
    }
  }, [])

  const runLoop = React.useCallback(() => {
    const s = m.current
    if (s.raf) return
    s.last = performance.now()
    const frame = (now: number) => {
      s.raf = 0
      const dtMs = Math.min(48, Math.max(1, now - s.last))
      s.last = now
      const dt = dtMs / 1000

      // Tilt spring toward pointer
      const goalX = s.hover ? s.mx : 0
      const goalY = s.hover ? s.my : 0
      s.vx += ((goalX - s.tx) * 95 - s.vx * 16) * dt
      s.vy += ((goalY - s.ty) * 95 - s.vy * 16) * dt
      s.tx += s.vx * dt
      s.ty += s.vy * dt

      // Hover lift spring
      const liftGoal = s.hover && !s.open ? 1 : 0
      s.vl += ((liftGoal - s.lift) * 120 - s.vl * 18) * dt
      s.lift += s.vl * dt

      const motionSettled = step(s.S, s.open, dtMs)
      const tiltSettled =
        Math.abs(goalX - s.tx) < 0.002 &&
        Math.abs(goalY - s.ty) < 0.002 &&
        Math.abs(s.vx) < 0.01 &&
        Math.abs(s.vy) < 0.01
      const liftSettled = Math.abs(liftGoal - s.lift) < 0.002 && Math.abs(s.vl) < 0.01

      if (tiltSettled) {
        s.tx = goalX
        s.ty = goalY
        s.vx = 0
        s.vy = 0
      }
      if (liftSettled) {
        s.lift = liftGoal
        s.vl = 0
      }

      paint()
      if (!motionSettled || !tiltSettled || !liftSettled) {
        s.raf = requestAnimationFrame(frame)
      }
    }
    s.raf = requestAnimationFrame(frame)
  }, [paint])

  const setOpenState = React.useCallback(
    (next: boolean) => {
      const s = m.current
      if (s.open === next) return
      s.open = next
      setOpen(next)
      onOpenChange?.(next)
      if (s.reduced) {
        s.S = restState(n, next)
        s.lift = 0
        paint()
      } else {
        runLoop()
      }
    },
    [n, onOpenChange, paint, runLoop]
  )

  // Reset motion state if sheet count or defaultOpen changes
  React.useEffect(() => {
    const s = m.current
    s.S = restState(n, s.open)
    paint()
  }, [n, paint])

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const s = m.current
    s.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const measure = () => {
      const W = root.clientWidth
      const H = root.clientHeight
      if (W <= 0 || H <= 0) return
      const lay = layoutFor(W, H, n)
      s.L = lay
      setL(lay)
      requestAnimationFrame(paint)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)

    return () => {
      ro.disconnect()
      if (s.raf) {
        cancelAnimationFrame(s.raf)
        s.raf = 0
      }
    }
  }, [n, paint])

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = m.current
    if (s.reduced || e.pointerType === "touch") return
    const rect = e.currentTarget.getBoundingClientRect()
    s.mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    s.my = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    s.hover = 1
    runLoop()
  }

  const onPointerLeave = () => {
    const s = m.current
    s.hover = 0
    s.mx = 0
    s.my = 0
    if (!s.reduced) runLoop()
  }

  const vars = {
    height,
    "--ffl-tint": tint,
    "--ffl-paper": paper,
    "--ffl-bg": background,
    "--ffl-t": L ? `${Math.max(12, Math.round(L.fw * 0.068))}px` : "18px",
    "--ffl-s": L ? `${Math.max(8, Math.round(L.fw * 0.029))}px` : "9px",
    "--ffl-m": L ? `${Math.max(6, Math.round(L.pw * 0.052))}px` : "10px",
    "--ffl-c": L ? `${Math.max(9, Math.round(L.pw * 0.056))}px` : "11px",
  } as React.CSSProperties

  return (
    <>
      <style>{STYLE}</style>
      <div
        ref={rootRef}
        style={vars}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className={cn("ffl-root", open && "ffl-open", className)}
      >
        <div className="ffl-glow" aria-hidden="true" />

        {L && (
          <div className="ffl-rig">
            <div
              ref={shellRef}
              role="button"
              tabIndex={0}
              aria-expanded={open}
              aria-label={open ? `${title} — ${closeLabel}` : `${title} — ${openLabel}`}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("[data-ffl-sheet]")) return
                setOpenState(!open)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  setOpenState(!open)
                }
              }}
              style={{ width: L.fw, height: L.fh }}
              className="ffl-shell"
            >
              {/* Back Board + Side Tab */}
              <div className="ffl-back" aria-hidden="true" />
              <div className="ffl-tab" aria-hidden="true" />

              {/* Blank Ruled Backing Pages */}
              {PAPER.map((p, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className={cn("ffl-paper", idx === 1 && "ffl-ruled")}
                  style={{
                    width: L.fw * p.w,
                    height: L.fh * p.h,
                    left: L.fw * (0.5 + p.dx) - (L.fw * p.w) / 2,
                    top: L.fh * (0.5 + p.dy) - (L.fh * p.h) / 2,
                    transform: `rotate(${p.r}deg)`,
                  }}
                />
              ))}

              {/* Project / Lookbook Print Sheets */}
              {list.map((sheet, i) => (
                <div
                  key={`${sheet.title}-${i}`}
                  ref={(el) => {
                    sheetRefs.current[i] = el
                  }}
                  data-ffl-sheet={open ? "true" : undefined}
                  onClick={(e) => {
                    if (!open) return
                    e.stopPropagation()
                    if (onSheetClick) {
                      onSheetClick(sheet, i)
                    } else {
                      setOpenState(false)
                    }
                  }}
                  style={{ width: L.pw, height: L.ph }}
                  className={cn("ffl-sheet", open && onSheetClick && "cursor-pointer")}
                >
                  <div className="ffl-in">
                    <div className="ffl-photo">
                      {sheet.visual ? (
                        <div className="h-full w-full">{sheet.visual}</div>
                      ) : sheet.image ? (
                        <img src={sheet.image} alt={sheet.alt ?? sheet.title} loading="lazy" />
                      ) : null}
                    </div>
                    <div className="ffl-cap">
                      <span className="ffl-name">{sheet.title}</span>
                      {sheet.code && <span className="ffl-code">{sheet.code}</span>}
                      {sheet.detail && <span className="ffl-det">{sheet.detail}</span>}
                    </div>
                  </div>
                </div>
              ))}

              {/* Translucent Frosted Front Cover */}
              <div
                ref={coverRef}
                style={{
                  width: L.fw * (1 - SPINE),
                  transformOrigin: `${(-L.fw * SPINE).toFixed(2)}px 50%`,
                }}
                className="ffl-cover"
              >
                <div className="ffl-sheen" aria-hidden="true" />
                <div ref={faceRef} className="ffl-face">
                  <div className="ffl-head">
                    <h3 className="ffl-title">{title}</h3>
                    {subtitle && <p>{subtitle}</p>}
                    {line && <p>{line}</p>}
                  </div>

                  <div className="ffl-foot">
                    <p>{footer}</p>
                    <svg viewBox="0 0 260 56" className="ffl-mark" aria-hidden="true">
                      <defs>
                        <linearGradient ref={gradRef} id={`ffl-g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#faf8f5" />
                          <stop offset="45%" stopColor="#d8cfc4" />
                          <stop offset="75%" stopColor="#ff4829" stopOpacity="0.85" />
                          <stop offset="100%" stopColor="#f6f4f0" />
                        </linearGradient>
                        <filter id={`ffl-f-${uid}`} x="-10%" y="-10%" width="120%" height="120%">
                          <feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="blur" />
                          <feSpecularLighting
                            in="blur"
                            surfaceScale="3"
                            specularConstant="0.9"
                            specularExponent="18"
                            lightingColor="#faf8f5"
                            result="spec"
                          >
                            <feDistantLight ref={lightRef} azimuth="215" elevation="42" />
                          </feSpecularLighting>
                          <feComposite in="spec" in2="SourceAlpha" operator="in" result="lit" />
                          <feComposite in="SourceGraphic" in2="lit" operator="arithmetic" k1="0" k2="1" k3="0.65" k4="0" />
                        </filter>
                        <clipPath id={`ffl-clip-${uid}`}>
                          <text
                            x="256"
                            y="42"
                            textAnchor="end"
                            fontSize="36"
                            fontWeight="800"
                            letterSpacing="2"
                            fontFamily="var(--font-display, system-ui, sans-serif)"
                          >
                            {wordmark}
                          </text>
                        </clipPath>
                      </defs>

                      <text
                        x="256"
                        y="42"
                        textAnchor="end"
                        fontSize="36"
                        fontWeight="800"
                        letterSpacing="2"
                        fontFamily="var(--font-display, system-ui, sans-serif)"
                        fill={`url(#ffl-g-${uid})`}
                        filter={`url(#ffl-f-${uid})`}
                      >
                        {wordmark}
                      </text>
                      <g clipPath={`url(#ffl-clip-${uid})`}>
                        <rect
                          ref={glossRef}
                          x="110"
                          y="0"
                          width="48"
                          height="56"
                          fill="#ffffff"
                          fillOpacity="0.24"
                          transform="skewX(-22)"
                        />
                      </g>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Frosted Spine Strip */}
              <div style={{ width: L.fw * SPINE }} className="ffl-spine" aria-hidden="true" />

              {/* Inner Paperclips on Spine */}
              {[0.18, 0.72].map((topRatio, idx) => (
                <svg
                  key={idx}
                  viewBox="0 0 28 60"
                  style={{ top: `${topRatio * 100}%`, width: Math.max(12, L.fw * 0.065) }}
                  className="ffl-pclip"
                  aria-hidden="true"
                >
                  <path
                    d="M9 14v28a7 7 0 0 0 14 0V12a5 5 0 0 0-10 0v26a3 3 0 0 0 6 0V16"
                    fill="none"
                    stroke="#d8d1c7"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              ))}

              {/* Binder Clip (clamps edge when closed; slides off to table when open) */}
              <svg
                ref={bclipRef}
                viewBox="0 0 120 84"
                style={{
                  width: L.bcW,
                  left: L.jaw.x - L.closed.x,
                  top: L.jaw.y - L.closed.y,
                }}
                className="ffl-bclip"
                aria-hidden="true"
              >
                {/* Steel Wire Handles */}
                <path
                  d="M72 28 C96 14, 114 14, 112 26 C110 36, 90 36, 72 34"
                  fill="none"
                  stroke="#d5cec4"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M72 56 C96 70, 114 70, 112 58 C110 48, 90 48, 72 50"
                  fill="none"
                  stroke="#c2bab0"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                {/* Matte Ink Clamp Body */}
                <path
                  d="M14 16 L76 22 L76 62 L14 68 C6 68, 4 60, 6 52 L10 32 C4 24, 6 16, 14 16 Z"
                  fill="#171412"
                  stroke="#ff4829"
                  strokeOpacity="0.65"
                  strokeWidth="1.6"
                />
                <rect x="16" y="24" width="6" height="36" rx="3" fill="#ff4829" fillOpacity="0.85" />
                <circle cx="64" cy="30" r="3" fill="#d5cec4" />
                <circle cx="64" cy="54" r="3" fill="#d5cec4" />
              </svg>
            </div>
          </div>
        )}

        {L && (
          <button
            type="button"
            onClick={() => setOpenState(!open)}
            style={{ bottom: L.vp, height: HINT_H }}
            className={cn("ffl-hint", surface === "dark" && "ffl-hint--dark")}
          >
            <i aria-hidden="true" />
            <span>{open ? closeLabel : openLabel}</span>
          </button>
        )}
      </div>
    </>
  )
}
