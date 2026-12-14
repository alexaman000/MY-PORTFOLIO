'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { SVGProps } from 'react'
import { m, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import type { Transition } from 'motion/react'
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const

export const revealTransition = (
  reduceMotion: boolean | null,
  delay: number,
  duration = 0.95
): Transition => {
  return reduceMotion ? { duration: 0 } : { delay, duration, ease: EDITORIAL_EASE }
}

/**
 * Shared editorial SVG filters:
 * - ea-ink-duotone: maps grayscale values through deep ink (#171412), warm charcoal, accent orange (#ff4829), and paper (#f6f4f0)
 * - ea-ink-outline: creates a crisp 2px inner silhouette outline without overlapping vector paths
 */
export const InkFilters = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg width='0' height='0' aria-hidden focusable='false' className='pointer-events-none fixed opacity-0' {...props}>
      <defs>
        <filter id='ea-ink-duotone' colorInterpolationFilters='sRGB'>
          <feColorMatrix
            type='matrix'
            values='0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0'
          />
          <feComponentTransfer>
            <feFuncR type='table' tableValues='0.090 0.25 1 0.965' />
            <feFuncG type='table' tableValues='0.078 0.215 0.282 0.957' />
            <feFuncB type='table' tableValues='0.071 0.195 0.161 0.941' />
          </feComponentTransfer>
        </filter>

        <filter id='ea-ink-outline'>
          <feMorphology in='SourceAlpha' operator='erode' radius='2' result='inside' />
          <feComposite in='SourceGraphic' in2='inside' operator='out' />
        </filter>
      </defs>
    </svg>
  )
}

export interface InkButtonProps {
  label: string
  icon?: 'right' | 'up-right'
  href?: string
  target?: string
  rel?: string
  download?: boolean | string
  disabled?: boolean
  onClick?: () => void
  variant?: 'default' | 'primary' | 'light'
  className?: string
}

/**
 * Editorial pill button with ink-flood hover fill and sliding arrow disc.
 */
export const InkButton = ({
  label,
  icon = 'right',
  href,
  target,
  rel,
  download,
  disabled = false,
  onClick,
  variant = 'default',
  className,
}: InkButtonProps) => {
  const Arrow = icon === 'up-right' ? ArrowUpRightIcon : ArrowRightIcon
  const classes = cn(
    'ea-cta',
    icon === 'up-right' && 'ea-cta-diagonal',
    variant === 'primary' && 'ea-cta-primary',
    variant === 'light' && 'ea-cta-light',
    className
  )

  const content = (
    <>
      <span className='ea-cta-label'>{label}</span>
      <span aria-hidden className='ea-cta-mark'>
        <Arrow className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
        <Arrow className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
      </span>
    </>
  )

  if (href) {
    return (
      <a href={href} target={target} rel={rel} download={download} className={classes}>
        {content}
      </a>
    )
  }

  return (
    <button type='button' className={classes} disabled={disabled} onClick={onClick}>
      {content}
    </button>
  )
}

interface MaskedWordProps {
  text: string
  delay?: number
  from?: 'below' | 'above'
  reverse?: boolean
  letterStagger?: number
  started?: boolean
  className?: string
}

const measureKerning = (element: HTMLElement, text: string) => {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return []

  const style = getComputedStyle(element)
  const shown = style.textTransform === 'uppercase' ? text.toUpperCase() : text
  context.font = `${style.fontWeight} 100px ${style.fontFamily}`

  const width = (value: string) => context.measureText(value).width

  return [...shown].map((letter, index) => {
    const next = shown[index + 1]
    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0
  })
}

/**
 * Reveals giant display words letter-by-letter inside overflow masks while preserving true font pair kerning.
 */
export const MaskedWord = ({
  text,
  delay = 0,
  from = 'below',
  reverse = false,
  letterStagger = 0.055,
  started = true,
  className,
}: MaskedWordProps) => {
  const [kerning, setKerning] = useState<number[]>([])
  const wordRef = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()

  const letters = [...text]
  const offset = from === 'below' ? '108%' : '-108%'

  useEffect(() => {
    let active = true
    document.fonts.ready.then(() => {
      if (active && wordRef.current) {
        setKerning(measureKerning(wordRef.current, text))
      }
    })
    return () => {
      active = false
    }
  }, [text])

  return (
    <span ref={wordRef} className={cn('inline-block whitespace-nowrap', className)}>
      <span className='sr-only'>{text}</span>
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index
        return (
          <span
            key={`${letter}-${index}`}
            aria-hidden='true'
            className='ea-letter-mask inline-block'
            style={kerning[index] ? { marginRight: `${kerning[index]}em` } : undefined}
          >
            <m.span
              className='inline-block'
              initial={reduceMotion ? { transform: 'translateY(0%)' } : { transform: `translateY(${offset})` }}
              animate={started ? { transform: 'translateY(0%)' } : undefined}
              transition={revealTransition(reduceMotion, delay + order * letterStagger, 1.0)}
            >
              {letter === ' ' ? '\u00A0' : letter}
            </m.span>
          </span>
        )
      })}
    </span>
  )
}

export const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}

type CursorMode = 'dot' | 'link' | 'inspect'

const TRAIL_SPRING = { stiffness: 420, damping: 34, mass: 0.5 }

function resolveCursorMode(target: EventTarget | null): { mode: CursorMode; label: string } {
  if (!(target instanceof Element)) return { mode: 'dot', label: '' }

  const inspectable = target.closest('[data-cursor-label]')
  if (inspectable) {
    return {
      mode: 'inspect',
      label: inspectable.getAttribute('data-cursor-label') || 'Inspect',
    }
  }

  if (target.closest('a, button, [role="button"], input, textarea, select')) {
    return { mode: 'link', label: '' }
  }

  return { mode: 'dot', label: '' }
}

/**
 * Editorial ink cursor: a crisp dot and trailing ring on desktop fine pointers.
 * Automatically disabled on touch devices and when prefers-reduced-motion is enabled.
 */
export const EditorialCursor = () => {
  const isFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const reduceMotion = useReducedMotion()

  const enabled = isFinePointer && isDesktop && !reduceMotion

  const [visible, setVisible] = useState(false)
  const [cursorState, setCursorState] = useState<{ mode: CursorMode; label: string }>({
    mode: 'dot',
    label: '',
  })

  const rawX = useMotionValue(-100)
  const rawY = useMotionValue(-100)
  const ringX = useSpring(rawX, TRAIL_SPRING)
  const ringY = useSpring(rawY, TRAIL_SPRING)

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('ea-cursor-active')
      return
    }

    document.body.classList.add('ea-cursor-active')

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      rawX.set(e.clientX)
      rawY.set(e.clientY)
      setVisible(true)
      setCursorState(resolveCursorMode(e.target))
    }

    const onLeave = () => setVisible(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    return () => {
      document.body.classList.remove('ea-cursor-active')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled, rawX, rawY])

  if (!enabled || !visible) return null

  const { mode, label } = cursorState
  const ringSize = mode === 'inspect' ? 76 : mode === 'link' ? 46 : 36

  return (
    <div aria-hidden className='pointer-events-none fixed inset-0 z-50 overflow-hidden'>
      {/* Trailing ink ring / inspect disc */}
      <m.div
        className={cn(
          'fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition-[width,height,background-color,border-color] duration-200',
          mode === 'inspect'
            ? 'bg-[#ff4829] text-[#f6f4f0] border border-[#ff4829] shadow-lg'
            : mode === 'link'
              ? 'border border-[#ff4829] bg-[#ff4829]/10'
              : 'border border-[#171412]/35 bg-transparent'
        )}
        style={{
          x: ringX,
          y: ringY,
          width: ringSize,
          height: ringSize,
        }}
      >
        {mode === 'inspect' && (
          <span className='font-mono-tech text-[10px] uppercase tracking-wider font-medium'>
            {label}
          </span>
        )}
      </m.div>

      {/* Core ink dot */}
      <m.div
        className={cn(
          'fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#171412] transition-transform duration-150',
          mode === 'inspect' ? 'scale-0' : mode === 'link' ? 'scale-75 bg-[#ff4829]' : 'scale-100'
        )}
        style={{
          x: rawX,
          y: rawY,
          width: 8,
          height: 8,
        }}
      />
    </div>
  )
}
