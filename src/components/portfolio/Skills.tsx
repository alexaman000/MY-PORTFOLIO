'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { SparklesIcon } from 'lucide-react'
import { PORTFOLIO_CONFIG } from '@/config/portfolio'
import { EDITORIAL_EASE } from '@/components/ui/ink-primitives'
import { CompanionRobot } from '@/components/ui/companion-robot'
import { ToolLogo } from '@/components/ui/tool-logos'
import { cn } from '@/lib/utils'

interface FlattenedTool {
  name: string
  categoryId: string
  categoryTitle: string
}

export const Skills = () => {
  const reduceMotion = useReducedMotion()
  const { skills } = PORTFOLIO_CONFIG
  const [selectedId, setSelectedId] = useState<string>('all')
  const [focusedTool, setFocusedTool] = useState<string | null>(null)
  const [marqueePaused, setMarqueePaused] = useState(false)

  const allTools: FlattenedTool[] = useMemo(
    () =>
      skills.categories.flatMap(cat =>
        cat.skills.map(name => ({
          name,
          categoryId: cat.id,
          categoryTitle: cat.title,
        }))
      ),
    [skills.categories]
  )

  const rowA = useMemo(() => allTools.filter((_, i) => i % 2 === 0), [allTools])
  const rowB = useMemo(() => allTools.filter((_, i) => i % 2 === 1), [allTools])

  const visibleCategories =
    selectedId === 'all'
      ? skills.categories
      : skills.categories.filter(category => category.id === selectedId)

  return (
    <section
      id='skills'
      className='relative overflow-hidden border-b border-[#171412]/12 bg-[#ece8e0]/55 py-12 sm:py-16'
    >
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-10'>
        {/* Compact Header + Interactive Companion Robot */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
          className='grid grid-cols-1 items-center gap-6 lg:grid-cols-12'
        >
          <div className='lg:col-span-8'>
            <div className='max-w-2xl'>
              <p className='font-mono-tech text-xs uppercase tracking-widest text-[#ff4829]'>
                {skills.eyebrow}
              </p>
              <h2 className='mt-2 font-display text-3xl font-black tracking-tight text-[#171412] sm:text-4xl lg:text-5xl'>
                {skills.heading}
              </h2>
              <p className='mt-2 text-sm leading-relaxed text-[#403732] sm:text-base'>
                {skills.description}
              </p>
            </div>

            {/* Interactive Category Switcher */}
            <div
              role='tablist'
              aria-label='Filter technical skills by category'
              className='mt-5 flex flex-wrap gap-1.5'
            >
              <button
                type='button'
                role='tab'
                aria-selected={selectedId === 'all'}
                onClick={() => {
                  setSelectedId('all')
                  setFocusedTool(null)
                }}
                className={cn(
                  'cursor-pointer rounded-full border px-3 py-1 font-mono-tech text-[11px] transition-colors',
                  selectedId === 'all'
                    ? 'border-[#171412] bg-[#171412] text-[#f6f4f0]'
                    : 'border-[#171412]/20 bg-[#faf8f5] text-[#171412] hover:border-[#171412]'
                )}
              >
                All ({allTools.length})
              </button>

              {skills.categories.map(category => (
                <button
                  key={category.id}
                  type='button'
                  role='tab'
                  aria-selected={selectedId === category.id}
                  onClick={() => {
                    setSelectedId(category.id)
                    setFocusedTool(null)
                  }}
                  className={cn(
                    'cursor-pointer rounded-full border px-3 py-1 font-mono-tech text-[11px] transition-colors',
                    selectedId === category.id
                      ? 'border-[#ff4829] bg-[#ff4829] text-[#f6f4f0]'
                      : 'border-[#171412]/20 bg-[#faf8f5] text-[#171412] hover:border-[#171412]'
                  )}
                >
                  {category.title}
                </button>
              ))}
            </div>
          </div>

          {/* 3D Companion Robot Greeter directly on page background */}
          <div className='flex flex-col items-center lg:col-span-4 lg:items-end'>
              <CompanionRobot
                screenTitle='WELCOME'
                screenTagline='TO MY TOOLKIT'
                shellColor='#f6f4f0'
                metalColor='#2b2c30'
                rubberColor='#171412'
                glassColor='#120f0e'
                ledColor='#ff4829'
                screenColor='#120f0e'
                size={230}
                openOn='hover'
                label='Companion robot welcoming visitors to the engineering toolkit'
                className='mx-auto max-w-[190px] sm:max-w-[230px] lg:mx-0'
              />
            <span className='-mt-2 font-mono-tech text-[10px] uppercase tracking-widest text-[#6e655e]'>
              Hover or tap visor
            </span>
          </div>
        </m.div>

        {/* Compact Dual-Track Tool Logo Marquee */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
          onMouseEnter={() => setMarqueePaused(true)}
          onMouseLeave={() => setMarqueePaused(false)}
          className='relative mt-6 overflow-hidden rounded-2xl border border-[#171412]/15 bg-[#faf8f5] py-3.5 ea-paper-grain'
        >
          <div className='mb-2.5 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5'>
            <span className='inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[#6e655e]'>
              <SparklesIcon className='h-3 w-3 text-[#ff4829]' />
              <span>Stack Orbit // {allTools.length} Tools</span>
            </span>
            <span className='font-mono-tech text-[10px] text-[#6e655e]'>
              {focusedTool ? `Highlighted: ${focusedTool}` : 'Hover to pause · Click logo to filter'}
            </span>
          </div>

          {reduceMotion ? (
            <div className='flex flex-wrap justify-center gap-2 px-4'>
              {allTools.map(tool => (
                <button
                  key={tool.name}
                  type='button'
                  onClick={() => {
                    setSelectedId(tool.categoryId)
                    setFocusedTool(tool.name)
                  }}
                  className='inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#171412]/15 bg-[#f6f4f0] px-2.5 py-1.5 text-[11px] font-semibold text-[#171412] transition-colors hover:border-[#ff4829]'
                >
                  <ToolLogo name={tool.name} className='h-4 w-4 shrink-0' />
                  <span>{tool.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className='relative space-y-2'>
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#faf8f5] to-transparent sm:w-14'
              />
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#faf8f5] to-transparent sm:w-14'
              />

              {/* Track 1 */}
              <div className='flex overflow-hidden'>
                <div
                  className='flex shrink-0 items-center gap-2 pr-2'
                  style={{
                    animation: 'ea-marquee-left 36s linear infinite',
                    animationPlayState: marqueePaused ? 'paused' : 'running',
                  }}
                >
                  {[...rowA, ...rowA].map((tool, i) => (
                    <button
                      key={`a-${tool.name}-${i}`}
                      type='button'
                      onClick={() => {
                        setSelectedId(tool.categoryId)
                        setFocusedTool(tool.name)
                      }}
                      className={cn(
                        'group/pill inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-all duration-200 hover:-translate-y-0.5',
                        focusedTool === tool.name
                          ? 'border-[#ff4829] bg-[#171412] text-[#f6f4f0]'
                          : 'border-[#171412]/14 bg-[#f6f4f0] text-[#171412] hover:border-[#ff4829]'
                      )}
                    >
                      <span className='inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#faf8f5] ring-1 ring-[#171412]/10 transition-transform duration-200 group-hover/pill:scale-110'>
                        <ToolLogo name={tool.name} className='h-3.5 w-3.5' />
                      </span>
                      <span className='whitespace-nowrap'>{tool.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Track 2 */}
              <div className='flex overflow-hidden'>
                <div
                  className='flex shrink-0 items-center gap-2 pr-2'
                  style={{
                    animation: 'ea-marquee-right 40s linear infinite',
                    animationPlayState: marqueePaused ? 'paused' : 'running',
                  }}
                >
                  {[...rowB, ...rowB].map((tool, i) => (
                    <button
                      key={`b-${tool.name}-${i}`}
                      type='button'
                      onClick={() => {
                        setSelectedId(tool.categoryId)
                        setFocusedTool(tool.name)
                      }}
                      className={cn(
                        'group/pill inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-all duration-200 hover:-translate-y-0.5',
                        focusedTool === tool.name
                          ? 'border-[#ff4829] bg-[#171412] text-[#f6f4f0]'
                          : 'border-[#171412]/14 bg-[#f6f4f0] text-[#171412] hover:border-[#ff4829]'
                      )}
                    >
                      <span className='inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#faf8f5] ring-1 ring-[#171412]/10 transition-transform duration-200 group-hover/pill:scale-110'>
                        <ToolLogo name={tool.name} className='h-3.5 w-3.5' />
                      </span>
                      <span className='whitespace-nowrap'>{tool.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </m.div>

        {/* Compact Category Matrix — tight spacing, zero empty vertical gaps */}
        <div className='mt-5 grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3'>
          <AnimatePresence mode='popLayout'>
            {visibleCategories.map((category, catIdx) => (
              <m.article
                key={category.id}
                layout={!reduceMotion}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.35, delay: reduceMotion ? 0 : catIdx * 0.03, ease: EDITORIAL_EASE }}
                className='group flex flex-col rounded-2xl border border-[#171412]/15 bg-[#faf8f5] p-4 transition-colors hover:border-[#171412] sm:p-5'
              >
                <div className='flex items-center justify-between border-b border-[#171412]/10 pb-2'>
                  <span className='font-mono-tech text-[11px] font-medium text-[#ff4829]'>
                    /{category.index}
                  </span>
                  <span className='font-mono-tech text-[10px] text-[#6e655e]'>
                    {category.skills.length} tools
                  </span>
                </div>

                <h3 className='mt-3 font-display text-lg font-bold tracking-tight text-[#171412]'>
                  {category.title}
                </h3>
                <p className='mt-1 text-xs leading-relaxed text-[#6e655e]'>
                  {category.subtitle}
                </p>

                <div className='mt-3.5 flex flex-wrap gap-2'>
                  {category.skills.map((skill, idx) => {
                    const isHighlighted = focusedTool === skill
                    return (
                      <m.div
                        key={skill}
                        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        whileHover={reduceMotion ? undefined : { y: -2, scale: 1.03 }}
                        transition={{
                          duration: 0.22,
                          delay: reduceMotion ? 0 : idx * 0.025,
                          ease: EDITORIAL_EASE,
                        }}
                        onMouseEnter={() => setFocusedTool(skill)}
                        onMouseLeave={() => setFocusedTool(prev => (prev === skill ? null : prev))}
                        className={cn(
                          'group/tile inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition-colors',
                          isHighlighted
                            ? 'border-[#ff4829] bg-[#171412] text-[#f6f4f0] shadow-sm'
                            : 'border-[#171412]/12 bg-[#f6f4f0] text-[#171412] hover:border-[#ff4829]'
                        )}
                      >
                        <span className='inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#faf8f5] ring-1 ring-[#171412]/10 transition-transform duration-200 group-hover/tile:rotate-[-4deg] group-hover/tile:scale-110'>
                          <ToolLogo name={skill} className='h-3.5 w-3.5' />
                        </span>
                        <span className='font-mono-tech text-[11px] font-medium'>
                          {skill}
                        </span>
                      </m.div>
                    )
                  })}
                </div>
              </m.article>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <style>{`
        @keyframes ea-marquee-left {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes ea-marquee-right {
          0% { transform: translate3d(-50%, 0, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
      `}</style>
    </section>
  )
}
