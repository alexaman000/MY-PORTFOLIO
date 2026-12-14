'use client'

import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { m, useReducedMotion } from 'motion/react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { PORTFOLIO_CONFIG } from '@/config/portfolio'
import type { BuildingCard } from '@/config/portfolio'
import { EDITORIAL_EASE, useMediaQuery } from '@/components/ui/ink-primitives'
import { cn } from '@/lib/utils'

const CoverIllustration = ({ art }: { art: BuildingCard['art'] }) => {
  switch (art) {
    case 'backend':
      return (
        <svg viewBox='0 0 160 120' className='h-full w-full' aria-hidden='true'>
          <rect x='18' y='20' width='124' height='22' rx='4' fill='#b4a6d8' />
          <rect x='18' y='50' width='124' height='22' rx='4' fill='#9b8ac7' />
          <rect x='18' y='80' width='124' height='22' rx='4' fill='#f6f1fb' />
          <circle cx='32' cy='31' r='3.5' fill='#171412' />
          <circle cx='32' cy='61' r='3.5' fill='#171412' />
          <circle cx='32' cy='91' r='3.5' fill='#ff4829' />
        </svg>
      )
    case 'automation':
      return (
        <svg viewBox='0 0 160 120' className='h-full w-full' aria-hidden='true'>
          <circle cx='80' cy='60' r='38' fill='#fbe7da' />
          <path d='M42 60a38 38 0 0 1 76 0Z' fill='#ff9f80' />
          <circle cx='80' cy='60' r='12' fill='#ff4829' />
          <path d='M22 92h116' stroke='#eab295' strokeWidth='3' strokeLinecap='round' />
        </svg>
      )
    case 'apis':
      return (
        <svg viewBox='0 0 160 120' className='h-full w-full' aria-hidden='true'>
          <circle cx='36' cy='60' r='16' fill='#a3c8de' />
          <circle cx='124' cy='36' r='14' fill='#f6f4f0' />
          <circle cx='124' cy='84' r='14' fill='#ff9f80' />
          <path d='M52 56l58-16M52 64l58 16' stroke='#171412' strokeOpacity='0.55' strokeWidth='2.5' strokeDasharray='4 3' />
        </svg>
      )
    case 'verification':
      return (
        <svg viewBox='0 0 160 120' className='h-full w-full' aria-hidden='true'>
          <rect x='34' y='18' width='92' height='84' rx='6' fill='#f2e9d6' />
          <rect x='48' y='34' width='64' height='6' rx='3' fill='#8fb59a' />
          <rect x='48' y='48' width='48' height='6' rx='3' fill='#a9c8b1' />
          <circle cx='106' cy='80' r='16' fill='#8fb59a' />
          <path d='M99 80l5 5 10-10' fill='none' stroke='#f6f4f0' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round' />
        </svg>
      )
    case 'products':
      return (
        <svg viewBox='0 0 160 120' className='h-full w-full' aria-hidden='true'>
          <rect x='22' y='24' width='116' height='74' rx='8' fill='#faf8f5' />
          <rect x='34' y='38' width='52' height='12' rx='3' fill='#171412' />
          <rect x='34' y='56' width='42' height='6' rx='2' fill='#c7b8a3' />
          <rect x='34' y='68' width='36' height='14' rx='7' fill='#ff4829' />
          <rect x='96' y='38' width='30' height='44' rx='4' fill='#ece4d8' />
        </svg>
      )
  }
}

interface MonographCardProps {
  card: BuildingCard
  isOpen: boolean
  onToggle: () => void
}

const MonographCard = ({ card, isOpen, onToggle }: MonographCardProps) => {
  const reduceMotion = useReducedMotion()
  const isFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [hovered, setHovered] = useState(false)

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isFinePointer || reduceMotion) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({
      rx: -ny * 10,
      ry: nx * 12,
    })
  }

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 })
    setHovered(false)
  }

  const coverOpenAngle = isOpen ? -112 : hovered ? -32 : 0

  return (
    <div className='snap-start shrink-0 w-[290px] sm:w-[320px]'>
      {/* 3D Interactive Monograph Frame */}
      <div
        data-cursor-label={isOpen ? 'Close' : 'Open'}
        onPointerMove={handlePointerMove}
        onPointerEnter={() => isFinePointer && setHovered(true)}
        onPointerLeave={handlePointerLeave}
        onClick={onToggle}
        role='button'
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={`${card.title}: ${isOpen ? 'close details' : 'open engineering sheet'}`}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggle()
          }
        }}
        className='ea-book-stage cursor-pointer select-none focus-visible:outline-none'
      >
        <m.div
          animate={
            reduceMotion
              ? undefined
              : {
                  rotateX: tilt.rx,
                  rotateY: tilt.ry,
                }
          }
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          className='ea-book-frame relative h-[390px] w-full rounded-r-2xl rounded-l-md shadow-[0_22px_40px_-20px_rgba(23,20,18,0.28)]'
        >
          {/* Inside Page / Engineering Sheet (revealed as the cover swings open) */}
          <div className='absolute inset-0 flex flex-col justify-between rounded-r-2xl rounded-l-md border border-[#171412]/18 bg-[#faf8f5] p-6 pl-8'>
            <div>
              <div className='flex items-center justify-between border-b border-[#171412]/10 pb-2.5'>
                <span className='font-mono-tech text-[10px] uppercase tracking-widest text-[#ff4829]'>
                  {card.sheetEyebrow}
                </span>
                <span className='font-mono-tech text-[10px] text-[#6e655e]'>{card.code}</span>
              </div>

              <h4 className='mt-4 text-lg font-semibold leading-snug text-[#171412]'>
                {card.sheetTitle}
              </h4>

              <p className='mt-2.5 text-xs leading-relaxed text-[#403732] sm:text-sm'>
                {card.description}
              </p>
            </div>

            <div className='space-y-2 border-t border-[#171412]/10 pt-3'>
              {card.focusPoints.map(point => (
                <div key={point} className='flex items-center gap-2 text-xs text-[#171412]'>
                  <span className='h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff4829]' />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Swinging 3D Front Cover */}
          <div
            className={cn(
              'ea-book-cover absolute inset-0 flex overflow-hidden rounded-r-2xl rounded-l-md border border-[#171412]/15 transition-[transform,opacity] duration-500',
              isOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
            )}
            style={{
              backgroundColor: card.colors.cover,
              transform: reduceMotion
                ? isOpen
                  ? 'translateX(-88%)'
                  : 'none'
                : `rotateY(${coverOpenAngle}deg)`,
            }}
          >
            {/* Tactile Spine */}
            <div
              className='flex h-full w-6 shrink-0 flex-col items-center justify-between py-4'
              style={{ backgroundColor: card.colors.spine }}
            >
              <span className='h-1.5 w-1.5 rounded-full bg-[#171412]/40' />
              <span className='[writing-mode:vertical-rl] rotate-180 font-mono-tech text-[9px] uppercase tracking-widest text-[#171412]/70'>
                {card.code}
              </span>
              <span className='h-1.5 w-1.5 rounded-full bg-[#171412]/40' />
            </div>

            {/* Cover Face */}
            <div className='flex flex-1 flex-col justify-between p-5'>
              <div>
                <div className='flex items-center justify-between'>
                  <span className='font-mono-tech text-[10px] uppercase tracking-widest text-[#171412]/70'>
                    {card.label}
                  </span>
                  <span
                    className='h-2 w-2 rounded-full'
                    style={{ backgroundColor: card.colors.accent }}
                  />
                </div>

                <h3
                  className='mt-3 font-display text-3xl font-black leading-[0.95] tracking-tight'
                  style={{ color: card.colors.type }}
                >
                  {card.coverLines.map(line => (
                    <span key={line} className='block'>
                      {line}
                    </span>
                  ))}
                </h3>
              </div>

              {/* Custom Geometric Illustration */}
              <div className='my-3 h-28 w-full overflow-hidden rounded-xl border border-[#171412]/10 bg-[#faf8f5]/40 p-1'>
                <CoverIllustration art={card.art} />
              </div>

              {/* Bottom Topics */}
              <div className='flex flex-wrap gap-1.5'>
                {card.topics.map(topic => (
                  <span
                    key={topic}
                    className='rounded-full border border-[#171412]/15 bg-[#faf8f5]/70 px-2 py-0.5 font-mono-tech text-[10px] text-[#171412]'
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </m.div>
      </div>

      {/* Caption below card */}
      <div className='mt-4 flex items-center justify-between px-1'>
        <div>
          <p className='text-sm font-semibold text-[#171412]'>{card.title}</p>
          <p className='font-mono-tech text-[11px] text-[#6e655e]'>
            {isOpen ? 'Click to close sheet' : 'Hover or click to inspect'}
          </p>
        </div>
        <button
          type='button'
          onClick={onToggle}
          className={cn(
            'rounded-full border px-3 py-1 font-mono-tech text-[11px] transition-colors cursor-pointer',
            isOpen
              ? 'border-[#ff4829] bg-[#ff4829] text-[#f6f4f0]'
              : 'border-[#171412]/20 text-[#171412] hover:border-[#171412]'
          )}
        >
          {isOpen ? 'Close' : 'Open'}
        </button>
      </div>
    </div>
  )
}

export const DevelopmentJourney = () => {
  const reduceMotion = useReducedMotion()
  const { journey } = PORTFOLIO_CONFIG
  const [openCardId, setOpenCardId] = useState<string | null>(journey.cards[0]?.id ?? null)
  const trackRef = useRef<HTMLDivElement>(null)

  const scrollTrack = (direction: 'prev' | 'next') => {
    if (!trackRef.current) return
    const offset = direction === 'next' ? 350 : -350
    trackRef.current.scrollBy({
      left: offset,
      behavior: reduceMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <section
      id='journey'
      className='relative overflow-hidden border-b border-[#171412]/12 bg-[#f6f4f0] py-20 sm:py-28'
    >
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-10'>
        {/* Header + Controls */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className='flex flex-col justify-between gap-6 sm:flex-row sm:items-end'
        >
          <div className='max-w-2xl'>
            <p className='font-mono-tech text-xs uppercase tracking-widest text-[#ff4829]'>
              {journey.eyebrow}
            </p>
            <h2 className='mt-3 font-display text-4xl font-black tracking-tight text-[#171412] sm:text-5xl'>
              {journey.heading}
            </h2>
            <p className='mt-3 text-base leading-relaxed text-[#403732] sm:text-lg'>
              {journey.subtitle}
            </p>
          </div>

          <div className='flex items-center gap-2.5'>
            <button
              type='button'
              aria-label='Scroll carousel left'
              onClick={() => scrollTrack('prev')}
              className='inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#171412]/20 bg-[#faf8f5] text-[#171412] transition-colors hover:border-[#171412] hover:bg-[#171412] hover:text-[#f6f4f0] cursor-pointer'
            >
              <ChevronLeftIcon className='h-4 w-4' />
            </button>
            <button
              type='button'
              aria-label='Scroll carousel right'
              onClick={() => scrollTrack('next')}
              className='inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#171412]/20 bg-[#faf8f5] text-[#171412] transition-colors hover:border-[#171412] hover:bg-[#171412] hover:text-[#f6f4f0] cursor-pointer'
            >
              <ChevronRightIcon className='h-4 w-4' />
            </button>
          </div>
        </m.div>

        {/* Horizontal 3D Monograph Track */}
        <div
          ref={trackRef}
          className='mt-12 flex snap-x snap-mandatory gap-7 overflow-x-auto pb-6 pt-2 [scrollbar-width:thin]'
        >
          {journey.cards.map(card => (
            <MonographCard
              key={card.id}
              card={card}
              isOpen={openCardId === card.id}
              onToggle={() => setOpenCardId(prev => (prev === card.id ? null : card.id))}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
