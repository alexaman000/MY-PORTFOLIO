'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ArrowDownIcon, ArrowUpRightIcon, DownloadIcon, EyeIcon, TerminalIcon, XIcon } from 'lucide-react'
import { PORTFOLIO_CONFIG } from '@/config/portfolio'
import {
  EDITORIAL_EASE,
  InkButton,
  MaskedWord,
  revealTransition,
  useMediaQuery,
} from '@/components/ui/ink-primitives'

const PARALLAX_SPRING = { stiffness: 120, damping: 24, mass: 0.6 }

/**
 * Editorial cut-out portrait frame.
 * Renders the user's real cut-out photo with the signature duotone ink filter when configured
 * in `PORTFOLIO_CONFIG.portrait.src`. When no photo is supplied yet, renders a refined architectural
 * editorial silhouette placeholder (no fake AI face, no broken image paths).
 */
const PortraitStage = ({ started }: { started: boolean }) => {
  const reduceMotion = useReducedMotion()
  const [imageFailed, setImageFailed] = useState(false)
  const { portrait, brand } = PORTFOLIO_CONFIG
  const hasRealPhoto = Boolean(portrait.src && !imageFailed)

  return (
    <m.div
      initial={reduceMotion ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 36, scale: 0.96 }}
      animate={started ? { opacity: 1, y: 0, scale: 1 } : undefined}
      transition={revealTransition(reduceMotion, 0.35, 1.05)}
      className='relative mx-auto flex w-full max-w-[340px] flex-col items-center justify-end sm:max-w-[380px] lg:max-w-[420px]'
    >
      {/* Editorial backing plate & subtle radial ink ring behind portrait */}
      <div
        aria-hidden
        className='pointer-events-none absolute inset-x-6 bottom-6 top-6 rounded-t-full border border-[#171412]/12 bg-[#ece8e0]/80'
      />
      <div
        aria-hidden
        className='pointer-events-none absolute bottom-10 h-56 w-56 rounded-full bg-[#ff4829]/14 blur-2xl'
      />

      {hasRealPhoto ? (
        <div className='relative z-10 w-full overflow-hidden rounded-t-[180px] rounded-b-2xl border border-b-2 border-[#171412]/20 border-b-[#171412] bg-[#171412]'>
          <img
            src={portrait.src}
            alt={portrait.alt}
            width={portrait.width}
            height={portrait.height}
            onError={() => setImageFailed(true)}
            className='ea-portrait-duotone mx-auto block h-[340px] w-full scale-[1.18] object-cover object-[50%_46%] select-none sm:h-[385px]'
          />
          <div
            aria-hidden
            className='pointer-events-none absolute inset-0 rounded-t-[180px] rounded-b-2xl shadow-[inset_0_0_32px_rgba(23,20,18,0.35)]'
          />
        </div>
      ) : (
        <div
          aria-label='Portrait placeholder for Aman Raj'
          className='relative z-10 flex h-[340px] w-full flex-col justify-between overflow-hidden rounded-t-[180px] border border-b-2 border-[#171412]/20 border-b-[#171412] bg-[#faf8f5] px-6 pb-5 pt-10 sm:h-[375px]'
        >
          {/* Centered top tag safely inside the arch apex */}
          <div className='flex items-center justify-center gap-2 font-mono-tech text-[10px] uppercase tracking-widest text-[#6e655e]'>
            <span>FRAME // 01</span>
            <span className='text-[#ff4829]'>·</span>
            <span className='text-[#ff4829]'>PORTRAIT SLOT</span>
          </div>

          {/* Architectural silhouette & monogram — never a fake generated face */}
          <div className='relative flex flex-1 flex-col items-center justify-center'>
            <svg
              viewBox='0 0 220 240'
              className='h-44 w-44 text-[#171412] sm:h-48 sm:w-48'
              aria-hidden='true'
            >
              {/* Concentric radar / editorial frame rings */}
              <circle cx='110' cy='96' r='74' fill='none' stroke='#171412' strokeOpacity='0.1' strokeDasharray='4 4' />
              <circle cx='110' cy='96' r='54' fill='none' stroke='#ff4829' strokeOpacity='0.35' />
              {/* Minimalist cut-out bust silhouette */}
              <circle cx='110' cy='78' r='28' fill='#171412' />
              <path
                d='M46 218c4-46 28-72 64-72s60 26 64 72Z'
                fill='#171412'
              />
              {/* Subtle orange lapel accent */}
              <path d='M94 148l16 32 16-32' fill='none' stroke='#ff4829' strokeWidth='3' strokeLinecap='round' />
            </svg>

            <span className='-mt-2 font-display text-2xl font-black tracking-tighter text-[#171412]/15'>
              {brand.shortMonogram}
            </span>
          </div>

          {/* Clear instructions for single-path swap */}
          <div className='rounded-xl border border-dashed border-[#171412]/20 bg-[#f6f4f0] px-3 py-2 text-center'>
            <p className='font-mono-tech text-[10px] uppercase tracking-wider text-[#171412]'>
              Configurable Portrait Placeholder
            </p>
            <p className='mt-0.5 text-[11px] text-[#6e655e]'>
              Set <code className='font-mono-tech text-[#ff4829]'>portrait.src</code> in <code className='font-mono-tech text-[#171412]'>src/config/portfolio.ts</code>
            </p>
          </div>
        </div>
      )}

      {/* Editorial caption plate anchored to bottom edge */}
      <div className='relative z-20 -mt-3 flex w-[88%] items-center justify-between rounded-full border border-[#171412]/20 bg-[#faf8f5] px-4 py-2 shadow-sm'>
        <span className='font-mono-tech text-[11px] uppercase tracking-wider text-[#171412]'>
          BIT Mesra · IMSC
        </span>
        <span className='inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#ff4829]'>
          <TerminalIcon className='h-3 w-3' />
          <span>2nd Yr · CGPA 8.1</span>
        </span>
      </div>
    </m.div>
  )
}

export const Hero = () => {
  const reduceMotion = useReducedMotion()
  const isFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const [splashDone, setSplashDone] = useState(Boolean(reduceMotion))
  const [roleIndex, setRoleIndex] = useState(0)
  const [resumeOpen, setResumeOpen] = useState(false)

  const heroRef = useRef<HTMLElement>(null)

  // Cursor parallax motion values
  const firstXRaw = useMotionValue(0)
  const lastXRaw = useMotionValue(0)
  const portraitXRaw = useMotionValue(0)
  const firstX = useSpring(firstXRaw, PARALLAX_SPRING)
  const lastX = useSpring(lastXRaw, PARALLAX_SPRING)
  const portraitX = useSpring(portraitXRaw, PARALLAX_SPRING)

  const { hero, brand, resume, contact } = PORTFOLIO_CONFIG
  const linkedinLink = contact.links.find(l => l.id === 'linkedin')
  const githubLink = contact.links.find(l => l.id === 'github')

  // Ink-style introductory splash timing
  useEffect(() => {
    if (reduceMotion) {
      setSplashDone(true)
      return
    }

    const timer = window.setTimeout(() => {
      setSplashDone(true)
    }, 1050)

    return () => window.clearTimeout(timer)
  }, [reduceMotion])

  // Rotating professional designation
  useEffect(() => {
    const interval = window.setInterval(() => {
      setRoleIndex(prev => (prev + 1) % hero.roles.length)
    }, 2600)
    return () => window.clearInterval(interval)
  }, [hero.roles.length])

  // Close resume modal with Escape
  useEffect(() => {
    if (!resumeOpen) return
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setResumeOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [resumeOpen])

  // Subtle cursor-following depth on desktop fine pointers
  useEffect(() => {
    if (!isFinePointer || !isDesktop || reduceMotion) return

    const onMove = (e: PointerEvent) => {
      if (!heroRef.current) return
      const rect = heroRef.current.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / rect.width - 0.5

      firstXRaw.set(nx * -10)
      lastXRaw.set(nx * 12)
      portraitXRaw.set(nx * 18)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [isFinePointer, isDesktop, reduceMotion, firstXRaw, lastXRaw, portraitXRaw])

  return (
    <section
      id='home'
      ref={heroRef}
      className='relative min-h-[100svh] overflow-hidden border-b border-[#171412]/12 bg-[#f6f4f0] pt-20 pb-8 sm:pt-24 sm:pb-10 lg:pb-12'
    >
      {/* Ink Splash Introductory Curtain */}
      <AnimatePresence>
        {!splashDone && !reduceMotion && (
          <m.div
            aria-hidden
            initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
            onClick={() => setSplashDone(true)}
            className='fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#171412] text-[#f6f4f0]'
          >
            <div className='flex flex-col items-center gap-4 px-6 text-center'>
              <m.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                className='font-display text-5xl font-black uppercase tracking-tighter sm:text-7xl'
              >
                <span className='text-[#ff4829]'>{hero.firstName}</span>{' '}
                <span
                  style={{
                    WebkitTextStroke: '1.5px #f6f4f0',
                    color: 'transparent',
                  }}
                >
                  {hero.lastName}
                </span>
              </m.div>
              <m.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.65, delay: 0.15, ease: EDITORIAL_EASE }}
                className='h-[2px] w-36 origin-left bg-[#ff4829]'
              />
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Subtle architectural grid lines */}
      <div aria-hidden className='ea-paper-grain pointer-events-none absolute inset-0 opacity-70' />

      <div className='relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10'>
        {/* Top Metadata & Availability Status Bar */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={splashDone ? { opacity: 1, y: 0 } : undefined}
          transition={revealTransition(reduceMotion, 0.05, 0.7)}
          className='mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#171412]/12 pb-3'
        >
          <div className='inline-flex items-center gap-2.5 rounded-full border border-[#171412]/15 bg-[#faf8f5] px-3.5 py-1.5'>
            <span className='relative flex h-2 w-2'>
              <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff4829] opacity-75' />
              <span className='relative inline-flex h-2 w-2 rounded-full bg-[#ff4829]' />
            </span>
            <span className='font-mono-tech text-xs font-medium text-[#171412]'>
              {brand.status}
            </span>
          </div>

          <div className='flex items-center gap-4 font-mono-tech text-[11px] uppercase tracking-wider text-[#6e655e]'>
            <span>BIT Mesra</span>
            <span aria-hidden className='text-[#ff4829]'>/</span>
            <span>Founder, WebbyBuilder</span>
          </div>
        </m.div>

        {/* Giant Editorial Name Composition + Layered Portrait */}
        <div className='relative grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-8'>
          {/* Left / Main Typographic Column */}
          <div className='relative z-20 lg:col-span-7'>
            {/* Giant Oversized Name with Fill / Outlined Contrast */}
            <h1 className='select-none font-display text-[clamp(3.75rem,11.5vw,8.25rem)] font-black uppercase leading-[0.86] tracking-[-0.045em]'>
              <m.span style={{ x: firstX }} className='block text-[#ff4829]'>
                <MaskedWord text={hero.firstName} delay={0.1} from='below' started={splashDone} />
              </m.span>
              <m.span style={{ x: lastX }} className='ea-outline-text mt-1 block'>
                <MaskedWord text={hero.lastName} delay={0.22} from='above' reverse started={splashDone} />
              </m.span>
            </h1>

            {/* Rotating Professional Designation */}
            <m.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={splashDone ? { opacity: 1, y: 0 } : undefined}
              transition={revealTransition(reduceMotion, 0.45, 0.8)}
              className='mt-7 flex items-center gap-3'
            >
              <span className='font-mono-tech text-xs uppercase tracking-widest text-[#6e655e]'>
                Role //
              </span>
              <div className='relative h-7 min-w-0 flex-1 overflow-hidden sm:flex-none sm:min-w-[240px]'>
                <AnimatePresence mode='wait'>
                  <m.span
                    key={hero.roles[roleIndex]}
                    initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
                    transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
                    className='absolute inset-0 flex items-center font-mono-tech text-sm font-medium text-[#171412] sm:text-base'
                  >
                    <span className='mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#ff4829]' />
                    {hero.roles[roleIndex]}
                  </m.span>
                </AnimatePresence>
              </div>
            </m.div>

            {/* Editorial Headline & Supporting Copy */}
            <m.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={splashDone ? { opacity: 1, y: 0 } : undefined}
              transition={revealTransition(reduceMotion, 0.55, 0.85)}
              className='mt-6 max-w-xl'
            >
              <p className='text-2xl font-semibold leading-snug tracking-tight text-[#171412] sm:text-3xl'>
                {hero.headline}
              </p>
              <p className='mt-4 text-base leading-relaxed text-[#403732] sm:text-lg'>
                {hero.description}
              </p>
            </m.div>

            {/* Primary & Secondary CTAs */}
            <m.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={splashDone ? { opacity: 1, y: 0 } : undefined}
              transition={revealTransition(reduceMotion, 0.68, 0.85)}
              className='mt-8 flex flex-wrap items-center gap-4'
            >
              <InkButton
                label={hero.primaryCta.label}
                href={hero.primaryCta.href}
                variant='primary'
              />
              <InkButton
                label={hero.secondaryCta.label}
                href={hero.secondaryCta.href}
                icon='up-right'
              />
              <button
                type='button'
                onClick={() => setResumeOpen(true)}
                className='inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#171412]/25 bg-[#faf8f5] px-5 py-3 text-sm font-medium text-[#171412] transition-colors hover:border-[#171412] hover:bg-[#171412] hover:text-[#f6f4f0]'
              >
                <EyeIcon className='h-4 w-4 text-[#ff4829]' />
                <span>View {resume.label}</span>
              </button>
            </m.div>

            {/* Social Profile Pills with Official Logos */}
            <m.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={splashDone ? { opacity: 1, y: 0 } : undefined}
              transition={revealTransition(reduceMotion, 0.78, 0.85)}
              className='mt-5 flex flex-wrap items-center gap-3'
            >
              {githubLink && (
                <a
                  href={githubLink.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='group inline-flex items-center gap-2.5 rounded-full border border-[#171412]/18 bg-[#faf8f5] px-4 py-2 font-mono-tech text-xs font-medium text-[#171412] transition-all hover:-translate-y-0.5 hover:border-[#171412] hover:bg-[#171412] hover:text-[#f6f4f0]'
                >
                  <svg viewBox='0 0 24 24' className='h-4 w-4 fill-current' aria-hidden='true'>
                    <path d='M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z' />
                  </svg>
                  <span>GitHub</span>
                  <ArrowUpRightIcon className='h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
                </a>
              )}

              {linkedinLink && (
                <a
                  href={linkedinLink.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='group inline-flex items-center gap-2.5 rounded-full border border-[#171412]/18 bg-[#faf8f5] px-4 py-2 font-mono-tech text-xs font-medium text-[#171412] transition-all hover:-translate-y-0.5 hover:border-[#0A66C2] hover:bg-[#0A66C2] hover:text-[#f6f4f0]'
                >
                  <svg viewBox='0 0 24 24' className='h-4 w-4 fill-current' aria-hidden='true'>
                    <path d='M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z' />
                  </svg>
                  <span>LinkedIn</span>
                  <ArrowUpRightIcon className='h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
                </a>
              )}
            </m.div>
          </div>

          {/* Right: Layered Central Portrait Stage */}
          <m.div style={{ x: portraitX }} className='relative z-10 lg:col-span-5'>
            <PortraitStage started={splashDone} />
          </m.div>
        </div>

        {/* Bottom Scroll Cue */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={splashDone ? { opacity: 1 } : undefined}
          transition={revealTransition(reduceMotion, 0.85, 0.8)}
          className='mt-9 flex items-center justify-between border-t border-[#171412]/10 pt-4 text-xs text-[#6e655e]'
        >
          <span className='font-mono-tech uppercase tracking-wider'>
            Backend · AI Automation · Full-Stack
          </span>
          <a
            href='#about'
            className='group inline-flex items-center gap-2 font-mono-tech uppercase tracking-wider text-[#171412] transition-colors hover:text-[#ff4829]'
          >
            <span>Scroll to explore</span>
            <ArrowDownIcon className='h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5' />
          </a>
        </m.div>
      </div>

      {/* Resume Preview Modal */}
      <AnimatePresence>
        {resumeOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setResumeOpen(false)}
            className='fixed inset-0 z-50 flex items-center justify-center bg-[#171412]/70 p-4 backdrop-blur-sm'
          >
            <m.div
              role='dialog'
              aria-modal='true'
              aria-label='Aman Raj Resume'
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              onClick={e => e.stopPropagation()}
              className='relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#171412]/20 bg-[#faf8f5] shadow-2xl'
            >
              <div className='flex flex-wrap items-center justify-between gap-3 border-b border-[#171412]/12 px-5 py-4 sm:px-6'>
                <div>
                  <p className='font-mono-tech text-[11px] uppercase tracking-widest text-[#ff4829]'>
                    Curriculum Vitae // Aman Raj
                  </p>
                  <h2 className='font-display text-lg font-black text-[#171412]'>
                    Software Development Engineer &amp; AI Automation
                  </h2>
                </div>

                <div className='flex items-center gap-2'>
                  <a
                    href={resume.href}
                    download={resume.fileName}
                    className='inline-flex items-center gap-1.5 rounded-full bg-[#171412] px-4 py-2 font-mono-tech text-xs text-[#f6f4f0] transition-colors hover:bg-[#ff4829]'
                  >
                    <DownloadIcon className='h-3.5 w-3.5' />
                    <span>Download</span>
                  </a>
                  <a
                    href={resume.href}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='inline-flex items-center gap-1.5 rounded-full border border-[#171412]/20 px-3.5 py-2 font-mono-tech text-xs text-[#171412] transition-colors hover:border-[#171412]'
                  >
                    <span>Open Tab</span>
                    <ArrowUpRightIcon className='h-3.5 w-3.5' />
                  </a>
                  <button
                    type='button'
                    aria-label='Close resume preview'
                    onClick={() => setResumeOpen(false)}
                    className='inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#171412]/20 text-[#171412] transition-colors hover:bg-[#171412] hover:text-[#f6f4f0]'
                  >
                    <XIcon className='h-4 w-4' />
                  </button>
                </div>
              </div>

              <div className='overflow-y-auto bg-[#ece8e0] p-4 sm:p-6'>
                <img
                  src={resume.href}
                  alt='Aman Raj Resume'
                  className='mx-auto w-full rounded-xl border border-[#171412]/15 bg-white shadow-md'
                />
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  )
}
