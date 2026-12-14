'use client'

/**
 * CompanionRobot: a white 3D home robot on two wheels, rendered with React Three Fiber in a transparent 4:5 canvas.
 * It sways, blinks, waves and follows the pointer with its head; its visor lifts (on hover, click/tap, Enter/Space,
 * scroll, or the `open` prop) to reveal an inner screen where a logo and your title draw themselves.
 *
 * Dependencies: three, @react-three/fiber, @react-three/drei (and React 18.3+ / 19).
 *
 * Usage:
 *   <CompanionRobot screenTitle='AXON' screenTagline='ROBOTICS' ledColor='var(--color-primary)' />
 */

import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { ComponentPropsWithoutRef, KeyboardEvent, MouseEvent, ReactNode, RefObject } from 'react'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei'
import {
  CanvasTexture,
  CatmullRomCurve3,
  ExtrudeGeometry,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  SRGBColorSpace,
  TubeGeometry,
  Vector3
} from 'three'
import type { Group, Mesh, PointLight } from 'three'

/** What lifts the visor to the inner screen, where the logo draws itself */
export type CompanionRobotOpenOn = 'hover' | 'scroll' | 'none'

/** A screen font: family and weight. The component never downloads fonts; use one your app already loads */
export interface CompanionRobotFont {
  /** CSS font-family stack. Defaults to the inherited theme font (title) or `--font-mono` (tagline) */
  fontFamily?: string
  /** CSS font weight, e.g. 800 */
  fontWeight?: number
}

export interface CompanionRobotProps extends Omit<ComponentPropsWithoutRef<'div'>, 'color' | 'children'> {
  /** Colour of the ceramic head, torso, arms and wheel covers. Any CSS colour, including `var(--color-*)`. Default `#f4f4f1` */
  shellColor?: string
  /** Colour of joints, neck and the rings around the sensors. Any CSS colour. Default `#2b2c30` */
  metalColor?: string
  /** Colour of tyres and cables. Any CSS colour. Default `#151516` */
  rubberColor?: string
  /** Colour of the display glass on the visor. Any CSS colour. Default `#060608` */
  glassColor?: string
  /** Colour of the eyes, LED strips, wheel rings and the inner screen's logo. Any CSS colour, e.g. `var(--color-primary)`. Default `#ff8a1f` */
  ledColor?: string
  /** Background of the inner screen behind the logo and title. Any CSS colour. Default `#050506` */
  screenColor?: string
  /** The name the inner screen writes out next to the logo; shrinks to fit when long. Default `''` (logo only) */
  screenTitle?: string
  /** The small line under the title on the inner screen. Default `''` */
  screenTagline?: string
  /** Family and weight of the screen title. Default: inherited theme font, weight 800 */
  titleFont?: CompanionRobotFont
  /** Family and weight of the screen tagline. Default: `--font-mono` (or `ui-monospace`), weight 500 */
  taglineFont?: CompanionRobotFont
  /**
   * What opens the visor. `hover`: pointer over the robot, plus click/tap/Enter/Space to pin it open;
   * `scroll`: it turns round and opens as it scrolls into view; `none`: only the `open` prop. Default `hover`
   */
  openOn?: CompanionRobotOpenOn
  /** Controlled visor state. When set, overrides the internal pinned state (hover still peeks in `hover` mode) */
  open?: boolean
  /** Initial pinned-open state when uncontrolled. Default `false` */
  defaultOpen?: boolean
  /** Called when the user pins or unpins the visor (click, tap, Enter, Space, Escape) */
  onOpenChange?: (open: boolean) => void
  /** Maximum width in px; the box fills its parent up to this width at a 4:5 ratio. Default `480` */
  size?: number
  /** Resting body angle in degrees: 0 faces you, −20 is a three-quarter view, −90 side on. Default `-20` */
  turn?: number
  /** Turns the head toward the pointer (fine pointers only); `false` holds it still. Default `true` */
  followPointer?: boolean
  /** How far the head turns toward the pointer, in degrees; 0 holds it still. Default `20` */
  headFollow?: number
  /** Seconds between greeting waves of the right hand; 0 never waves. Default `9` */
  waveEvery?: number
  /** Seconds between blinks; 0 never blinks. Default `5.2` */
  blinkEvery?: number
  /** Seconds for one pulse of the LEDs. Default `2.4` */
  pulseSeconds?: number
  /** How much the torso swells while idle, in %; 0 for none. Default `0.6` */
  breathing?: number
  /** Brightness of the eyes, LED strips and the screen's light, in %. Default `100` */
  ledGlow?: number
  /** Seconds the visor takes to settle when it opens or shuts. Default `0.35` */
  openSpeed?: number
  /** How fast the hand waves side to side, in %. Default `100` */
  waveSpeed?: number
  /** Force reduced motion on (`true`) or off (`false`). Default: follows `prefers-reduced-motion` */
  reducedMotion?: boolean
  /** Accessible name of the robot. Default `'Companion robot'` */
  label?: string
}

// What drives the robot each frame; the component writes it, the scene only reads it
interface LiveState {
  pointerX: number
  pointerY: number
  hovered: boolean
  pinned: boolean
  scroll: number
  settings: {
    openOn: CompanionRobotOpenOn
    turn: number
    headFollow: number
    waveEvery: number
    blinkEvery: number
    pulseSeconds: number
    breathing: number
    ledGlow: number
    openSpeed: number
    waveSpeed: number
    animate: boolean
  }
}

interface ArmParts {
  shoulder: Group | null
  elbow: Group | null
  fingers: (Group | null)[]
}

interface ScreenSettings {
  title: string
  tagline: string
  color: string
  background: string
  titleFace: string
  taglineFace: string
}

interface ResolvedColors {
  shell: string
  metal: string
  rubber: string
  glass: string
  led: string
  screen: string
}

interface ThemeValues {
  colors: ResolvedColors
  titleFamily: string
  taglineFamily: string
}

const DEFAULT_COLORS: ResolvedColors = {
  shell: '#f4f4f1',
  metal: '#2b2c30',
  rubber: '#151516',
  glass: '#060608',
  led: '#ff8a1f',
  screen: '#050506'
}

const FALLBACK_SANS = 'system-ui, sans-serif'
const FALLBACK_MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'

const DEG = Math.PI / 180
const MAX_PIXEL_RATIO = 1.5

// The camera: a narrow lens, slightly below centre, so the robot is seen from a low hero angle
const FOV = 30
const CAM_Z = 10.5
const CAM_Y = -0.35

// Model units the view fits: the robot with room to turn and lift its visor
const VIEW = { w: 3, h: 3.8 }

// Model units the robot sinks as its visor lifts, so the raised plate stays inside the frame
const OPEN_DROP = 0.5

// How softly the body turn follows its target; lower feels heavier
const TURN_EASE = 5

// Scroll: the share of the way in spent turning round once; the rest lifts the visor
const TURN_END = 0.62

// Dimensions in model units. The robot stands on y = 0
const HEAD = { w: 1.8, h: 0.9, d: 0.45 }
const NECK_TOP = 1.62
const BODY_Y = 0.95
const WHEEL = { r: 0.42, x: 0.62 }
const ROBOT_HEIGHT = NECK_TOP + HEAD.h

// The greeting wave: arm lift (radians), forearm swing, speed
const WAVE = { length: 2.6, ramp: 0.45, lift: 1.7, swing: 0.4, speed: 8 }

// The left arm's own gesture, played halfway between waves
const REACH = { length: 2.2, ramp: 0.5, forward: 0.55, bend: 0.5 }

// Glass bend: edges fall back less than the glass stands proud, so the panel clears the faceplate
const GLASS_BEND = 0.025
const GLASS_FRONT = 0.086

// The logo: a rounded screen, two eyes and a three-segment bar, in a 36 × 36 box
const MARK = {
  size: 36,
  radius: 9,
  eye: { w: 5, h: 13, r: 2.5, xs: [11, 20], y: 9 },
  bar: { w: 2.6, h: 2, xs: [13, 16.7, 20.4], y: 26 }
}

// The inner screen's loop, in seconds from the moment it opens
const SCREEN_LOOP = 6.5

const SCREEN_TIMELINE = {
  outline: [0, 0.9],
  fill: [0.6, 1.1],
  eyes: [1, 1.5],
  bar: [1.4, 1.8],
  word: [1.8, 3],
  tag: [2.9, 3.3],
  blink: [4.2, 4.45],
  out: [6, 6.5]
} as const

// The frame shown when nothing animates: the whole lockup drawn
const SCREEN_FINAL_FRAME = 3.9

const ROOT_CLASS = 'companion-robot'

// Scoped under data-slot so nothing leaks into the host page
const ROBOT_CSS = `
[data-slot="companion-robot"] .${ROOT_CLASS}__stage {
  position: absolute;
  inset: 0;
  animation: companion-robot-enter 0.6s ease-out both;
}
[data-slot="companion-robot"][data-reduced-motion="true"] .${ROOT_CLASS}__stage {
  animation: none;
}
[data-slot="companion-robot"]:focus-visible {
  outline: 2px solid var(--color-ring, currentColor);
  outline-offset: 4px;
}
@keyframes companion-robot-enter {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="companion-robot"] .${ROOT_CLASS}__stage { animation: none; }
}
`

const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ')

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const smooth = (t: number) => t * t * (3 - 2 * t)
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3)
const span = (t: number, a: number, b: number) => easeOut((t - a) / (b - a))

// Rises over `ramp` seconds, holds, and falls over the last `ramp` of `length`
const envelope = (t: number, ramp: number, length: number) => smooth(clamp01(Math.min(t / ramp, (length - t) / ramp)))

const glassFrontAt = (x: number) => GLASS_FRONT - x * x * GLASS_BEND

// Eyes and status bars sit just proud of the curved glass wherever they are on it
const onGlass = (x: number) => glassFrontAt(x) + 0.003

const subscribeReducedMotion = (onChange: () => void) => {
  const list = window.matchMedia('(prefers-reduced-motion: reduce)')
  list.addEventListener('change', onChange)
  return () => list.removeEventListener('change', onChange)
}

const getReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const subscribeVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

const getFalse = () => false
const getTrue = () => true
const getTabVisible = () => !document.hidden

/**
 * Resolves any CSS colour (hex, oklch, `var(--color-primary)`, …) to `#rrggbb` in the context of `el`, so theme
 * tokens can drive WebGL materials, which only understand sRGB. Returns `fallback` for invalid values
 */
let probeCanvas: HTMLCanvasElement | null = null

const resolveColor = (el: HTMLElement, value: string, fallback: string): string => {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value

  const probe = document.createElement('span')
  probe.style.display = 'none'
  probe.style.color = value
  el.appendChild(probe)

  const computed = probe.style.color ? getComputedStyle(probe).color : ''
  probe.remove()

  if (!computed) return fallback

  probeCanvas ??= document.createElement('canvas')
  probeCanvas.width = 1
  probeCanvas.height = 1

  const ctx = probeCanvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return fallback

  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = computed
  ctx.fillRect(0, 0, 1, 1)

  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return `#${[r, g, b].map(n => n.toString(16).padStart(2, '0')).join('')}`
}

// Without WebGL, or when the scene fails, the box stays empty. Error boundaries can only be classes
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render = () => (this.state.failed ? null : this.props.children)
}

// ---------- Inner screen ----------

const roundedRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r)
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h)
  ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}

/**
 * The animated logo on the robot's inner screen, drawn on a canvas: the mark's outline traces itself, its eyes grow,
 * the bar lights up, the title wipes in behind a bright scan edge and the tagline fades in under it
 */
const createLogoScreen = () => {
  const W = 1024
  const H = 436
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H

  const ctx = canvas.getContext('2d')
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4

  // Pixels the title may span on the 1024-wide screen
  const WORD_MAX = 470

  let settings: ScreenSettings = {
    title: '',
    tagline: '',
    color: '#ffffff',
    background: '#050506',
    titleFace: `800 {size}px ${FALLBACK_SANS}`,
    taglineFace: `500 28px ${FALLBACK_MONO}`
  }

  let glow = ['rgba(255,255,255,0.2)', 'rgba(255,255,255,0)']
  let word = { size: 120, width: 0 }

  const setWordFont = (size: number) => {
    if (!ctx) return
    ctx.font = settings.titleFace.replace('{size}', String(size))
    ctx.fontStretch = 'expanded'
  }

  // Sized to fit, so a long title shrinks rather than running off the screen
  const measure = () => {
    if (!ctx) return
    setWordFont(120)

    const w = ctx.measureText(settings.title).width || 1
    const size = Math.min(120, (120 * WORD_MAX) / w)

    setWordFont(size)
    word = { size, width: settings.title ? ctx.measureText(settings.title).width : 0 }
  }

  // The colour as rgb, so the glow behind the mark can fade it to transparent
  const readGlow = () => {
    const hex = /^#[0-9a-f]{6}$/i.test(settings.color) ? settings.color : '#ffffff'
    const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',')
    glow = [`rgba(${rgb},0.2)`, `rgba(${rgb},0)`]
  }

  const configure = (next: ScreenSettings, onReady: () => void) => {
    settings = next
    readGlow()
    measure()

    // A canvas doesn't reliably fetch a web font, so wait for both faces and re-fit the title once they land
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined
    if (!fonts) return
    Promise.all([fonts.load(settings.titleFace.replace('{size}', '120')), fonts.load(settings.taglineFace)])
      .then(() => {
        measure()
        onReady()
      })
      .catch(() => {})
  }

  const drawMark = (
    left: number,
    top: number,
    size: number,
    outline: number,
    fill: number,
    eyes: number,
    bar: number,
    blink: number
  ) => {
    if (!ctx) return

    const k = size / MARK.size
    const r = MARK.radius * k
    const perimeter = 4 * size - 8 * r + 2 * Math.PI * r

    roundedRect(ctx, left, top, size, size, r)
    ctx.fillStyle = `rgba(255,255,255,${0.04 * fill})`
    ctx.fill()
    ctx.lineWidth = 2.5 * k
    ctx.strokeStyle = settings.color
    ctx.setLineDash([perimeter * outline, perimeter])
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = settings.color

    // Eyes grow from their centre line, and blink by squashing toward it
    const eyeH = MARK.eye.h * k * eyes * blink
    for (const x of MARK.eye.xs) {
      if (eyeH < 0.5) continue
      roundedRect(
        ctx,
        left + x * k,
        top + (MARK.eye.y + MARK.eye.h / 2) * k - eyeH / 2,
        MARK.eye.w * k,
        eyeH,
        Math.min(MARK.eye.r * k, eyeH / 2)
      )
      ctx.fill()
    }

    // Segments light one after another, scaled by whatever fade is set
    const base = ctx.globalAlpha
    MARK.bar.xs.forEach((x, i) => {
      ctx.globalAlpha = base * Math.min(1, Math.max(0, bar * 3 - i))
      ctx.fillRect(left + x * k, top + MARK.bar.y * k, MARK.bar.w * k, MARK.bar.h * k)
    })
    ctx.globalAlpha = base
  }

  const draw = (time: number) => {
    if (!ctx) return

    const t = time % SCREEN_LOOP
    const fade = 1 - span(t, SCREEN_TIMELINE.out[0], SCREEN_TIMELINE.out[1])

    ctx.globalAlpha = 1
    ctx.fillStyle = settings.background
    ctx.fillRect(0, 0, W, H)

    // A soft glow behind the mark, so the screen reads as lit rather than printed
    const gradient = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 420)
    gradient.addColorStop(0, glow[0])
    gradient.addColorStop(1, glow[1])
    ctx.globalAlpha = fade
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, W, H)

    // Centre the whole lockup (mark, gap, title) from the title's measured width
    const markSize = 220
    const gap = word.width ? 56 : 0
    const markLeft = (W - (markSize + gap + word.width)) / 2

    const blinkT = (t - SCREEN_TIMELINE.blink[0]) / (SCREEN_TIMELINE.blink[1] - SCREEN_TIMELINE.blink[0])
    const blink = blinkT > 0 && blinkT < 1 ? Math.max(0.08, Math.abs(blinkT - 0.5) * 2) : 1

    drawMark(
      markLeft,
      H / 2 - markSize / 2,
      markSize,
      span(t, SCREEN_TIMELINE.outline[0], SCREEN_TIMELINE.outline[1]),
      span(t, SCREEN_TIMELINE.fill[0], SCREEN_TIMELINE.fill[1]),
      span(t, SCREEN_TIMELINE.eyes[0], SCREEN_TIMELINE.eyes[1]),
      span(t, SCREEN_TIMELINE.bar[0], SCREEN_TIMELINE.bar[1]),
      blink
    )

    // The title wipes in left to right behind a bright scan edge, like the screen writing it
    if (word.width) {
      const left = markLeft + markSize + gap
      const baseline = H / 2 + word.size * 0.18
      const reveal = span(t, SCREEN_TIMELINE.word[0], SCREEN_TIMELINE.word[1])
      const edge = left + word.width * reveal

      ctx.save()
      ctx.beginPath()
      ctx.rect(left - 4, 0, edge - left + 4, H)
      ctx.clip()
      setWordFont(word.size)
      ctx.textBaseline = 'alphabetic'
      ctx.fillStyle = settings.color
      ctx.fillText(settings.title, left, baseline)
      ctx.restore()

      if (reveal > 0 && reveal < 1) {
        ctx.fillStyle = '#fff4e6'
        ctx.fillRect(edge - 2, baseline - word.size * 0.8, 4, word.size * 0.9)
      }

      if (settings.tagline) {
        ctx.globalAlpha = fade * span(t, SCREEN_TIMELINE.tag[0], SCREEN_TIMELINE.tag[1])
        ctx.font = settings.taglineFace
        ctx.fontStretch = 'normal'
        ctx.textBaseline = 'top'
        ctx.letterSpacing = '14px'
        ctx.fillStyle = settings.color
        ctx.fillText(settings.tagline, left + 4, baseline + 26)
        ctx.letterSpacing = '0px'
      }
    }

    // Scanlines: faint, but they are what makes it a screen
    ctx.globalAlpha = 0.07
    ctx.fillStyle = '#000'
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2)
    ctx.globalAlpha = 1

    texture.needsUpdate = true
  }

  return { texture, configure, draw, dispose: () => texture.dispose() }
}

// ---------- Geometry and materials ----------

// Torso outline, front view: a rounded rectangle a little wider at the bottom
const torsoGeometry = () => {
  const s = new Shape()
  const bottom = 0.43
  const top = 0.36
  const h = 0.43
  const r = 0.14

  s.moveTo(-bottom + r, -h)
  s.lineTo(bottom - r, -h)
  s.quadraticCurveTo(bottom, -h, bottom - 0.01, -h + r)
  s.lineTo(top + 0.01, h - r)
  s.quadraticCurveTo(top, h, top - r, h)
  s.lineTo(-top + r, h)
  s.quadraticCurveTo(-top, h, -top - 0.01, h - r)
  s.lineTo(-bottom + 0.01, -h + r)
  s.quadraticCurveTo(-bottom, -h, -bottom + r, -h)

  const g = new ExtrudeGeometry(s, {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.09,
    bevelSegments: 5,
    curveSegments: 16
  })
  g.center()
  return g
}

// Curved dark visor glass so its surface matches `glassFrontAt(x)`
const visorGlassGeometry = () => {
  const g = new PlaneGeometry(1.56, 0.72, 24, 6)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    pos.setZ(i, glassFrontAt(x) - GLASS_FRONT)
  }
  g.computeVertexNormals()
  return g
}

// Curved shoulder-to-neck power cables
const createCables = () => {
  const left = new TubeGeometry(
    new CatmullRomCurve3([
      new Vector3(-0.24, 1.38, -0.08),
      new Vector3(-0.31, 1.5, -0.14),
      new Vector3(-0.22, 1.62, -0.06)
    ]),
    18,
    0.024,
    8,
    false
  )
  const right = new TubeGeometry(
    new CatmullRomCurve3([
      new Vector3(0.24, 1.38, -0.08),
      new Vector3(0.31, 1.5, -0.14),
      new Vector3(0.22, 1.62, -0.06)
    ]),
    18,
    0.024,
    8,
    false
  )
  return { left, right }
}

// ---------- R3F Scene ----------

interface RobotSceneProps {
  liveRef: RefObject<LiveState>
  theme: ThemeValues
  screenTitle: string
  screenTagline: string
  titleFont?: CompanionRobotFont
  taglineFont?: CompanionRobotFont
}

const RobotScene = ({
  liveRef,
  theme,
  screenTitle,
  screenTagline,
  titleFont,
  taglineFont
}: RobotSceneProps) => {
  const { camera, size: viewSize } = useThree()

  const rootRef = useRef<Group>(null)
  const torsoRef = useRef<Group>(null)
  const headRef = useRef<Group>(null)
  const visorRef = useRef<Group>(null)
  const leftEyeRef = useRef<Mesh>(null)
  const rightEyeRef = useRef<Mesh>(null)
  const screenLightRef = useRef<PointLight>(null)

  const leftArmRef = useRef<ArmParts>({ shoulder: null, elbow: null, fingers: [null, null, null] })
  const rightArmRef = useRef<ArmParts>({ shoulder: null, elbow: null, fingers: [null, null, null] })

  const geometries = useMemo(() => {
    const torso = torsoGeometry()
    const glass = visorGlassGeometry()
    const cables = createCables()
    return { torso, glass, cables }
  }, [])

  const logoScreen = useMemo(() => createLogoScreen(), [])

  const materials = useMemo(() => {
    const shell = new MeshPhysicalMaterial({
      color: theme.colors.shell,
      roughness: 0.22,
      metalness: 0.04,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16
    })
    const metal = new MeshStandardMaterial({
      color: theme.colors.metal,
      roughness: 0.42,
      metalness: 0.76
    })
    const rubber = new MeshStandardMaterial({
      color: theme.colors.rubber,
      roughness: 0.86,
      metalness: 0.08
    })
    const glass = new MeshPhysicalMaterial({
      color: theme.colors.glass,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.06
    })
    const led = new MeshStandardMaterial({
      color: theme.colors.led,
      emissive: theme.colors.led,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      toneMapped: false
    })
    const screen = new MeshBasicMaterial({
      map: logoScreen.texture,
      toneMapped: false
    })
    return { shell, metal, rubber, glass, led, screen }
  }, [logoScreen])

  // Update material colours dynamically when theme/props change
  useEffect(() => {
    materials.shell.color.set(theme.colors.shell)
    materials.metal.color.set(theme.colors.metal)
    materials.rubber.color.set(theme.colors.rubber)
    materials.glass.color.set(theme.colors.glass)
    materials.led.color.set(theme.colors.led)
    materials.led.emissive.set(theme.colors.led)
  }, [materials, theme.colors])

  // Configure canvas logo screen whenever title/tagline/fonts/colors change
  useEffect(() => {
    const tWeight = titleFont?.fontWeight ?? 800
    const tFamily = titleFont?.fontFamily || theme.titleFamily || FALLBACK_SANS
    const gWeight = taglineFont?.fontWeight ?? 500
    const gFamily = taglineFont?.fontFamily || theme.taglineFamily || FALLBACK_MONO

    logoScreen.configure(
      {
        title: screenTitle,
        tagline: screenTagline,
        color: theme.colors.led,
        background: theme.colors.screen,
        titleFace: `${tWeight} {size}px ${tFamily}`,
        taglineFace: `${gWeight} 28px ${gFamily}`
      },
      () => logoScreen.draw(SCREEN_FINAL_FRAME)
    )
    logoScreen.draw(SCREEN_FINAL_FRAME)
  }, [logoScreen, screenTitle, screenTagline, theme, titleFont, taglineFont])

  useEffect(() => {
    return () => {
      geometries.torso.dispose()
      geometries.glass.dispose()
      geometries.cables.left.dispose()
      geometries.cables.right.dispose()
      materials.shell.dispose()
      materials.metal.dispose()
      materials.rubber.dispose()
      materials.glass.dispose()
      materials.led.dispose()
      materials.screen.dispose()
      logoScreen.dispose()
    }
  }, [geometries, materials, logoScreen])

  // Fit camera distance cleanly to the 4:5 stage
  useEffect(() => {
    const aspect = viewSize.width / Math.max(1, viewSize.height)
    const vFov = FOV * DEG
    const distH = VIEW.h / 2 / Math.tan(vFov / 2)
    const distW = VIEW.w / 2 / (Math.tan(vFov / 2) * aspect)
    camera.position.set(0, CAM_Y + ROBOT_HEIGHT * 0.48, Math.max(CAM_Z, distH, distW) * 0.92)
    camera.lookAt(0, ROBOT_HEIGHT * 0.45, 0)
    camera.updateProjectionMatrix()
  }, [camera, viewSize.width, viewSize.height])

  const anim = useRef({
    time: 0,
    visor: 0,
    bodyTurn: -20 * DEG,
    headX: 0,
    headY: 0,
    screenClock: 0,
    wasOpen: false
  })

  useFrame((_state, rawDt) => {
    const live = liveRef.current
    if (!live) return
    const dt = Math.min(rawDt, 0.05)
    const a = anim.current
    const s = live.settings

    const wantOpen =
      s.openOn === 'scroll'
        ? live.scroll > TURN_END
        : s.openOn === 'hover'
          ? live.pinned || live.hovered
          : live.pinned

    const targetTurn =
      s.openOn === 'scroll'
        ? lerp(-90 * DEG, s.turn * DEG, clamp01(live.scroll / TURN_END))
        : wantOpen
          ? 0
          : s.turn * DEG

    if (!s.animate) {
      a.visor = wantOpen ? 1 : 0
      a.bodyTurn = targetTurn
      a.headX = 0
      a.headY = 0
      logoScreen.draw(SCREEN_FINAL_FRAME)
    } else {
      a.time += dt
      const openRate = 1 / Math.max(0.08, s.openSpeed)
      a.visor = lerp(a.visor, wantOpen ? 1 : 0, 1 - Math.exp(-openRate * 3.5 * dt))
      a.bodyTurn = lerp(a.bodyTurn, targetTurn, 1 - Math.exp(-TURN_EASE * dt))

      const hx = wantOpen ? 0 : live.pointerY * s.headFollow * 0.65 * DEG
      const hy = wantOpen ? 0 : live.pointerX * s.headFollow * DEG
      a.headX = lerp(a.headX, hx, 1 - Math.exp(-8 * dt))
      a.headY = lerp(a.headY, hy, 1 - Math.exp(-8 * dt))

      if (a.visor > 0.15) {
        if (!a.wasOpen) {
          a.screenClock = 0
          a.wasOpen = true
        }
        a.screenClock += dt
        logoScreen.draw(a.screenClock)
      } else {
        a.wasOpen = false
      }
    }

    // Root turn, drop on visor open, and gentle idle sway
    if (rootRef.current) {
      const sway = s.animate ? Math.sin(a.time * 1.1) * 0.025 : 0
      rootRef.current.rotation.y = a.bodyTurn + sway
      rootRef.current.position.y = -OPEN_DROP * a.visor
    }

    // Torso breathing
    if (torsoRef.current) {
      const breath = s.animate && s.breathing > 0 ? 1 + (Math.sin(a.time * 2.1) * s.breathing) / 100 : 1
      torsoRef.current.scale.set(breath, breath, breath)
    }

    // Head follow + micro nod
    if (headRef.current) {
      const nod = s.animate ? Math.sin(a.time * 1.4) * 0.025 : 0
      headRef.current.rotation.x = a.headX + nod
      headRef.current.rotation.y = a.headY
    }

    // Hinged visor plate lift
    if (visorRef.current) {
      visorRef.current.rotation.x = -smooth(a.visor) * 1.44
    }

    // Blinking eyes
    let eyeScaleY = 1
    if (s.animate && s.blinkEvery > 0) {
      const phase = a.time % s.blinkEvery
      if (phase < 0.22) {
        const u = phase / 0.22
        eyeScaleY = Math.max(0.08, Math.abs(u - 0.5) * 2)
      }
    }
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY

    // LED pulse + screen backlight
    const pulse =
      s.animate && s.pulseSeconds > 0
        ? 0.8 + 0.25 * Math.sin((a.time * Math.PI * 2) / s.pulseSeconds)
        : 1
    const glowScale = (s.ledGlow / 100) * pulse
    materials.led.emissiveIntensity = 1.55 * glowScale
    if (screenLightRef.current) {
      screenLightRef.current.intensity = 1.1 * a.visor * (s.ledGlow / 100)
    }

    // Right arm greeting wave & left arm subtle reach
    const rArm = rightArmRef.current
    if (rArm.shoulder && rArm.elbow) {
      let waveEnv = 0
      let wavePhase = 0
      if (s.animate && s.waveEvery > 0) {
        const tCycle = a.time % s.waveEvery
        if (tCycle < WAVE.length) {
          waveEnv = envelope(tCycle, WAVE.ramp, WAVE.length)
          wavePhase = tCycle * WAVE.speed * (s.waveSpeed / 100)
        }
      }
      const idleSwing = s.animate ? Math.sin(a.time * 1.1) * 0.04 : 0
      rArm.shoulder.rotation.z = -0.1 - waveEnv * WAVE.lift
      rArm.shoulder.rotation.x = idleSwing - waveEnv * 0.25
      rArm.elbow.rotation.z = waveEnv * (-0.5 + Math.sin(wavePhase) * WAVE.swing)
      rArm.elbow.rotation.x = -0.18 - waveEnv * 0.3
      rArm.fingers.forEach((f, idx) => {
        if (f) f.rotation.z = waveEnv * (idx - 1) * 0.14
      })
    }

    const lArm = leftArmRef.current
    if (lArm.shoulder && lArm.elbow) {
      let reachEnv = 0
      if (s.animate && s.waveEvery > 0) {
        const half = s.waveEvery * 0.5
        const tCycle = (a.time + half) % s.waveEvery
        if (tCycle < REACH.length) {
          reachEnv = envelope(tCycle, REACH.ramp, REACH.length)
        }
      }
      const idleSwing = s.animate ? -Math.sin(a.time * 1.1) * 0.04 : 0
      lArm.shoulder.rotation.z = 0.1 + reachEnv * 0.14
      lArm.shoulder.rotation.x = idleSwing - reachEnv * REACH.forward
      lArm.elbow.rotation.x = -0.18 - reachEnv * REACH.bend
    }
  })

  const stop = (e: ThreeEvent<PointerEvent>) => e.stopPropagation()

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />
      <directionalLight position={[-4, 2, -3]} intensity={0.45} color='#ff8a65' />

      <Environment resolution={128}>
        <Lightformer intensity={2.2} rotation-x={Math.PI / 2} position={[0, 4, 2]} scale={[8, 4, 1]} />
        <Lightformer intensity={1.2} rotation-y={Math.PI / 2} position={[-5, 1, 1]} scale={[5, 3, 1]} />
        <Lightformer intensity={1.4} rotation-y={-Math.PI / 2} position={[5, 1, 1]} scale={[5, 3, 1]} color='#ffd4c4' />
      </Environment>

      <group ref={rootRef} onPointerOver={stop}>
        {/* Two Side Wheels standing on y = 0 */}
        {([-1, 1] as const).map(side => (
          <group key={side} position={[side * WHEEL.x, WHEEL.r, 0]}>
            {/* Outer Tyre */}
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.rubber}>
              <cylinderGeometry args={[WHEEL.r, WHEEL.r, 0.18, 28]} />
            </mesh>
            {/* Inner Ceramic Wheel Dish */}
            <mesh position={[side * 0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.shell}>
              <cylinderGeometry args={[WHEEL.r * 0.72, WHEEL.r * 0.72, 0.19, 24]} />
            </mesh>
            {/* Glowing LED Wheel Ring */}
            <mesh position={[side * 0.098, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.led}>
              <torusGeometry args={[WHEEL.r * 0.56, 0.016, 10, 28]} />
            </mesh>
            {/* Metal Hub Cap */}
            <mesh position={[side * 0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.metal}>
              <cylinderGeometry args={[0.11, 0.11, 0.2, 16]} />
            </mesh>
          </group>
        ))}

        {/* Lower Axle & Pelvis Strut */}
        <mesh position={[0, WHEEL.r, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.metal}>
          <cylinderGeometry args={[0.09, 0.09, WHEEL.x * 1.75, 16]} />
        </mesh>
        <mesh position={[0, 0.54, 0]} material={materials.metal}>
          <cylinderGeometry args={[0.16, 0.2, 0.24, 18]} />
        </mesh>

        {/* Torso & Arms */}
        <group ref={torsoRef} position={[0, BODY_Y, 0]}>
          <mesh geometry={geometries.torso} material={materials.shell} />

          {/* Chest Trim & Glowing Core Indicator */}
          <RoundedBox args={[0.38, 0.11, 0.06]} radius={0.03} position={[0, 0.1, 0.34]} material={materials.metal} />
          <RoundedBox args={[0.26, 0.036, 0.07]} radius={0.016} position={[0, 0.1, 0.345]} material={materials.led} />

          {/* Left Arm */}
          <group
            position={[-0.55, 0.22, 0]}
            ref={el => {
              leftArmRef.current.shoulder = el
            }}
          >
            <mesh material={materials.metal}>
              <sphereGeometry args={[0.1, 16, 16]} />
            </mesh>
            <RoundedBox args={[0.15, 0.34, 0.15]} radius={0.06} position={[0, -0.19, 0]} material={materials.shell} />
            <group
              position={[0, -0.37, 0]}
              ref={el => {
                leftArmRef.current.elbow = el
              }}
            >
              <mesh material={materials.metal}>
                <sphereGeometry args={[0.078, 14, 14]} />
              </mesh>
              <RoundedBox args={[0.13, 0.3, 0.13]} radius={0.055} position={[0, -0.17, 0]} material={materials.shell} />
              <RoundedBox args={[0.11, 0.1, 0.09]} radius={0.04} position={[0, -0.35, 0]} material={materials.metal} />
            </group>
          </group>

          {/* Right Arm (Greeting Wave) */}
          <group
            position={[0.55, 0.22, 0]}
            ref={el => {
              rightArmRef.current.shoulder = el
            }}
          >
            <mesh material={materials.metal}>
              <sphereGeometry args={[0.1, 16, 16]} />
            </mesh>
            <RoundedBox args={[0.15, 0.34, 0.15]} radius={0.06} position={[0, -0.19, 0]} material={materials.shell} />
            <group
              position={[0, -0.37, 0]}
              ref={el => {
                rightArmRef.current.elbow = el
              }}
            >
              <mesh material={materials.metal}>
                <sphereGeometry args={[0.078, 14, 14]} />
              </mesh>
              <RoundedBox args={[0.13, 0.3, 0.13]} radius={0.055} position={[0, -0.17, 0]} material={materials.shell} />
              <RoundedBox args={[0.11, 0.1, 0.09]} radius={0.04} position={[0, -0.35, 0]} material={materials.metal} />
              {[-0.032, 0, 0.032].map((fx, idx) => (
                <group
                  key={idx}
                  position={[fx, -0.39, 0]}
                  ref={el => {
                    rightArmRef.current.fingers[idx] = el
                  }}
                >
                  <RoundedBox args={[0.024, 0.08, 0.03]} radius={0.01} position={[0, -0.04, 0]} material={materials.shell} />
                </group>
              ))}
            </group>
          </group>
        </group>

        {/* Neck & Power Cables */}
        <mesh position={[0, 1.48, 0]} material={materials.metal}>
          <cylinderGeometry args={[0.15, 0.18, 0.28, 18]} />
        </mesh>
        <mesh geometry={geometries.cables.left} material={materials.rubber} />
        <mesh geometry={geometries.cables.right} material={materials.rubber} />

        {/* Head Pivot at NECK_TOP */}
        <group ref={headRef} position={[0, NECK_TOP, 0]}>
          {/* Ceramic Head Shell */}
          <RoundedBox
            args={[HEAD.w, HEAD.h, HEAD.d]}
            radius={0.18}
            position={[0, HEAD.h / 2, 0]}
            material={materials.shell}
          />

          {/* Side Sensor Pods */}
          {([-1, 1] as const).map(side => (
            <group key={side} position={[side * (HEAD.w / 2 + 0.01), HEAD.h / 2, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} material={materials.metal}>
                <cylinderGeometry args={[0.16, 0.16, 0.08, 18]} />
              </mesh>
              <mesh position={[side * 0.044, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.led}>
                <torusGeometry args={[0.085, 0.014, 8, 20]} />
              </mesh>
            </group>
          ))}

          {/* Recessed Inner Display Screen (revealed when visor lifts) */}
          <group position={[0, HEAD.h / 2, HEAD.d / 2 - 0.012]}>
            <mesh material={materials.screen}>
              <planeGeometry args={[1.48, 0.63]} />
            </mesh>
            <pointLight
              ref={screenLightRef}
              position={[0, 0, 0.45]}
              color={theme.colors.led}
              intensity={0}
              distance={2.6}
            />
          </group>

          {/* Hinged Curved Visor Faceplate */}
          <group ref={visorRef} position={[0, HEAD.h - 0.07, HEAD.d / 2 - 0.058]}>
            <group position={[0, -(HEAD.h / 2 - 0.07), 0]}>
              {/* Visor Bezel Frame */}
              <RoundedBox args={[1.64, 0.78, 0.08]} radius={0.12} position={[0, 0, 0.025]} material={materials.metal} />
              {/* Curved Dark Glass */}
              <mesh geometry={geometries.glass} position={[0, 0, GLASS_FRONT]} material={materials.glass} />

              {/* Blinking Glowing Eyes */}
              <mesh ref={leftEyeRef} position={[-0.25, 0.05, onGlass(-0.25)]} material={materials.led}>
                <capsuleGeometry args={[0.052, 0.16, 8, 16]} />
              </mesh>
              <mesh ref={rightEyeRef} position={[0.25, 0.05, onGlass(0.25)]} material={materials.led}>
                <capsuleGeometry args={[0.052, 0.16, 8, 16]} />
              </mesh>

              {/* Three Status Bar Segments */}
              {[-0.08, 0, 0.08].map((bx, i) => (
                <mesh key={i} position={[bx, -0.2, onGlass(bx)]} material={materials.led}>
                  <boxGeometry args={[0.052, 0.026, 0.01]} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>

      <ContactShadows position={[0, 0.01, 0]} opacity={0.34} scale={5.5} blur={2.4} far={2.4} />
    </>
  )
}

export function CompanionRobot({
  shellColor = DEFAULT_COLORS.shell,
  metalColor = DEFAULT_COLORS.metal,
  rubberColor = DEFAULT_COLORS.rubber,
  glassColor = DEFAULT_COLORS.glass,
  ledColor = DEFAULT_COLORS.led,
  screenColor = DEFAULT_COLORS.screen,
  screenTitle = '',
  screenTagline = '',
  titleFont,
  taglineFont,
  openOn = 'hover',
  open,
  defaultOpen = false,
  onOpenChange,
  size = 480,
  turn = -20,
  followPointer = true,
  headFollow = 20,
  waveEvery = 9,
  blinkEvery = 5.2,
  pulseSeconds = 2.4,
  breathing = 0.6,
  ledGlow = 100,
  openSpeed = 0.35,
  waveSpeed = 100,
  reducedMotion,
  label = 'Companion robot',
  className,
  style,
  onClick,
  onKeyDown,
  ...rest
}: CompanionRobotProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const mounted = useSyncExternalStore(
    () => () => {},
    getTrue,
    getFalse
  )
  const osReduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getFalse)
  const tabVisible = useSyncExternalStore(subscribeVisibility, getTabVisible, getTrue)

  const isReduced = reducedMotion ?? osReduced
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const isPinned = open !== undefined ? open : internalOpen

  const [theme, setTheme] = useState<ThemeValues>({
    colors: DEFAULT_COLORS,
    titleFamily: FALLBACK_SANS,
    taglineFamily: FALLBACK_MONO
  })

  const liveRef = useRef<LiveState>({
    pointerX: 0,
    pointerY: 0,
    hovered: false,
    pinned: isPinned,
    scroll: 0,
    settings: {
      openOn,
      turn,
      headFollow: followPointer ? headFollow : 0,
      waveEvery,
      blinkEvery,
      pulseSeconds,
      breathing,
      ledGlow,
      openSpeed,
      waveSpeed,
      animate: !isReduced
    }
  })

  useEffect(() => {
    liveRef.current.pinned = isPinned
    liveRef.current.settings = {
      openOn,
      turn,
      headFollow: followPointer ? headFollow : 0,
      waveEvery,
      blinkEvery,
      pulseSeconds,
      breathing,
      ledGlow,
      openSpeed,
      waveSpeed,
      animate: !isReduced
    }
  }, [
    isPinned,
    openOn,
    turn,
    followPointer,
    headFollow,
    waveEvery,
    blinkEvery,
    pulseSeconds,
    breathing,
    ledGlow,
    openSpeed,
    waveSpeed,
    isReduced
  ])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const cs = getComputedStyle(el)
    const monoVar = cs.getPropertyValue('--font-mono').trim()
    setTheme({
      colors: {
        shell: resolveColor(el, shellColor, DEFAULT_COLORS.shell),
        metal: resolveColor(el, metalColor, DEFAULT_COLORS.metal),
        rubber: resolveColor(el, rubberColor, DEFAULT_COLORS.rubber),
        glass: resolveColor(el, glassColor, DEFAULT_COLORS.glass),
        led: resolveColor(el, ledColor, DEFAULT_COLORS.led),
        screen: resolveColor(el, screenColor, DEFAULT_COLORS.screen)
      },
      titleFamily: cs.fontFamily || FALLBACK_SANS,
      taglineFamily: monoVar || FALLBACK_MONO
    })
  }, [shellColor, metalColor, rubberColor, glassColor, ledColor, screenColor])

  // Track scroll progress when openOn === 'scroll'
  useEffect(() => {
    if (openOn !== 'scroll' || !rootRef.current) return
    const el = rootRef.current
    const updateScroll = () => {
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const progress = clamp01((vh - rect.top) / (vh * 0.65 + rect.height * 0.35))
      liveRef.current.scroll = progress
    }
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
    }
  }, [openOn])

  const setPinned = useCallback(
    (next: boolean) => {
      if (open === undefined) setInternalOpen(next)
      onOpenChange?.(next)
    },
    [open, onOpenChange]
  )

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    onClick?.(e)
    if (openOn === 'hover') setPinned(!isPinned)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (openOn !== 'hover') return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setPinned(!isPinned)
    } else if (e.key === 'Escape' && isPinned) {
      e.preventDefault()
      setPinned(false)
    }
  }

  return (
    <>
      <style>{ROBOT_CSS}</style>
      <div
        ref={rootRef}
        data-slot='companion-robot'
        data-reduced-motion={isReduced ? 'true' : 'false'}
        role={openOn === 'hover' ? 'button' : undefined}
        tabIndex={openOn === 'hover' ? 0 : undefined}
        aria-label={label}
        aria-pressed={openOn === 'hover' ? isPinned : undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onPointerEnter={() => {
          liveRef.current.hovered = true
        }}
        onPointerLeave={() => {
          liveRef.current.hovered = false
          liveRef.current.pointerX = 0
          liveRef.current.pointerY = 0
        }}
        onPointerMove={e => {
          if (!followPointer || e.pointerType !== 'mouse') return
          const rect = e.currentTarget.getBoundingClientRect()
          liveRef.current.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2
          liveRef.current.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2
        }}
        style={{
          width: '100%',
          maxWidth: `${size}px`,
          aspectRatio: '4 / 5',
          position: 'relative',
          touchAction: 'pan-y',
          cursor: openOn === 'hover' ? 'pointer' : undefined,
          ...style
        }}
        className={cx(ROOT_CLASS, className)}
        {...rest}
      >
        {mounted && (
          <div className={`${ROOT_CLASS}__stage`}>
            <SceneBoundary>
              <Canvas
                dpr={[1, MAX_PIXEL_RATIO]}
                camera={{ fov: FOV, position: [0, CAM_Y + ROBOT_HEIGHT * 0.48, CAM_Z], near: 0.1, far: 50 }}
                gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
                frameloop={tabVisible ? 'always' : 'never'}
              >
                <Suspense fallback={null}>
                  <RobotScene
                    liveRef={liveRef}
                    theme={theme}
                    screenTitle={screenTitle}
                    screenTagline={screenTagline}
                    titleFont={titleFont}
                    taglineFont={taglineFont}
                  />
                </Suspense>
              </Canvas>
            </SceneBoundary>
          </div>
        )}
      </div>
    </>
  )
}
