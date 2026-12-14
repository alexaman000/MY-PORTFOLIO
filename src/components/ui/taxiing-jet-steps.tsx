'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

/* ----------------------------- RAF Scene Loop ----------------------------- */

type Scene = {
  read?: () => void
  write: (now: number, dt: number) => boolean
  onActive?: (active: boolean) => void
}

type Entry = { scene: Scene; active: boolean }

const entries = new Set<Entry>()
let raf = 0
let last = 0
let listening = false

function tick(now: number) {
  raf = 0
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
  last = now
  let again = false
  for (const e of entries) if (e.active) e.scene.read?.()
  for (const e of entries) if (e.active && e.scene.write(now, dt)) again = true
  if (again) raf = requestAnimationFrame(tick)
  else last = 0
}

function wake() {
  if (raf) return
  for (const e of entries) {
    if (e.active) {
      raf = requestAnimationFrame(tick)
      return
    }
  }
}

function listen() {
  if (listening) return
  listening = true
  window.addEventListener('scroll', wake, { passive: true, capture: true })
  window.addEventListener('resize', wake)
}

function addScene(el: Element, scene: Scene, margin = '50% 0px'): () => void {
  listen()
  const entry: Entry = { scene, active: false }
  entries.add(entry)
  const io = new IntersectionObserver(
    ([e]) => {
      entry.active = !!e?.isIntersecting
      scene.onActive?.(entry.active)
      if (entry.active) wake()
    },
    { rootMargin: margin }
  )
  io.observe(el)
  return () => {
    io.disconnect()
    entries.delete(entry)
  }
}

const styleCache = new WeakMap<HTMLElement | SVGElement, Record<string, string>>()

function put(el: HTMLElement | SVGElement, prop: string, value: string) {
  let c = styleCache.get(el)
  if (!c) styleCache.set(el, (c = {}))
  if (c[prop] === value) return
  c[prop] = value
  el.style.setProperty(prop, value)
}

function follow(current: number, target: number, dt: number, tau: number) {
  const next = current + (target - current) * (1 - Math.exp(-dt / tau))
  return Math.abs(target - next) < 2e-5 ? target : next
}

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v)
const smooth = (u: number) => u * u * (3 - 2 * u)

/* ----------------------------- Geometry Math ----------------------------- */

const TAXI = {
  ground: 620,
  jetY: 40,
  runway: 446,
  lift: [506, 568] as const,
}

function taxiX(y: number, narrow: boolean) {
  const sm = (a: number, b: number) => smooth(clamp((y - a) / (b - a)))
  const base = narrow ? 86 : 74
  const bend = narrow ? 4 : 9
  return base - bend * sm(145, 205) + bend * 1.15 * sm(275, 340)
}

function taxiY(p: number) {
  return 28 + 530 * (0.78 * p + 0.22 * p * p * p * p)
}

/* ----------------------------- Vector Craft ----------------------------- */

/**
 * Top-down editorial swept-wing jet SVG styled in the portfolio's ink (#171412),
 * warm paper (#f6f4f0), and accent orange (#ff4829) palette.
 */
function JetTop({ shadow = false }: { shadow?: boolean }) {
  if (shadow) {
    return (
      <svg viewBox='0 0 120 140' className='h-auto w-full' aria-hidden='true'>
        <path
          d='M60 6 C64 6 67 24 67 46 L112 78 L112 90 L67 74 L66 108 L86 124 L86 132 L63 122 L60 132 L57 122 L34 132 L34 124 L54 108 L53 74 L8 90 L8 78 L53 46 C53 24 56 6 60 6 Z'
          fill='#171412'
        />
      </svg>
    )
  }

  return (
    <svg viewBox='0 0 120 140' className='h-auto w-full' aria-hidden='true'>
      {/* Deep Ink Fuselage & Swept Wings */}
      <path
        d='M60 6 C64 6 67 24 67 46 L112 78 L112 90 L67 74 L66 108 L86 124 L86 132 L63 122 L60 132 L57 122 L34 132 L34 124 L54 108 L53 74 L8 90 L8 78 L53 46 C53 24 56 6 60 6 Z'
        fill='#171412'
        stroke='#faf8f5'
        strokeWidth='1.5'
      />
      {/* Cockpit Canopy */}
      <path d='M60 16 C63 16 64 26 64 34 L56 34 C56 26 57 16 60 16 Z' fill='#f6f4f0' />
      {/* Accent Spine Stripe */}
      <line x1='60' y1='38' x2='60' y2='122' stroke='#ff4829' strokeWidth='2.5' strokeLinecap='round' />
      {/* Wing Panel Lines */}
      <path d='M53 56 L18 82 M67 56 L102 82' stroke='#f6f4f0' strokeOpacity='0.28' strokeWidth='1.1' />
      {/* Engine Pods */}
      <rect x='48' y='88' width='6' height='14' rx='2' fill='#403732' />
      <rect x='66' y='88' width='6' height='14' rx='2' fill='#403732' />
      {/* Navigation Lights: Red Port, Emerald Starboard, Top Beacon */}
      <circle cx='9' cy='84' r='2.8' fill='#ff4829' className='s-jet-beacon' />
      <circle cx='111' cy='84' r='2.8' fill='#10b981' className='s-jet-beacon' />
      <circle cx='60' cy='68' r='2.4' fill='#ff4829' className='s-jet-beacon' />
    </svg>
  )
}

/* ----------------------------- Component ----------------------------- */

export interface TaxiingStepItem {
  id: string
  title: string
  context?: string
  type?: string
  description: string
}

export interface TaxiingJetStepsProps {
  id?: string
  eyebrow: string
  titleLead: string
  titleAccent: string
  description?: string
  steps: TaxiingStepItem[]
  runwayCode?: string
  className?: string
}

export function TaxiingJetSteps({
  id,
  eyebrow,
  titleLead,
  titleAccent,
  description,
  steps,
  runwayCode = '27',
  className,
}: TaxiingJetStepsProps) {
  const reduceMotion = useReducedMotion()
  const still = Boolean(reduceMotion)

  const sectionRef = useRef<HTMLElement>(null)
  const groundRef = useRef<HTMLDivElement>(null)
  const jetRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const itemRefs = useRef<(HTMLLIElement | null)[]>([])
  const activeIdxRef = useRef(0)

  const [narrow, setNarrow] = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const on = () => setNarrow(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // Evenly distribute ground station markers along the taxiway
  const stationPositions = steps.map((_, i) => {
    const start = 76
    const end = 398
    if (steps.length <= 1) return start
    return start + ((end - start) * i) / (steps.length - 1)
  })

  const draw = (p: number, w: number, h: number) => {
    if (!groundRef.current || !jetRef.current || !shadowRef.current) return

    const y = taxiY(p)
    const xPct = taxiX(y, narrow)
    const xPx = (xPct / 100) * w
    const dx = ((taxiX(y + 2, narrow) - taxiX(y - 2, narrow)) / 100) * w
    const dy = (4 / 100) * h
    const angle = 180 - (Math.atan2(dx, dy) * 180) / Math.PI
    const up = smooth(clamp((y - TAXI.lift[0]) / (TAXI.lift[1] - TAXI.lift[0])))

    put(
      groundRef.current,
      'transform',
      `translate3d(0, ${((-(y - TAXI.jetY) / TAXI.ground) * 100).toFixed(4)}%, 0)`
    )

    const place = `translate3d(${xPx.toFixed(2)}px, 0, 0)`
    put(
      jetRef.current,
      'transform',
      `${place} translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scale(${(1 + up * 0.28).toFixed(4)})`
    )

    const off = h * (0.04 + up * 0.14)
    put(
      shadowRef.current,
      'transform',
      `${place} translate(-50%, -50%) translate(${(-off * 0.85).toFixed(1)}px, ${(off * 0.75).toFixed(1)}px) rotate(${angle.toFixed(2)}deg) scale(${(1 - up * 0.08).toFixed(4)})`
    )
    put(shadowRef.current, 'opacity', (0.24 * (1 - up * 0.85)).toFixed(3))

    const nextActive = Math.max(
      0,
      stationPositions.reduce((n, s) => (y >= s - 12 ? n + 1 : n), 0) - 1
    )

    if (activeIdxRef.current !== nextActive) {
      activeIdxRef.current = nextActive
      setActiveIdx(nextActive)
    }

    if (counterRef.current) {
      const label = `Checkpoint ${String(nextActive + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`
      if (counterRef.current.textContent !== label) {
        counterRef.current.textContent = label
      }
    }

    itemRefs.current.forEach((li, i) => {
      if (!li) return
      li.classList.toggle('is-on', i <= nextActive)
      li.classList.toggle('is-now', i === nextActive)
    })
  }

  useEffect(() => {
    if (still || !sectionRef.current) return
    const el = sectionRef.current
    let rect = { top: 0, height: 1, w: el.clientWidth, h: window.innerHeight }
    let targetP = 0
    let smoothP = 0
    let initialized = false

    const scene: Scene = {
      read: () => {
        const r = el.getBoundingClientRect()
        rect = {
          top: r.top,
          height: r.height,
          w: el.clientWidth,
          h: window.innerHeight,
        }
        const scrollable = Math.max(1, rect.height - rect.h)
        targetP = clamp(-rect.top / scrollable, 0, 1)
        if (!initialized) {
          smoothP = targetP
          initialized = true
        }
      },
      write: (_now, dt) => {
        smoothP = follow(smoothP, targetP, dt, 0.085)
        draw(smoothP, rect.w, rect.h)
        return Math.abs(targetP - smoothP) > 1e-4
      },
    }

    const cleanup = addScene(el, scene)
    scene.read?.()
    scene.write(0, 1 / 60)

    return cleanup
  }, [still, narrow, steps.length])

  // Reduced motion: render one still mid-runway frame with every milestone shown
  useEffect(() => {
    if (!still || !sectionRef.current) return
    draw(0.45, sectionRef.current.clientWidth, window.innerHeight)
    itemRefs.current.forEach(li => li?.classList.add('is-on'))
  }, [still, narrow, steps.length])

  const jumpToStation = (idx: number) => {
    if (!sectionRef.current || still) return
    const rect = sectionRef.current.getBoundingClientRect()
    const sectionTop = window.scrollY + rect.top
    const scrollable = Math.max(1, sectionRef.current.offsetHeight - window.innerHeight)
    const targetY = (stationPositions[idx] ?? 76) + 2
    let lo = 0
    let hi = 1
    for (let step = 0; step < 16; step++) {
      const mid = (lo + hi) * 0.5
      if (taxiY(mid) < targetY) lo = mid
      else hi = mid
    }
    const mapped = clamp((lo + hi) * 0.5, 0, 0.96)
    window.scrollTo({
      top: sectionTop + scrollable * mapped,
      behavior: 'smooth',
    })
  }

  const at = (y: number) => `${((y / TAXI.ground) * 100).toFixed(4)}%`
  const line: string[] = []
  for (let y = 0; y <= TAXI.runway + 4; y += 2) {
    line.push(`${taxiX(y, narrow).toFixed(3)},${y}`)
  }
  const lights: [number, number][] = []
  for (let y = 12; y < TAXI.runway - 8; y += 26) {
    lights.push([y, taxiX(y, narrow)])
  }
  const rx = taxiX(TAXI.runway, narrow)

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={id ? `${id}-title` : undefined}
      className={cn('s-taxi', className)}
    >
      <div className='s-taxi-stage'>
        {/* Moving Apron & Runway Ground */}
        <div className='s-taxi-ground' ref={groundRef} aria-hidden='true'>
          <div
            className='s-taxi-runway'
            style={{
              top: at(TAXI.runway),
              left: `${rx - (narrow ? 12 : 14)}%`,
              right: `${100 - rx - (narrow ? 12 : 14)}%`,
            }}
          >
            <div className='s-taxi-threshold'>
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
            <span className='s-taxi-designator'>{runwayCode}</span>
            <span className='s-taxi-centre' />
          </div>

          <svg
            className='s-taxi-paint'
            viewBox={`0 0 100 ${TAXI.ground}`}
            preserveAspectRatio='none'
          >
            <polyline className='s-taxi-tyres' points={line.join(' ')} />
            <polyline className='s-taxi-line' points={line.join(' ')} />
          </svg>

          {lights.map(([y, x], i) => (
            <Fragment key={i}>
              <span
                className='s-taxi-light'
                style={{ top: at(y), left: `calc(${x}% - ${narrow ? 12 : 10}vmin)` }}
              />
              <span
                className='s-taxi-light'
                style={{ top: at(y), left: `calc(${x}% + ${narrow ? 12 : 10}vmin)` }}
              />
            </Fragment>
          ))}

          {stationPositions.map((y, i) => (
            <span
              key={steps[i]?.id ?? y}
              className='s-taxi-mark'
              style={{
                top: at(y),
                left: `calc(${taxiX(y, narrow)}% + ${narrow ? 5 : 4}vmin)`,
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
          ))}
        </div>

        {/* Readability Gradient Overlay */}
        <div className='s-taxi-shade' aria-hidden='true' />

        {/* Ground Shadow & Top-Down Vector Craft */}
        <div className='s-taxi-jet s-taxi-jet--shadow' ref={shadowRef} aria-hidden='true'>
          <JetTop shadow />
        </div>
        <div className='s-taxi-jet' ref={jetRef} aria-hidden='true'>
          <JetTop />
        </div>

        {/* Foreground Editorial Copy + Milestone List */}
        <div className='relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 pb-6 pt-18 sm:px-6 md:pb-6 md:pt-20 lg:px-10'>
          <div className='w-[80%] max-w-xl md:w-full md:max-w-[54%]'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <p className='font-mono-tech text-[11px] uppercase tracking-widest text-[#ff4829] sm:text-xs'>
                {eyebrow}
              </p>
              <span
                ref={counterRef}
                className='font-mono-tech text-[11px] text-[#6e655e]'
              >
                Checkpoint 01 / {String(steps.length).padStart(2, '0')}
              </span>
            </div>

            <h2
              id={id ? `${id}-title` : undefined}
              className='mt-1.5 font-display text-2xl font-black tracking-tight text-[#171412] sm:mt-2 sm:text-4xl lg:text-5xl'
            >
              {titleLead}{' '}
              <em className='font-serif-accent font-normal text-[#ff4829]'>
                {titleAccent}
              </em>
            </h2>

            {description && (
              <p className='mt-1.5 hidden text-xs leading-relaxed text-[#403732] sm:mt-2 sm:block sm:text-sm'>
                {description}
              </p>
            )}

            {/* Mobile: One-by-One Active Spotlight + Full 7-Step Checkpoint Rail */}
            <div className='mt-3 space-y-2.5 md:hidden'>
              {steps[activeIdx] && (
                <div className='rounded-2xl border border-[#171412]/16 border-l-[3px] border-l-[#ff4829] bg-[#faf8f5]/95 p-3.5 shadow-[0_10px_24px_-14px_rgba(23,20,18,0.22)]'>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#ff4829]'>
                      {String(activeIdx + 1).padStart(2, '0')} // {steps[activeIdx].type ?? 'Milestone'}
                    </span>
                    {steps[activeIdx].context && (
                      <span className='truncate font-mono-tech text-[10px] text-[#6e655e]'>
                        {steps[activeIdx].context}
                      </span>
                    )}
                  </div>
                  <h3 className='mt-1 font-display text-base font-bold leading-snug text-[#171412]'>
                    {steps[activeIdx].title}
                  </h3>
                  <p className='mt-1 text-xs leading-relaxed text-[#403732]'>
                    {steps[activeIdx].description}
                  </p>
                </div>
              )}

              <ol className='space-y-1' aria-label='Experience checkpoints'>
                {steps.map((step, i) => {
                  const isCurrent = i === activeIdx
                  const isPassed = i <= activeIdx
                  return (
                    <li key={step.id}>
                      <button
                        type='button'
                        onClick={() => jumpToStation(i)}
                        className={cn(
                          'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-all',
                          isCurrent
                            ? 'border-[#ff4829]/60 bg-[#171412] text-[#f6f4f0]'
                            : isPassed
                              ? 'border-[#171412]/15 bg-[#faf8f5]/90 text-[#171412]'
                              : 'border-[#171412]/10 bg-[#faf8f5]/55 text-[#6e655e]'
                        )}
                      >
                        <span className='flex min-w-0 items-center gap-2'>
                          <span
                            className={cn(
                              'font-mono-tech text-[10px] font-semibold',
                              isCurrent ? 'text-[#ff4829]' : isPassed ? 'text-[#ff4829]' : 'text-[#6e655e]'
                            )}
                          >
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span className='truncate text-xs font-medium'>{step.title}</span>
                        </span>
                        <span
                          className={cn(
                            'h-1.5 w-1.5 shrink-0 rounded-full',
                            isCurrent ? 'bg-[#ff4829]' : isPassed ? 'bg-[#ff4829]/60' : 'bg-[#171412]/20'
                          )}
                        />
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>

            {/* Desktop: Full Interactive Runway List */}
            <ol className='mt-3.5 hidden space-y-1.5 sm:mt-4 md:block'>
              {steps.map((step, i) => (
                <li
                  key={step.id}
                  ref={el => {
                    itemRefs.current[i] = el
                  }}
                  onClick={() => jumpToStation(i)}
                  className='s-taxi-step-item cursor-pointer rounded-r-xl px-3 py-2 sm:px-3.5'
                >
                  <div className='flex flex-wrap items-baseline justify-between gap-2'>
                    <h3 className='flex items-baseline gap-2.5 text-sm font-semibold text-[#171412] sm:text-base'>
                      <span className='font-mono-tech text-xs text-[#ff4829]'>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{step.title}</span>
                    </h3>
                    {step.type && (
                      <span className='font-mono-tech text-[10px] uppercase tracking-wider text-[#6e655e]'>
                        {step.type}
                      </span>
                    )}
                  </div>
                  <p className='mt-1 pl-6 text-xs leading-relaxed text-[#403732] sm:line-clamp-2'>
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
