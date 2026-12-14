'use client'

import { m, useReducedMotion } from 'motion/react'
import { ArrowUpRightIcon, FileDownIcon, GithubIcon, LinkedinIcon, MailIcon } from 'lucide-react'
import { PORTFOLIO_CONFIG } from '@/config/portfolio'
import type { ContactLink } from '@/config/portfolio'
import { EDITORIAL_EASE, InkButton } from '@/components/ui/ink-primitives'

const ContactIcon = ({ id }: { id: ContactLink['id'] }) => {
  if (id === 'email') return <MailIcon className='h-5 w-5 text-[#ff4829]' />
  if (id === 'linkedin') return <LinkedinIcon className='h-5 w-5 text-[#ff4829]' />
  return <GithubIcon className='h-5 w-5 text-[#ff4829]' />
}

export const Contact = () => {
  const reduceMotion = useReducedMotion()
  const { contact, resume } = PORTFOLIO_CONFIG

  return (
    <section
      id='contact'
      className='relative border-b border-[#171412]/12 bg-[#ece8e0]/65 py-14 text-[#171412] sm:py-22'
    >
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-10'>
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
          className='grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end'
        >
          <div className='lg:col-span-7'>
            <p className='font-mono-tech text-xs uppercase tracking-widest text-[#ff4829]'>
              {contact.eyebrow}
            </p>
            <h2 className='mt-4 font-display text-4xl font-black leading-[1.02] tracking-tight text-[#171412] sm:text-5xl lg:text-6xl'>
              {contact.heading}
            </h2>
            <p className='mt-5 max-w-xl text-base leading-relaxed text-[#403732] sm:text-lg'>
              {contact.description}
            </p>

            {/* Resume Download CTA */}
            <div className='mt-8 flex flex-wrap items-center gap-4'>
              <InkButton
                label='Download Resume'
                icon='up-right'
                href={resume.href}
                download={resume.fileName}
                variant='primary'
              />

              <a
                href={resume.href}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-2 rounded-full border border-[#171412]/25 bg-[#faf8f5] px-5 py-3 text-sm font-medium text-[#171412] transition-colors hover:border-[#171412] hover:bg-[#171412] hover:text-[#f6f4f0]'
              >
                <FileDownIcon className='h-4 w-4 text-[#ff4829]' />
                <span>Preview Resume</span>
              </a>
            </div>
          </div>

          {/* Direct Links Stack */}
          <div className='space-y-3.5 lg:col-span-5'>
            {contact.links.map(link => (
              <a
                key={link.id}
                href={link.href}
                target={link.id === 'email' ? undefined : '_blank'}
                rel={link.id === 'email' ? undefined : 'noopener noreferrer'}
                className='group flex items-center justify-between gap-3 rounded-2xl border border-[#171412]/15 bg-[#faf8f5] p-4 transition-colors hover:border-[#ff4829] sm:p-5'
              >
                <div className='flex min-w-0 items-center gap-3.5 sm:gap-4'>
                  <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#171412]/15 bg-[#f6f4f0] sm:h-11 sm:w-11'>
                    <ContactIcon id={link.id} />
                  </div>
                  <div className='min-w-0'>
                    <div className='flex items-center gap-2'>
                      <span className='text-sm font-semibold text-[#171412] sm:text-base'>
                        {link.label}
                      </span>
                      {link.isPlaceholder && (
                        <span className='rounded-full border border-[#ff4829]/40 bg-[#ff4829]/10 px-2 py-0.5 font-mono-tech text-[10px] text-[#ff4829]'>
                          Placeholder
                        </span>
                      )}
                    </div>
                    <p className='mt-0.5 truncate font-mono-tech text-xs text-[#6e655e]'>
                      {link.displayValue}
                    </p>
                  </div>
                </div>

                <ArrowUpRightIcon className='h-4 w-4 shrink-0 text-[#6e655e] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ff4829]' />
              </a>
            ))}
          </div>
        </m.div>
      </div>
    </section>
  )
}
