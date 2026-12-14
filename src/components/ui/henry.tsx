'use client'

/**
 * Henry: a notebook-style portfolio hero. A typed greeting sits in a ruled nav, the copy rises smoothly line by line,
 * a highlighter draws across a word, and a pencil sketch follows the pointer smoothly with an optional stamp.
 */

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode, RefObject } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig, domMax, m, useInView, useMotionValue, useSpring } from 'motion/react'

/* ---------------------------------------------------------------------------------------------------------------
 * Public types
 * ------------------------------------------------------------------------------------------------------------- */

export interface HenryNavItem {
  label: string
  key: string
  href: string
  current?: boolean
}

export interface HenryAvatar {
  src: string | null
  alt?: string
}

export interface HenryExperience {
  label: string
  role: string
  period: string
  chip: string
  dot: string
}

export interface HenryAsset {
  src: string
  width: number
  height: number
}

export interface HenrySketch {
  src?: string
  poster?: string
  width: number
  height: number
}

export interface HenryTiming {
  typeStart?: number
  typeSpeed?: number
  typeJitter?: number
  typePause?: number
  typeHold?: number
  dock?: number
  nav?: number
  navStagger?: number
  content?: number
  stagger?: number
  reveal?: number
  rise?: number
  marker?: number
  markerDraw?: number
  sketch?: number
  sketchFade?: number
  stamp?: number
}

export interface HenryScrub {
  range?: number
  ease?: number
  invert?: boolean
  restAt?: number
}

export interface HenryPlacement {
  x?: number
  y?: number
  subjectX?: number
}

export interface HenryStamp extends HenryAsset {
  x?: number
  y?: number
  size?: number
  rotate?: number
}

export interface HenryAvatarHover {
  spread?: number
  lift?: number
  scale?: number
  tilt?: number
}

export interface HenryCursor {
  pixel?: number
  ctaScale?: number
}

export interface HenryProps {
  greeting?: string
  label?: string
  headline?: ReactNode
  description?: ReactNode
  primaryAction?: { label: string; href: string }
  secondaryAction?: { label: string; href: string }
  status?: string
  nav?: HenryNavItem[]
  avatars?: HenryAvatar[]
  avatarSize?: number
  sketch?: HenrySketch
  stamp?: HenryStamp
  placement?: HenryPlacement
  scrub?: HenryScrub
  avatarHover?: HenryAvatarHover
  cursor?: HenryCursor
  timing?: HenryTiming
  grain?: number
  pixelCursor?: boolean
  sketchFilter?: boolean
  reducedMotion?: boolean
  className?: string
}

/* ---------------------------------------------------------------------------------------------------------------
 * Defaults
 * ------------------------------------------------------------------------------------------------------------- */

const DEFAULT_TIMING = {
  typeStart: 0.1,
  typeSpeed: 0.036,
  typeJitter: 0.02,
  typePause: 0.08,
  typeHold: 0.15,
  dock: 0.5,
  nav: 0.1,
  navStagger: 0.05,
  content: 0.08,
  stagger: 0.08,
  reveal: 0.55,
  rise: 12,
  marker: 0.12,
  markerDraw: 0.85,
  sketch: 0.15,
  sketchFade: 0.65,
  stamp: 0
}

const DEFAULT_SCRUB = { range: 1, ease: 0.14, invert: false, restAt: 0.5 }
const DEFAULT_STAMP = { x: 85, y: 85, size: 22, rotate: -10 }
const DEFAULT_AVATAR_HOVER = { spread: 10, lift: 4, scale: 1.1, tilt: 4 }
const DEFAULT_CURSOR = { pixel: 1.5, ctaScale: 1.25 }
const DEFAULT_SKETCH_SIZE = { width: 1024, height: 1024 }

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const CLICKABLE = 'a[href], button, [role="button"], summary, label'
const FRAME = 1 / 30

const ARROW = {
  hotspot: [0, 0],
  rows: [
    'X...........',
    'XX..........',
    'XOX.........',
    'XOOX........',
    'XOOOX.......',
    'XOOOOX......',
    'XOOOOOX.....',
    'XOOOOOOX....',
    'XOOOOOOOX...',
    'XOOOOOOOOX..',
    'XOOOOOOOOOX.',
    'XOOOOOOXXXXX',
    'XOOOXOOX....',
    'XOOXXOOX....',
    'XOX..XOOX...',
    'XX...XOOX...',
    'X.....XOOX..',
    '......XOOX..',
    '.......XX...'
  ]
}

const HAND = {
  hotspot: [5, 0],
  rows: [
    '.....XX.........',
    '....XOOX........',
    '....XOOX........',
    '....XOOX........',
    '....XOOX........',
    '....XOOXXX......',
    '....XOOXOOXXX...',
    '....XOOXOOXOOXX.',
    '.XX.XOOXOOXOOXOX',
    'XOOXXOOOOOOOOOOX',
    'XOOOOOOOOOOOOOOX',
    '.XOOOOOOOOOOOOOX',
    '..XOOOOOOOOOOOOX',
    '..XOOOOOOOOOOOX.',
    '...XOOOOOOOOOOX.',
    '...XOOOOOOOOOX..',
    '....XOOOOOOOOX..',
    '....XXXXXXXXXX..'
  ]
}

const draw = ({ rows, hotspot }: { rows: string[]; hotspot: number[] }) => {
  const pixels = (mark: string) =>
    rows.flatMap((row, y) => [...row].map((cell, x) => (cell === mark ? `M${x} ${y}h1v1h-1z` : ''))).join('')
  return {
    width: rows[0]?.length ?? 0,
    height: rows.length,
    hx: hotspot[0] ?? 0,
    hy: hotspot[1] ?? 0,
    ink: pixels('X'),
    fill: pixels('O')
  }
}

const CURSOR_SPRITES = { arrow: draw(ARROW), hand: draw(HAND) }
const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/* ---------------------------------------------------------------------------------------------------------------
 * Scoped styles
 * ------------------------------------------------------------------------------------------------------------- */

const HENRY_CSS = `
.nb-root {
  --color-nb-paper: var(--paper, #f6f4f0);
  --color-nb-ink: var(--ink, #171412);
  --color-nb-muted: var(--ink-soft, #403732);
  --color-nb-label: var(--accent, #ff4829);
  --color-nb-rule: var(--border-ink, rgba(23, 20, 18, 0.14));
  --color-nb-highlight: var(--accent, #ff4829);
  --color-nb-card: var(--paper-card, #faf8f5);
  --color-nb-tag-freelance: #f8dccb;
  --color-nb-dot-freelance: #ff4829;
  --color-nb-tag-startup: #ece4d8;
  --color-nb-dot-startup: #171412;
  --color-nb-tag-studio: #d3e6f1;
  --color-nb-dot-studio: #2c6f91;
  --font-nb-mono: var(--font-mono, 'IBM Plex Mono', ui-monospace, monospace);
}

.nb-root.font-nb-mono, .nb-root .font-nb-mono { font-family: var(--font-nb-mono); }
.nb-root.text-nb-ink, .nb-root .text-nb-ink { color: var(--color-nb-ink); }
.nb-root .text-nb-muted { color: var(--color-nb-muted); }
.nb-root .text-nb-label { color: var(--color-nb-label); }
.nb-root .bg-nb-rule { background-color: var(--color-nb-rule); }
.nb-root .bg-nb-tag-freelance { background-color: var(--color-nb-tag-freelance); }
.nb-root .bg-nb-dot-freelance { background-color: var(--color-nb-dot-freelance); }
.nb-root .bg-nb-tag-startup { background-color: var(--color-nb-tag-startup); }
.nb-root .bg-nb-dot-startup { background-color: var(--color-nb-dot-startup); }
.nb-root .bg-nb-tag-studio { background-color: var(--color-nb-tag-studio); }
.nb-root .bg-nb-dot-studio { background-color: var(--color-nb-dot-studio); }

.nb-paper {
  background-color: var(--color-nb-paper);
}

.nb-paper::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  opacity: var(--nb-grain);
  pointer-events: none;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.36 0 0 0 0 0.29 0 0 0 0 0.2 0 0 0 0.12 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
  background-size: 240px 240px;
}

[data-pixel-cursor],
[data-pixel-cursor] * {
  cursor: none;
}

.nb-nav-link {
  position: relative;
  display: inline-block;
  padding-block: 0.45em;
}

.nb-nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0.2em;
  height: 1.5px;
  background: var(--color-nb-label);
  scale: 0 1;
  transform-origin: left;
  transition: scale 300ms cubic-bezier(0.22, 1, 0.36, 1);
}

.nb-nav-link:hover::after,
.nb-nav-link[aria-current='page']::after {
  scale: 1 1;
}

.nb-nav-link:focus-visible {
  outline: 1.5px solid currentColor;
  outline-offset: 2px;
}

.nb-key {
  margin-left: 0.35em;
  font-size: 0.8em;
  color: var(--color-nb-muted);
}

.nb-rule {
  height: 1px;
  margin-top: 10px;
  background: var(--color-nb-rule);
  transform-origin: left;
}

.nb-caret {
  display: inline-block;
  vertical-align: -0.15em;
  margin-left: 0.1em;
  width: 0.48em;
  height: 1em;
  background: var(--color-nb-label);
  animation: nb-blink 1s steps(1) infinite;
}

@keyframes nb-blink {
  50% { opacity: 0; }
}

.nb-marker {
  position: absolute;
  z-index: -1;
  left: -0.08em;
  right: -0.06em;
  top: 0.22em;
  bottom: 0.14em;
  color: var(--color-nb-highlight);
  opacity: 0.26;
  clip-path: polygon(0% 0%, 0% 0%, -10% 100%, 0% 100%);
}

[data-ready='true'] .nb-marker {
  animation: nb-marker-draw var(--nb-marker-draw) cubic-bezier(0.4, 0, 0.3, 1) var(--nb-marker-pause) both;
}

@keyframes nb-marker-draw {
  from { clip-path: polygon(0% 0%, 0% 0%, -10% 100%, 0% 100%); }
  to { clip-path: polygon(0% 0%, 110% 0%, 100% 100%, 0% 100%); }
}

.nb-tag {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
  padding: 0.05em 0.55em;
  border-radius: 6px;
  border: 1px solid rgba(23, 20, 18, 0.14);
  font-family: var(--font-nb-mono);
  font-size: 0.86em;
  font-weight: 600;
  line-height: 1.6;
  color: var(--color-nb-ink);
  vertical-align: baseline;
  transition: translate 180ms ease-out, box-shadow 180ms ease-out, border-color 180ms ease-out;
}

.nb-tag:hover,
.nb-tag:focus-visible {
  translate: 0 -1px;
  border-color: var(--color-nb-ink);
  box-shadow: 0 4px 12px -4px rgb(23 20 18 / 0.18);
}

.nb-tag-dot {
  width: 0.42em;
  height: 0.42em;
  flex: none;
  border-radius: 999px;
}

.nb-pop {
  position: absolute;
  z-index: 30;
  left: 50%;
  bottom: calc(100% + 10px);
  translate: -50% 0;
  margin-left: var(--nb-pop-shift, 0px);
  display: block;
  width: max-content;
  max-width: 16rem;
  padding: 10px 14px 11px;
  border: 1px solid rgb(23 20 18 / 0.18);
  border-radius: 10px;
  background: var(--color-nb-card);
  box-shadow: 0 12px 24px -12px rgb(23 20 18 / 0.24);
  font-family: var(--font-nb-mono);
  font-size: 11.5px;
  line-height: 1.45;
  text-align: left;
  white-space: normal;
  pointer-events: none;
}

.nb-pop-head {
  display: flex;
  align-items: center;
  gap: 0.5em;
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-nb-label);
}

.nb-pop-line {
  position: relative;
  display: block;
  margin-top: 7px;
  padding-left: 14px;
}

.nb-pop-line::before {
  content: '';
  position: absolute;
  left: 3px;
  top: 0.7em;
  bottom: 0.7em;
  width: 1px;
  background: var(--color-nb-rule);
}

.nb-pop-role,
.nb-pop-period {
  position: relative;
  display: block;
}

.nb-pop-role {
  font-weight: 700;
  color: var(--color-nb-ink);
}

.nb-pop-period {
  margin-top: 3px;
  color: var(--color-nb-muted);
}

.nb-pop-role::before,
.nb-pop-period::before {
  content: '';
  position: absolute;
  left: -14px;
  top: 0.45em;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  border: 1px solid var(--color-nb-ink);
  background: var(--color-nb-card);
}

.nb-pop-role::before {
  background: var(--color-nb-label);
  border-color: var(--color-nb-label);
}

.nb-pop-caret {
  position: absolute;
  top: 100%;
  left: calc(50% - var(--nb-pop-shift, 0px));
  width: 9px;
  height: 9px;
  border-right: 1px solid rgb(23 20 18 / 0.18);
  border-bottom: 1px solid rgb(23 20 18 / 0.18);
  background: var(--color-nb-card);
  translate: -50% -50%;
  rotate: 45deg;
}

.nb-button {
  display: inline-flex;
  align-items: center;
  gap: 0.65em;
  padding: 0.72em 1.45em;
  border-radius: 9999px;
  background: var(--color-nb-ink);
  color: var(--color-nb-paper);
  font-family: var(--font-sans, inherit);
  font-size: 0.85rem;
  font-weight: 600;
  transition: background-color 220ms ease-out;
}

.nb-button:hover {
  background: var(--color-nb-label);
}

.nb-button-arrow {
  transition: translate 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.nb-button:hover .nb-button-arrow {
  translate: 3px 0;
}

.nb-sketch-paper {
  filter: grayscale(1) contrast(1.22) brightness(1.06) sepia(0.12);
  mix-blend-mode: multiply;
  -webkit-mask-image: radial-gradient(circle at 50% 48%, #000 52%, transparent 94%);
  mask-image: radial-gradient(circle at 50% 48%, #000 52%, transparent 94%);
}
`

/* ---------------------------------------------------------------------------------------------------------------
 * Context & Utilities
 * ------------------------------------------------------------------------------------------------------------- */

interface HenryContextValue {
  prefersReduced: boolean
}

const HenryContext = createContext<HenryContextValue>({ prefersReduced: false })

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    onStoreChange => {
      if (typeof window === 'undefined') return () => {}
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onStoreChange)
      return () => mql.removeEventListener('change', onStoreChange)
    },
    () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false),
    () => false
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Subcomponents
 * ------------------------------------------------------------------------------------------------------------- */

export function MarkerHighlight({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('relative z-[1] inline-block', className)}>
      <span className='relative z-[1]'>{children}</span>
      <svg
        aria-hidden='true'
        viewBox='0 0 220 34'
        preserveAspectRatio='none'
        className='nb-marker h-[calc(100%-0.36em)] w-full'
      >
        <path
          d='M2 22 C45 12, 120 10, 218 16 L216 28 C145 24, 60 27, 4 30 Z'
          fill='currentColor'
        />
      </svg>
    </span>
  )
}

export function ExperienceBadge({ label, role, period, chip, dot }: HenryExperience) {
  const [open, setOpen] = useState(false)
  const { prefersReduced } = useContext(HenryContext)
  const popRef = useRef<HTMLSpanElement>(null)
  const [shift, setShift] = useState(0)

  useLayoutEffect(() => {
    if (!open || !popRef.current) return
    const rect = popRef.current.getBoundingClientRect()
    const pad = 12
    if (rect.left < pad) setShift(pad - rect.left)
    else if (rect.right > window.innerWidth - pad) setShift(window.innerWidth - pad - rect.right)
    else setShift(0)
  }, [open])

  return (
    <span className='relative inline-block'>
      <button
        type='button'
        aria-expanded={open}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen(v => !v)}
        className={cn('nb-tag cursor-pointer', chip)}
      >
        <span className={cn('nb-tag-dot', dot)} aria-hidden='true' />
        <span>{label}</span>
      </button>

      <AnimatePresence>
        {open && (
          <m.span
            ref={popRef}
            role='tooltip'
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            style={{ '--nb-pop-shift': `${shift}px` } as CSSProperties}
            className='nb-pop'
          >
            <span className='nb-pop-head'>
              <span className={cn('nb-tag-dot', dot)} aria-hidden='true' />
              <span>{label}</span>
            </span>
            <span className='nb-pop-line'>
              <span className='nb-pop-role'>{role}</span>
              <span className='nb-pop-period'>{period}</span>
            </span>
            <span className='nb-pop-caret' aria-hidden='true' />
          </m.span>
        )}
      </AnimatePresence>
    </span>
  )
}

export function SoftBreak() {
  return (
    <>
      <span className='sm:hidden'> </span>
      <br className='hidden sm:inline' />
    </>
  )
}

function PixelCursorOverlay({
  rootRef,
  pixel,
  ctaScale
}: {
  rootRef: RefObject<HTMLDivElement | null>
  pixel: number
  ctaScale: number
}) {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const [visible, setVisible] = useState(false)
  const [kind, setKind] = useState<'arrow' | 'hand'>('arrow')

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const hit = (e.target as HTMLElement | null)?.closest(CLICKABLE)
      setKind(hit ? 'hand' : 'arrow')
    }
    const onLeave = () => setVisible(false)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [rootRef, x, y])

  const sprite = CURSOR_SPRITES[kind]
  const scale = kind === 'hand' ? pixel * ctaScale : pixel

  if (!visible) return null

  return (
    <m.div
      aria-hidden='true'
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        x,
        y,
        marginLeft: -sprite.hx * scale,
        marginTop: -sprite.hy * scale,
        pointerEvents: 'none',
        zIndex: 9999
      }}
    >
      <svg
        width={sprite.width * scale}
        height={sprite.height * scale}
        viewBox={`0 0 ${sprite.width} ${sprite.height}`}
        shapeRendering='crispEdges'
      >
        <path d={sprite.fill} fill='#faf8f5' />
        <path d={sprite.ink} fill='#171412' />
      </svg>
    </m.div>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Main Henry Component
 * ------------------------------------------------------------------------------------------------------------- */

export function Henry({
  greeting = "Hi, I'm Aman.",
  label = 'Who am I',
  headline,
  description,
  primaryAction,
  secondaryAction,
  status,
  nav = [],
  avatars = [],
  avatarSize = 160,
  sketch,
  stamp,
  scrub: scrubProp,
  avatarHover: avatarHoverProp,
  cursor: cursorProp,
  timing: timingProp,
  grain = 0.35,
  pixelCursor = false,
  sketchFilter = true,
  reducedMotion,
  className
}: HenryProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const isInView = useInView(rootRef, { once: true, amount: 0.1 })

  const timing = useMemo(() => ({ ...DEFAULT_TIMING, ...timingProp }), [timingProp])
  const scrub = useMemo(() => ({ ...DEFAULT_SCRUB, ...scrubProp }), [scrubProp])
  const stampCfg = useMemo(() => (stamp ? { ...DEFAULT_STAMP, ...stamp } : null), [stamp])
  const avatarHover = useMemo(() => ({ ...DEFAULT_AVATAR_HOVER, ...avatarHoverProp }), [avatarHoverProp])
  const cursorCfg = useMemo(() => ({ ...DEFAULT_CURSOR, ...cursorProp }), [cursorProp])
  const sketchSize = useMemo(
    () => (sketch ? { width: sketch.width || DEFAULT_SKETCH_SIZE.width, height: sketch.height || DEFAULT_SKETCH_SIZE.height } : DEFAULT_SKETCH_SIZE),
    [sketch]
  )

  const osReduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const prefersReduced = reducedMotion ?? osReduced
  const isFine = useMediaQuery(FINE_POINTER)

  const [typedCount, setTypedCount] = useState(prefersReduced || !greeting ? greeting.length : 0)
  const [hoveredAvatar, setHoveredAvatar] = useState<number | null>(null)

  // GPU-smoothed pointer springs for sketch (zero React re-renders during mousemove)
  const rxRaw = useMotionValue(0)
  const ryRaw = useMotionValue(0)
  const txRaw = useMotionValue(0)
  const rx = useSpring(rxRaw, { stiffness: 140, damping: 24, mass: 0.6 })
  const ry = useSpring(ryRaw, { stiffness: 140, damping: 24, mass: 0.6 })
  const tx = useSpring(txRaw, { stiffness: 140, damping: 24, mass: 0.6 })

  const scrubProgress = useMotionValue(scrub.restAt)
  const scrubTarget = useRef(scrub.restAt)

  // Fast, smooth typing inside the nav bar while content arrives smoothly right away
  useEffect(() => {
    if (!isInView || prefersReduced || !greeting) return
    let cancelled = false
    let timeoutId = 0

    const typeChar = (index: number) => {
      if (cancelled || index > greeting.length) return
      setTypedCount(index)
      const ch = greeting[index - 1]
      const extraPause = ch === ',' || ch === '.' ? timing.typePause : 0
      const jitter = Math.random() * timing.typeJitter
      const delay = (index === 0 ? timing.typeStart : timing.typeSpeed + jitter + extraPause) * 1000
      timeoutId = window.setTimeout(() => typeChar(index + 1), delay)
    }

    typeChar(0)
    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
    }
  }, [isInView, prefersReduced, greeting, timing.typeJitter, timing.typePause, timing.typeSpeed, timing.typeStart])

  // Keyboard shortcuts for nav items
  useEffect(() => {
    if (!nav.length) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
      const match = nav.find(item => item.key.toLowerCase() === e.key.toLowerCase())
      if (!match) return
      if (match.href.startsWith('#')) {
        document.querySelector(match.href)?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' })
      } else {
        window.location.assign(match.href)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [nav, prefersReduced])

  // Scrub video if provided
  useEffect(() => {
    if (!sketch?.src || !videoRef.current || prefersReduced) return
    const video = videoRef.current
    let raf = 0
    const tick = () => {
      const target = scrubTarget.current
      const curr = scrubProgress.get()
      const next = curr + (target - curr) * scrub.ease
      scrubProgress.set(next)
      if (video.duration && Number.isFinite(video.duration)) {
        const wanted = clamp(next, 0, 1) * video.duration
        if (Math.abs(video.currentTime - wanted) > FRAME) video.currentTime = wanted
      }
      if (Math.abs(target - next) > 0.001) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [sketch?.src, prefersReduced, scrub.ease, scrubProgress])

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isFine || prefersReduced) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1)
    const ny = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1)
    const normalized = clamp(0.5 + (nx - 0.5) / Math.max(0.1, scrub.range), 0, 1)
    scrubTarget.current = scrub.invert ? 1 - normalized : normalized
    rxRaw.set((0.5 - ny) * 6)
    ryRaw.set((nx - 0.5) * 9)
    txRaw.set((nx - 0.5) * -10)
  }

  const onPointerLeave = () => {
    scrubTarget.current = scrub.restAt
    rxRaw.set(0)
    ryRaw.set(0)
    txRaw.set(0)
  }

  const rootVars = {
    '--nb-grain': grain,
    '--nb-marker-pause': `${prefersReduced ? 0 : timing.marker}s`,
    '--nb-marker-draw': `${prefersReduced ? 0.2 : timing.markerDraw}s`
  } as CSSProperties

  const ready = prefersReduced || isInView
  const lineAnim = (i: number) => ({
    initial: prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: timing.rise },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: timing.rise },
    transition: {
      delay: prefersReduced ? 0 : timing.content + i * timing.stagger,
      duration: prefersReduced ? 0 : timing.reveal,
      ease: EASE_OUT
    }
  })

  return (
    <LazyMotion features={domMax}>
      <MotionConfig reducedMotion={prefersReduced ? 'always' : 'never'}>
        <HenryContext.Provider value={{ prefersReduced }}>
          <style>{HENRY_CSS}</style>
          <div
            ref={rootRef}
            data-ready={ready ? 'true' : undefined}
            data-pixel-cursor={pixelCursor && isFine && !prefersReduced ? 'true' : undefined}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            style={rootVars}
            className={cn('nb-root nb-paper font-nb-mono text-nb-ink relative overflow-hidden', className)}
          >
            {pixelCursor && isFine && !prefersReduced && (
              <PixelCursorOverlay rootRef={rootRef} pixel={cursorCfg.pixel} ctaScale={cursorCfg.ctaScale} />
            )}

            <div className='relative z-10 px-5 pt-5 pb-6 sm:px-8 sm:pt-6 sm:pb-8'>
              {/* Ruled Navigation Header */}
              <header className='text-xs sm:text-sm'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <div className='min-h-[1.5em] font-bold tracking-tight text-nb-ink'>
                    {greeting && (
                      <span>
                        {greeting.slice(0, typedCount)}
                        {typedCount < greeting.length && <span className='nb-caret' aria-hidden='true' />}
                      </span>
                    )}
                  </div>

                  {nav.length > 0 && (
                    <nav aria-label='Section shortcuts' className='flex flex-wrap items-center gap-x-4 gap-y-1'>
                      {nav.map((item, i) => (
                        <m.a
                          key={item.key + item.label}
                          href={item.href}
                          aria-current={item.current ? 'page' : undefined}
                          initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                          transition={{
                            delay: prefersReduced ? 0 : timing.nav + i * timing.navStagger,
                            duration: 0.4,
                            ease: EASE_OUT
                          }}
                          className='nb-nav-link text-nb-ink'
                        >
                          <span>{item.label}</span>
                          <span className='nb-key'>[{item.key}]</span>
                        </m.a>
                      ))}
                    </nav>
                  )}
                </div>

                <m.div
                  initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={ready ? { scaleX: 1 } : { scaleX: 0 }}
                  transition={{ duration: prefersReduced ? 0 : 0.6, ease: EASE_OUT }}
                  className='nb-rule'
                />
              </header>

              {/* Balanced Two-Column Notebook Content + Framed Sketch */}
              <div className='mt-6 grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8'>
                <div className={sketch ? 'lg:col-span-8' : 'lg:col-span-12'}>
                  {label && (
                    <m.div
                      {...lineAnim(0)}
                      className='flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-nb-label'
                    >
                      <span>{label}</span>
                      <span className='h-px w-8 bg-nb-rule' aria-hidden='true' />
                    </m.div>
                  )}

                  {headline && (
                    <m.h2
                      {...lineAnim(1)}
                      className='mt-3 font-display text-2xl font-black leading-[1.1] tracking-tight text-nb-ink sm:text-4xl lg:text-[2.65rem]'
                    >
                      {headline}
                    </m.h2>
                  )}

                  {description && (
                    <m.div
                      {...lineAnim(2)}
                      className='mt-4 max-w-2xl font-sans text-sm leading-[1.9] text-nb-muted sm:text-[15px]'
                    >
                      {description}
                    </m.div>
                  )}

                  {(primaryAction || secondaryAction) && (
                    <m.div {...lineAnim(3)} className='mt-5 flex flex-wrap items-center gap-4'>
                      {primaryAction && (
                        <a href={primaryAction.href} className='nb-button'>
                          <span>{primaryAction.label}</span>
                          <span className='nb-button-arrow' aria-hidden='true'>→</span>
                        </a>
                      )}
                      {secondaryAction && (
                        <a
                          href={secondaryAction.href}
                          className='nb-nav-link text-xs font-medium text-nb-ink sm:text-sm'
                        >
                          {secondaryAction.label}
                        </a>
                      )}
                    </m.div>
                  )}

                  {(avatars.length > 0 || status) && (
                    <m.div {...lineAnim(4)} className='mt-6 flex flex-wrap items-center gap-3.5'>
                      {avatars.length > 0 && (
                        <div className='flex items-center -space-x-2'>
                          {avatars.map((av, idx) => {
                            const isHovered = hoveredAvatar === idx
                            const shiftX =
                              hoveredAvatar === null
                                ? 0
                                : idx < hoveredAvatar
                                  ? -avatarHover.spread
                                  : idx > hoveredAvatar
                                    ? avatarHover.spread
                                    : 0
                            return (
                              <div
                                key={idx}
                                onMouseEnter={() => setHoveredAvatar(idx)}
                                onMouseLeave={() => setHoveredAvatar(null)}
                                style={{
                                  transform: `translate(${shiftX}px, ${isHovered ? -avatarHover.lift : 0}px) scale(${isHovered ? avatarHover.scale : 1}) rotate(${isHovered ? (idx % 2 === 0 ? -avatarHover.tilt : avatarHover.tilt) : 0}deg)`,
                                  transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                                  zIndex: isHovered ? 10 : idx + 1
                                }}
                                className='h-9 w-9 overflow-hidden rounded-full border-2 border-[#faf8f5] bg-[#ece8e0] shadow-sm'
                              >
                                {av.src ? (
                                  <img
                                    src={av.src}
                                    alt={av.alt ?? ''}
                                    width={avatarSize}
                                    height={avatarSize}
                                    className='h-full w-full scale-[1.22] object-cover object-center'
                                  />
                                ) : (
                                  <div className='flex h-full w-full items-center justify-center font-mono-tech text-[10px] text-[#6e655e]'>
                                    AR
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      )}

                      {status && (
                        <div className='inline-flex items-center gap-2 text-xs text-nb-muted'>
                          <span className='h-2 w-2 rounded-full bg-[#ff4829]' aria-hidden='true' />
                          <span>{status}</span>
                        </div>
                      )}
                    </m.div>
                  )}
                </div>

                {/* Right Column: Cleanly Framed, Unclipped Cursor-Following Sketch */}
                {sketch && (
                  <m.div
                    aria-hidden='true'
                    initial={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
                    animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
                    transition={{
                      delay: prefersReduced ? 0 : timing.sketch,
                      duration: prefersReduced ? 0 : timing.sketchFade,
                      ease: EASE_OUT
                    }}
                    className='flex justify-center lg:col-span-4 lg:justify-end'
                  >
                    <m.div
                      style={
                        isFine && !prefersReduced
                          ? { rotateX: rx, rotateY: ry, x: tx, transformPerspective: 900 }
                          : undefined
                      }
                      className='relative aspect-square w-full max-w-[230px] sm:max-w-[260px]'
                    >
                      {sketch.src ? (
                        <video
                          ref={videoRef}
                          src={sketch.src}
                          poster={sketch.poster}
                          muted
                          playsInline
                          preload='auto'
                          width={sketchSize.width}
                          height={sketchSize.height}
                          className={cn('h-full w-full object-cover object-top', sketchFilter && 'nb-sketch-paper')}
                        />
                      ) : sketch.poster ? (
                        <img
                          src={sketch.poster}
                          alt=''
                          width={sketchSize.width}
                          height={sketchSize.height}
                          className={cn('h-full w-full object-cover object-top', sketchFilter && 'nb-sketch-paper')}
                        />
                      ) : null}

                      {stampCfg && (
                        <m.img
                          src={stampCfg.src}
                          alt=''
                          width={stampCfg.width}
                          height={stampCfg.height}
                          initial={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.3 }}
                          animate={ready ? { opacity: 0.9, scale: 1 } : { opacity: 0, scale: 1.3 }}
                          transition={{
                            delay: prefersReduced ? 0 : timing.sketch + timing.sketchFade + timing.stamp,
                            duration: 0.35,
                            ease: EASE_OUT
                          }}
                          style={{
                            left: `${stampCfg.x}%`,
                            top: `${stampCfg.y}%`,
                            width: `${stampCfg.size}%`,
                            rotate: `${stampCfg.rotate}deg`
                          }}
                          className='pointer-events-none absolute -translate-x-1/2 -translate-y-1/2'
                        />
                      )}
                    </m.div>
                  </m.div>
                )}
              </div>
            </div>
          </div>
        </HenryContext.Provider>
      </MotionConfig>
    </LazyMotion>
  )
}
