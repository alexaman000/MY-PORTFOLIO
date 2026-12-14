'use client'

import { m, useReducedMotion } from 'motion/react'
import { GraduationCapIcon, LayersIcon } from 'lucide-react'
import { PORTFOLIO_CONFIG } from '@/config/portfolio'
import { EDITORIAL_EASE } from '@/components/ui/ink-primitives'
import { ExperienceBadge, Henry, MarkerHighlight, SoftBreak } from '@/components/ui/henry'

export const About = () => {
  const reduceMotion = useReducedMotion()
  const { about } = PORTFOLIO_CONFIG

  return (
    <section
      id='about'
      className='relative border-b border-[#171412]/12 bg-[#f6f4f0] py-10 sm:py-14'
    >
      <div className='mx-auto max-w-6xl px-4 sm:px-6 lg:px-10'>
        {/* Interactive Notebook About Stage */}
        <div className='overflow-hidden rounded-2xl border border-[#171412]/15 shadow-[0_14px_40px_-28px_rgba(23,20,18,0.18)]'>
          <Henry
            greeting="Hi, I'm Aman Raj."
            label={about.eyebrow}
            headline={
              <>
                Beyond The Code:
                <br />
                building <MarkerHighlight>intelligent</MarkerHighlight> systems.
              </>
            }
            description={
              <>
                I&apos;m a Mathematics &amp; Computing student at{' '}
                <ExperienceBadge
                  label='BIT Mesra'
                  role='Integrated M.Sc. (IMSC) · IET & EDC'
                  period={`CGPA ${about.cgpa} · In-Campus Technical Intern`}
                  chip='bg-nb-tag-studio'
                  dot='bg-nb-dot-studio'
                />{' '}
                passionate about backend architecture, API integrations, and AI automation.
                <SoftBreak />
                AI Automation Intern at{' '}
                <ExperienceBadge
                  label='Eko Bharat'
                  role='AI Automation Intern'
                  period='Merchant Onboarding & Verification'
                  chip='bg-nb-tag-freelance'
                  dot='bg-nb-dot-freelance'
                />
                , Founder at{' '}
                <ExperienceBadge
                  label='WebbyBuilder'
                  role='Founder & Technical Lead'
                  period='B-Plan Winner 2026 · 20+ Businesses'
                  chip='bg-nb-tag-startup'
                  dot='bg-nb-dot-startup'
                />
                , and building{' '}
                <ExperienceBadge
                  label='Maadhav.AI'
                  role='Creator · Maadhav.AI & RoomSplits'
                  period='NestJS · GenAI · Next.js'
                  chip='bg-nb-tag-freelance'
                  dot='bg-nb-dot-freelance'
                />
                .
              </>
            }
            nav={[
              { label: 'Toolkit', key: 'T', href: '#skills' },
              { label: 'Projects', key: 'P', href: '#projects' },
              { label: 'Milestones', key: 'M', href: '#experience' },
              { label: 'GitHub', key: 'G', href: '#github' },
            ]}
            primaryAction={{ label: 'Explore Selected Work', href: '#projects' }}
            secondaryAction={{ label: 'Open Engineering Toolkit', href: '#skills' }}
            avatars={[
              { src: '/images/aman-portrait.jpg', alt: 'Aman Raj portrait' },
              { src: '/images/aman-sketch.jpg', alt: 'Aman Raj working at laptop' },
            ]}
            status='5x Hackathon Winner · Open to SDE & AI Automation Internships'
            sketch={{ poster: '/images/aman-sketch.jpg', width: 1024, height: 1024 }}
            sketchFilter
            pixelCursor={false}
          />
        </div>

        {/* Academic Credentials & Core Focus Matrix */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          className='mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12'
        >
          {/* Academic Credential Card */}
          <div className='flex flex-col justify-between rounded-2xl border border-[#171412]/15 bg-[#faf8f5] p-5 lg:col-span-5'>
            <div>
              <div className='flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#6e655e]'>
                <GraduationCapIcon className='h-4 w-4 text-[#ff4829]' />
                <span className='font-mono-tech'>Academic Background</span>
              </div>
              <p className='mt-2.5 text-base font-semibold text-[#171412]'>
                {about.university}
              </p>
              <p className='mt-1 text-xs text-[#403732] sm:text-sm'>
                {about.course} · <span className='font-medium text-[#171412]'>{about.academicYear}</span>
                {' · '}
                <span className='font-mono-tech font-medium text-[#ff4829]'>CGPA {about.cgpa}</span>
              </p>

              <div className='mt-4 flex flex-wrap gap-1.5 border-t border-[#171412]/10 pt-3'>
                {about.identities.map(identity => (
                  <span
                    key={identity}
                    className='rounded-full border border-[#171412]/15 bg-[#f6f4f0] px-2.5 py-0.5 font-mono-tech text-[11px] text-[#171412]'
                  >
                    {identity}
                  </span>
                ))}
              </div>
            </div>

            {/* Primary Interests Strip */}
            <div className='mt-4 border-t border-[#171412]/10 pt-3'>
              <p className='font-mono-tech text-[10px] uppercase tracking-widest text-[#6e655e]'>
                Primary Interests
              </p>
              <div className='mt-2 flex flex-wrap gap-x-3.5 gap-y-1'>
                {about.interests.map(interest => (
                  <span
                    key={interest}
                    className='inline-flex items-center gap-1.5 text-xs font-medium text-[#171412]'
                  >
                    <span className='h-1.5 w-1.5 rounded-full bg-[#ff4829]' />
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Editorial Focus Blocks */}
          <div className='grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7'>
            {about.highlights.map((item, idx) => (
              <div
                key={item.title}
                className='group rounded-2xl border border-[#171412]/12 bg-[#faf8f5] p-4 transition-colors hover:border-[#171412]/35'
              >
                <div className='flex items-center justify-between'>
                  <span className='font-mono-tech text-xs text-[#ff4829]'>0{idx + 1}</span>
                  <LayersIcon className='h-3.5 w-3.5 text-[#6e655e] transition-colors group-hover:text-[#ff4829]' />
                </div>
                <h3 className='mt-2 text-sm font-semibold text-[#171412] sm:text-base'>{item.title}</h3>
                <p className='mt-1 text-xs leading-relaxed text-[#403732] sm:text-sm'>{item.detail}</p>
              </div>
            ))}
          </div>
        </m.div>
      </div>
    </section>
  )
}
