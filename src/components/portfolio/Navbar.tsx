'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { FileDownIcon, MenuIcon, XIcon } from 'lucide-react'
import { PORTFOLIO_CONFIG } from '@/config/portfolio'
import { EDITORIAL_EASE, InkButton } from '@/components/ui/ink-primitives'
import { cn } from '@/lib/utils'

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const [activeId, setActiveId] = useState<string>('home')
  const [mobileOpen, setMobileOpen] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)

      const sections = PORTFOLIO_CONFIG.nav.map(item => item.href.replace('#', ''))
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i])
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 140) {
            setActiveId(sections[i])
            break
          }
        }
      }
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLinkClick = () => {
    setMobileOpen(false)
  }

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300',
        scrolled
          ? 'border-b border-[#171412]/12 bg-[#f6f4f0]/90 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10'>
        {/* Left: Wordmark */}
        <a
          href='#home'
          className='group inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#171412]'
        >
          <span className='inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#171412]/20 font-mono-tech text-[11px] font-medium transition-colors group-hover:border-[#ff4829] group-hover:bg-[#ff4829] group-hover:text-[#f6f4f0]'>
            {PORTFOLIO_CONFIG.brand.shortMonogram}
          </span>
          <span className='font-display text-sm font-black uppercase tracking-tight'>
            {PORTFOLIO_CONFIG.brand.wordmark}
          </span>
        </a>

        {/* Center: Desktop Navigation */}
        <nav aria-label='Primary' className='hidden items-center gap-1 md:flex'>
          {PORTFOLIO_CONFIG.nav.map(item => {
            const id = item.href.replace('#', '')
            const isActive = activeId === id
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors',
                  isActive ? 'text-[#ff4829]' : 'text-[#171412]/75 hover:text-[#171412]'
                )}
              >
                {item.label}
                {isActive && (
                  <m.span
                    layoutId='nav-active-dot'
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease: EDITORIAL_EASE }}
                    className='absolute inset-x-3.5 -bottom-0.5 h-[1.5px] bg-[#ff4829]'
                  />
                )}
              </a>
            )
          })}
        </nav>

        {/* Right: Resume Button + Mobile Toggle */}
        <div className='flex items-center gap-3'>
          <div className='hidden sm:block'>
            <InkButton
              label={PORTFOLIO_CONFIG.resume.label}
              icon='up-right'
              href={PORTFOLIO_CONFIG.resume.href}
              target='_blank'
              rel='noopener noreferrer'
              className='py-1.5 pl-4 pr-1.5 text-xs'
            />
          </div>

          <button
            type='button'
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(prev => !prev)}
            className='inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#171412]/20 text-[#171412] transition-colors hover:border-[#171412] md:hidden'
          >
            {mobileOpen ? <XIcon className='h-4 w-4' /> : <MenuIcon className='h-4 w-4' />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            className='border-b border-[#171412]/15 bg-[#f6f4f0] px-4 pb-6 pt-3 md:hidden'
          >
            <nav aria-label='Mobile primary' className='flex flex-col gap-1'>
              {PORTFOLIO_CONFIG.nav.map(item => {
                const id = item.href.replace('#', '')
                const isActive = activeId === id
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={cn(
                      'flex items-center justify-between rounded-xl px-3 py-2.5 text-base font-medium transition-colors',
                      isActive ? 'bg-[#171412] text-[#f6f4f0]' : 'text-[#171412] hover:bg-[#171412]/5'
                    )}
                  >
                    <span>{item.label}</span>
                    <span className='font-mono-tech text-[11px] opacity-60'>→</span>
                  </a>
                )
              })}
            </nav>

            <div className='mt-4 border-t border-[#171412]/10 pt-4'>
              <a
                href={PORTFOLIO_CONFIG.resume.href}
                target='_blank'
                rel='noopener noreferrer'
                onClick={handleLinkClick}
                className='inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#171412] px-5 py-3 text-sm font-medium text-[#f6f4f0]'
              >
                <FileDownIcon className='h-4 w-4 text-[#ff4829]' />
                <span>View / Download {PORTFOLIO_CONFIG.resume.label}</span>
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  )
}
