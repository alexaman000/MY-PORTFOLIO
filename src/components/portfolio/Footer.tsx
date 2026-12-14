'use client'

import { PORTFOLIO_CONFIG } from '@/config/portfolio'

export const Footer = () => {
  const { footer, contact } = PORTFOLIO_CONFIG

  return (
    <footer className='bg-[#f6f4f0] py-10 text-[#171412]'>
      <div className='mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-10'>
        <div>
          <p className='font-display text-lg font-black uppercase tracking-tight text-[#171412]'>
            {footer.name}
          </p>
          <p className='mt-1 font-mono-tech text-xs text-[#6e655e]'>
            {footer.tagline}
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-6'>
          {contact.links.map(link => (
            <a
              key={link.id}
              href={link.href}
              target={link.id === 'email' ? undefined : '_blank'}
              rel={link.id === 'email' ? undefined : 'noopener noreferrer'}
              className='font-mono-tech text-xs text-[#403732] transition-colors hover:text-[#ff4829]'
            >
              {link.label}
            </a>
          ))}
        </div>

        <p className='font-mono-tech text-xs text-[#6e655e]'>
          © {footer.year} {footer.name}
        </p>
      </div>
    </footer>
  )
}
