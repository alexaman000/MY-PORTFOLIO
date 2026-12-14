'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { ArrowUpRightIcon, Code2Icon, FolderOpenIcon, SparklesIcon, XIcon } from 'lucide-react'
import { PORTFOLIO_CONFIG } from '@/config/portfolio'
import type { ProjectItem } from '@/config/portfolio'
import { EDITORIAL_EASE } from '@/components/ui/ink-primitives'
import { ScatterList, type ScatterItem } from '@/components/ui/scatter-list'
import { FrostedFolderLookbook, type FolderSheet } from '@/components/ui/frosted-folder-lookbook'
import { cn } from '@/lib/utils'

/**
 * Editorial architectural diagram visuals tailored for each project.
 */
const ProjectVisual = ({
  type,
  slice = false,
}: {
  type: ProjectItem['visualType']
  slice?: boolean
}) => {
  const aspect = slice ? 'xMidYMid slice' : 'xMidYMid meet'

  switch (type) {
    case 'eko':
      return (
        <svg viewBox='0 0 480 280' preserveAspectRatio={aspect} className='h-full w-full' aria-hidden='true'>
          <rect width='480' height='280' fill='#171412' />
          <g stroke='#f6f4f0' strokeOpacity='0.08'>
            <line x1='0' y1='70' x2='480' y2='70' />
            <line x1='0' y1='140' x2='480' y2='140' />
            <line x1='0' y1='210' x2='480' y2='210' />
            <line x1='120' y1='0' x2='120' y2='280' />
            <line x1='240' y1='0' x2='240' y2='280' />
            <line x1='360' y1='0' x2='360' y2='280' />
          </g>
          <rect x='36' y='96' width='108' height='88' rx='10' fill='#24201d' stroke='#f6f4f0' strokeOpacity='0.22' />
          <text x='52' y='128' fill='#ff4829' fontSize='10' fontFamily='monospace'>01 // INPUT</text>
          <text x='52' y='148' fill='#f6f4f0' fontSize='13' fontWeight='600'>Merchant Doc</text>
          <text x='52' y='166' fill='#a99f96' fontSize='10' fontFamily='monospace'>Extract Fields</text>

          <path d='M144 140h38' stroke='#ff4829' strokeWidth='2' strokeDasharray='4 3' />

          <rect x='186' y='84' width='112' height='112' rx='10' fill='#2b2522' stroke='#ff4829' strokeWidth='1.5' />
          <text x='202' y='116' fill='#ff4829' fontSize='10' fontFamily='monospace'>02 // ENGINE</text>
          <text x='202' y='138' fill='#f6f4f0' fontSize='13' fontWeight='600'>Verification</text>
          <text x='202' y='156' fill='#f6f4f0' fontSize='13' fontWeight='600'>Checks</text>
          <text x='202' y='178' fill='#a99f96' fontSize='10' fontFamily='monospace'>SQLite + TS</text>

          <path d='M298 140h38' stroke='#ff4829' strokeWidth='2' strokeDasharray='4 3' />

          <rect x='340' y='96' width='104' height='88' rx='10' fill='#24201d' stroke='#f6f4f0' strokeOpacity='0.22' />
          <text x='356' y='128' fill='#ff4829' fontSize='10' fontFamily='monospace'>03 // WEBHOOK</text>
          <text x='356' y='148' fill='#f6f4f0' fontSize='13' fontWeight='600'>Onboarding</text>
          <text x='356' y='166' fill='#a99f96' fontSize='10' fontFamily='monospace'>Result API</text>
        </svg>
      )

    case 'maadhav':
      return (
        <svg viewBox='0 0 480 280' preserveAspectRatio={aspect} className='h-full w-full' aria-hidden='true'>
          <rect width='480' height='280' fill='#171412' />
          <circle cx='240' cy='128' r='82' fill='none' stroke='#ff4829' strokeOpacity='0.35' strokeDasharray='5 4' />
          <circle cx='240' cy='128' r='56' fill='#24201d' stroke='#f6f4f0' strokeOpacity='0.24' />
          <circle cx='240' cy='128' r='22' fill='#ff4829' fillOpacity='0.9' />
          <path d='M240 46c22 24 22 52 0 76-22-24-22-52 0-76Z' fill='#f6f4f0' fillOpacity='0.14' stroke='#ff4829' strokeWidth='1.4' />
          <text x='42' y='46' fill='#ff4829' fontSize='10' fontFamily='monospace'>MAADHAV.AI // NESTJS + GENAI</text>
          <rect x='42' y='224' width='124' height='32' rx='16' fill='#24201d' stroke='#f6f4f0' strokeOpacity='0.2' />
          <text x='64' y='244' fill='#f6f4f0' fontSize='10' fontFamily='monospace'>Gita Wisdom</text>
          <rect x='178' y='224' width='124' height='32' rx='16' fill='#24201d' stroke='#ff4829' strokeOpacity='0.55' />
          <text x='204' y='244' fill='#ff4829' fontSize='10' fontFamily='monospace'>Embeddings</text>
          <rect x='314' y='224' width='124' height='32' rx='16' fill='#24201d' stroke='#f6f4f0' strokeOpacity='0.2' />
          <text x='344' y='244' fill='#f6f4f0' fontSize='10' fontFamily='monospace'>OTP Auth</text>
        </svg>
      )

    case 'webbybuilder':
      return (
        <svg viewBox='0 0 480 280' preserveAspectRatio={aspect} className='h-full w-full' aria-hidden='true'>
          <rect width='480' height='280' fill='#ece6dc' />
          <rect x='36' y='34' width='408' height='212' rx='12' fill='#faf8f5' stroke='#171412' strokeOpacity='0.18' />
          <line x1='36' y1='64' x2='444' y2='64' stroke='#171412' strokeOpacity='0.12' />
          <circle cx='56' cy='49' r='4.5' fill='#ff4829' />
          <circle cx='72' cy='49' r='4.5' fill='#171412' fillOpacity='0.25' />
          <circle cx='88' cy='49' r='4.5' fill='#171412' fillOpacity='0.25' />
          <text x='180' y='53' fill='#6e655e' fontSize='10' fontFamily='monospace'>webbybuilder.online</text>

          <rect x='60' y='88' width='180' height='24' rx='4' fill='#171412' />
          <rect x='60' y='122' width='140' height='10' rx='3' fill='#171412' fillOpacity='0.2' />
          <rect x='60' y='140' width='160' height='10' rx='3' fill='#171412' fillOpacity='0.14' />
          <rect x='60' y='170' width='96' height='32' rx='16' fill='#ff4829' />

          <rect x='268' y='88' width='152' height='132' rx='8' fill='#f2ede4' stroke='#171412' strokeOpacity='0.14' />
          <circle cx='344' cy='140' r='30' fill='#ff4829' fillOpacity='0.2' />
          <rect x='294' y='184' width='100' height='12' rx='3' fill='#171412' fillOpacity='0.25' />
        </svg>
      )

    case 'roomate':
      return (
        <svg viewBox='0 0 480 280' preserveAspectRatio={aspect} className='h-full w-full' aria-hidden='true'>
          <rect width='480' height='280' fill='#ece6dc' />
          <rect x='44' y='42' width='180' height='196' rx='14' fill='#faf8f5' stroke='#171412' strokeOpacity='0.18' />
          <text x='62' y='72' fill='#ff4829' fontSize='10' fontFamily='monospace'>ROOMSPLITS</text>
          <rect x='62' y='88' width='136' height='16' rx='4' fill='#171412' />
          <rect x='62' y='118' width='112' height='10' rx='3' fill='#171412' fillOpacity='0.18' />
          <rect x='62' y='142' width='142' height='32' rx='8' fill='#f2ede4' stroke='#171412' strokeOpacity='0.12' />
          <rect x='62' y='184' width='142' height='32' rx='8' fill='#ff4829' fillOpacity='0.16' stroke='#ff4829' strokeOpacity='0.45' />

          <rect x='252' y='42' width='184' height='196' rx='14' fill='#171412' />
          <text x='272' y='74' fill='#ff4829' fontSize='10' fontFamily='monospace'>NEXT.JS + TS</text>
          <rect x='272' y='94' width='144' height='54' rx='8' fill='#26221f' stroke='#f6f4f0' strokeOpacity='0.16' />
          <text x='286' y='125' fill='#f6f4f0' fontSize='12' fontWeight='600'>Shared Splits</text>
          <rect x='272' y='164' width='144' height='50' rx='8' fill='#26221f' stroke='#ff4829' strokeOpacity='0.5' />
          <text x='286' y='193' fill='#ff4829' fontSize='11' fontFamily='monospace'>Framer Motion UI</text>
        </svg>
      )

    case 'dukaanpilot':
      return (
        <svg viewBox='0 0 480 280' preserveAspectRatio={aspect} className='h-full w-full' aria-hidden='true'>
          <rect width='480' height='280' fill='#f4ece3' />
          <rect x='40' y='42' width='250' height='58' rx='12' fill='#faf8f5' stroke='#171412' strokeOpacity='0.16' />
          <text x='58' y='66' fill='#6e655e' fontSize='10' fontFamily='monospace'>MERCHANT QUERY</text>
          <rect x='58' y='76' width='185' height='8' rx='4' fill='#171412' fillOpacity='0.75' />

          <rect x='176' y='118' width='264' height='74' rx='12' fill='#171412' />
          <text x='196' y='142' fill='#ff4829' fontSize='10' fontFamily='monospace'>GROQ LLM // WORKFLOW AGENT</text>
          <rect x='196' y='154' width='210' height='8' rx='4' fill='#f6f4f0' fillOpacity='0.85' />
          <rect x='196' y='170' width='155' height='8' rx='4' fill='#f6f4f0' fillOpacity='0.45' />

          <rect x='40' y='210' width='400' height='36' rx='8' fill='#ff4829' fillOpacity='0.14' stroke='#ff4829' strokeOpacity='0.4' />
          <text x='58' y='232' fill='#171412' fontSize='11' fontFamily='monospace'>Python · Streamlit · Automated Commerce Execution</text>
        </svg>
      )

    case 'voice-agent':
      return (
        <svg viewBox='0 0 480 280' preserveAspectRatio={aspect} className='h-full w-full' aria-hidden='true'>
          <rect width='480' height='280' fill='#1c1917' />
          <g fill='#ff4829'>
            {[32, 58, 92, 46, 114, 78, 128, 64, 96, 48, 84, 52, 34].map((h, i) => (
              <rect
                key={i}
                x={82 + i * 24}
                y={128 - h / 2}
                width='10'
                height={h}
                rx='5'
                opacity={0.45 + (i % 3) * 0.22}
              />
            ))}
          </g>
          <rect x='40' y='204' width='122' height='36' rx='18' fill='#2a2522' stroke='#f6f4f0' strokeOpacity='0.2' />
          <text x='64' y='226' fill='#f6f4f0' fontSize='11' fontFamily='monospace'>Exotel API</text>

          <rect x='179' y='204' width='122' height='36' rx='18' fill='#2a2522' stroke='#ff4829' strokeOpacity='0.6' />
          <text x='203' y='226' fill='#ff4829' fontSize='11' fontFamily='monospace'>Sarvam AI</text>

          <rect x='318' y='204' width='122' height='36' rx='18' fill='#2a2522' stroke='#f6f4f0' strokeOpacity='0.2' />
          <text x='338' y='226' fill='#f6f4f0' fontSize='11' fontFamily='monospace'>LLM Classify</text>
        </svg>
      )

    case 'iet':
      return (
        <svg viewBox='0 0 480 280' preserveAspectRatio={aspect} className='h-full w-full' aria-hidden='true'>
          <rect width='480' height='280' fill='#f4ece3' />
          <rect x='38' y='38' width='404' height='204' rx='14' fill='#faf8f5' stroke='#171412' strokeOpacity='0.18' />
          <text x='64' y='76' fill='#ff4829' fontSize='11' fontFamily='monospace'>IET ON-CAMPUS // BIT MESRA</text>
          <rect x='64' y='96' width='220' height='24' rx='4' fill='#171412' />
          <rect x='64' y='132' width='340' height='10' rx='3' fill='#171412' fillOpacity='0.18' />
          <rect x='64' y='150' width='290' height='10' rx='3' fill='#171412' fillOpacity='0.12' />
          <rect x='64' y='182' width='112' height='34' rx='17' fill='#ff4829' />
          <rect x='190' y='182' width='112' height='34' rx='17' fill='#ece8e0' stroke='#171412' strokeOpacity='0.2' />
        </svg>
      )

    case 'expirysensor':
      return (
        <svg viewBox='0 0 480 280' preserveAspectRatio={aspect} className='h-full w-full' aria-hidden='true'>
          <rect width='480' height='280' fill='#1c1917' />
          <rect x='172' y='26' width='136' height='228' rx='22' fill='#292421' stroke='#f6f4f0' strokeOpacity='0.25' strokeWidth='2' />
          <rect x='186' y='48' width='108' height='184' rx='12' fill='#faf8f5' />
          <text x='200' y='74' fill='#ff4829' fontSize='9' fontFamily='monospace'>EXPIRYSENSOR</text>
          <rect x='200' y='88' width='80' height='46' rx='6' fill='#171412' />
          <path d='M212 104h56M212 114h42M212 124h50' stroke='#f6f4f0' strokeWidth='2' strokeDasharray='4 3' />
          <rect x='200' y='148' width='80' height='24' rx='6' fill='#ff4829' fillOpacity='0.2' stroke='#ff4829' />
          <text x='212' y='164' fill='#171412' fontSize='9' fontFamily='monospace'>Alert: 3d</text>
          <rect x='200' y='184' width='80' height='28' rx='14' fill='#ff4829' />
          <text x='214' y='202' fill='#f6f4f0' fontSize='9' fontFamily='monospace'>Flutter</text>
        </svg>
      )

    case 'drowsiness':
      return (
        <svg viewBox='0 0 480 280' preserveAspectRatio={aspect} className='h-full w-full' aria-hidden='true'>
          <rect width='480' height='280' fill='#171412' />
          <rect x='54' y='40' width='372' height='200' rx='14' fill='#221e1c' stroke='#f6f4f0' strokeOpacity='0.18' />
          <path d='M130 140c36-46 184-46 220 0-36 46-184 46-220 0Z' fill='none' stroke='#ff4829' strokeWidth='2.5' />
          <circle cx='240' cy='140' r='26' fill='none' stroke='#f6f4f0' strokeWidth='2' strokeDasharray='4 4' />
          <circle cx='240' cy='140' r='9' fill='#ff4829' />
          <text x='78' y='70' fill='#ff4829' fontSize='10' fontFamily='monospace'>OPENCV // EYE LANDMARK TRACKING</text>
          <text x='78' y='220' fill='#f6f4f0' fillOpacity='0.7' fontSize='10' fontFamily='monospace'>REAL-TIME FATIGUE ALERT PIPELINE</text>
        </svg>
      )

    case 'codesky':
    default:
      return (
        <svg viewBox='0 0 480 280' preserveAspectRatio={aspect} className='h-full w-full' aria-hidden='true'>
          <rect width='480' height='280' fill='#ece8e0' />
          <rect x='40' y='36' width='400' height='208' rx='14' fill='#faf8f5' stroke='#171412' strokeOpacity='0.18' />
          <rect x='64' y='62' width='110' height='156' rx='8' fill='#f2ede4' stroke='#171412' strokeOpacity='0.12' />
          <text x='78' y='88' fill='#ff4829' fontSize='10' fontFamily='monospace'>CODESKY</text>
          <rect x='78' y='104' width='76' height='8' rx='3' fill='#171412' />
          <rect x='78' y='122' width='64' height='8' rx='3' fill='#171412' fillOpacity='0.25' />
          <rect x='78' y='140' width='72' height='8' rx='3' fill='#171412' fillOpacity='0.25' />
          <rect x='194' y='62' width='222' height='156' rx='8' fill='#171412' />
          <text x='214' y='92' fill='#ff4829' fontSize='10' fontFamily='monospace'>// DSA &amp; STUDY TRACKS</text>
          <rect x='214' y='112' width='168' height='10' rx='3' fill='#f6f4f0' fillOpacity='0.8' />
          <rect x='214' y='132' width='134' height='10' rx='3' fill='#f6f4f0' fillOpacity='0.45' />
          <rect x='214' y='152' width='152' height='10' rx='3' fill='#f6f4f0' fillOpacity='0.3' />
        </svg>
      )
  }
}

interface DossierVolume {
  id: string
  tabLabel: string
  folderTitle: string
  subtitle: string
  line: string
  projectIds: string[]
}

const DOSSIER_VOLUMES: DossierVolume[] = [
  {
    id: 'ai-backend',
    tabLabel: 'Vol 01 · AI & Backend (4)',
    folderTitle: 'Dossier 01',
    subtitle: 'AI Agents & Backend Systems',
    line: 'Eko · Maadhav.AI · DukaanPilot · Voice AI',
    projectIds: ['eko-document-verification', 'maadhav-ai', 'dukaanpilot-ai', 'ai-voice-calling-agent'],
  },
  {
    id: 'web-products',
    tabLabel: 'Vol 02 · Web & Products (4)',
    folderTitle: 'Dossier 02',
    subtitle: 'Full-Stack Web & Campus Builds',
    line: 'WebbyBuilder · RoomSplits · IET · CodeSky',
    projectIds: ['webbybuilder', 'roomsplits', 'iet-bit-mesra', 'codesky'],
  },
  {
    id: 'mobile-vision',
    tabLabel: 'Vol 03 · Mobile & Vision (2)',
    folderTitle: 'Dossier 03',
    subtitle: 'Flutter & Computer Vision',
    line: 'ExpirySensor · Drowsiness Detection',
    projectIds: ['expirysensor', 'drowsiness-detection-system'],
  },
]

export const Projects = () => {
  const reduceMotion = useReducedMotion()
  const { projects } = PORTFOLIO_CONFIG
  const allProjects: readonly ProjectItem[] = projects.items
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [activeVolumeId, setActiveVolumeId] = useState<string>(DOSSIER_VOLUMES[0].id)

  const scatterItems: ScatterItem[] = useMemo(
    () =>
      allProjects.map(project => ({
        title: `${project.number}. ${project.title}`,
        note: `${project.category.split('/')[0].trim()} · ${project.technologies.slice(0, 2).join(' / ')}`,
      })),
    [allProjects]
  )

  const activeVolume = useMemo(
    () => DOSSIER_VOLUMES.find(v => v.id === activeVolumeId) ?? DOSSIER_VOLUMES[0],
    [activeVolumeId]
  )

  const volumeProjects = useMemo(
    () =>
      activeVolume.projectIds
        .map(id => allProjects.find(p => p.id === id))
        .filter((p): p is ProjectItem => Boolean(p)),
    [activeVolume, allProjects]
  )

  const folderSheets: FolderSheet[] = useMemo(
    () =>
      volumeProjects.map(project => ({
        visual: <ProjectVisual type={project.visualType} slice />,
        code: `NO. ${project.number}`,
        title: project.title,
        detail: project.technologies.slice(0, 3).join(' · '),
      })),
    [volumeProjects]
  )

  useEffect(() => {
    if (!selectedProject) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedProject])

  return (
    <section
      id='projects'
      className='relative border-b border-[#171412]/12 bg-[#f6f4f0] py-14 sm:py-22'
    >
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-10'>
        {/* Section Header */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className='flex flex-col justify-between gap-6 lg:flex-row lg:items-end'
        >
          <div className='max-w-2xl'>
            <p className='font-mono-tech text-xs uppercase tracking-widest text-[#ff4829]'>
              {projects.eyebrow}
            </p>
            <h2 className='mt-3 font-display text-4xl font-black tracking-tight text-[#171412] sm:text-5xl lg:text-6xl'>
              {projects.heading}
            </h2>
            <p className='mt-3 text-base leading-relaxed text-[#403732] sm:text-lg'>
              {projects.description}
            </p>
          </div>

          <p className='inline-flex items-center gap-2 rounded-full border border-[#171412]/15 bg-[#faf8f5] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#6e655e]'>
            <SparklesIcon className='h-3.5 w-3.5 text-[#ff4829]' />
            <span>Open dossiers or click any title to inspect</span>
          </p>
        </m.div>

        {/* Interactive Elastic Scatter Canvas (WebGL + GSAP Spring Layer) */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
          className='mt-12 overflow-hidden rounded-3xl border border-[#171412]/15 bg-[#faf8f5] ea-paper-grain shadow-[0_18px_50px_-32px_rgba(23,20,18,0.22)]'
        >
          <ScatterList
            items={scatterItems}
            duration={0.95}
            stretch={1.05}
            blur={0.95}
            aberration={0.8}
            onItemClick={(_item, idx) => {
              const target = projects.items[idx]
              if (target) setSelectedProject(target)
            }}
            className='min-h-[540px] text-[#171412] sm:min-h-[540px]'
          >
            <div className='flex flex-wrap items-center gap-3'>
              <span className='inline-flex items-center gap-2 rounded-full border border-[#ff4829]/30 bg-[#ff4829]/10 px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wider text-[#ff4829]'>
                <span className='h-1.5 w-1.5 rounded-full bg-[#ff4829]' />
                Interactive Index // {projects.items.length} Builds
              </span>
              <span className='hidden font-mono-tech text-[11px] text-[#6e655e] md:inline'>
                Scroll, swipe, or tap empty canvas to re-deal
              </span>
            </div>
          </ScatterList>
        </m.div>

        {/* Interactive Frosted Folder Dossier Showcase */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
          className='mt-14'
        >
          <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
            <div className='flex items-center gap-2.5'>
              <FolderOpenIcon className='h-4 w-4 text-[#ff4829]' />
              <span className='font-mono-tech text-xs uppercase tracking-widest text-[#171412]'>
                Project Dossiers // Click folder to unclip &amp; inspect prints
              </span>
            </div>

            {/* Volume Switcher */}
            <div
              role='tablist'
              aria-label='Filter project dossiers by category'
              className='flex flex-wrap gap-2'
            >
              {DOSSIER_VOLUMES.map(vol => {
                const isSelected = vol.id === activeVolume.id
                return (
                  <button
                    key={vol.id}
                    type='button'
                    role='tab'
                    aria-selected={isSelected}
                    onClick={() => setActiveVolumeId(vol.id)}
                    className={cn(
                      'cursor-pointer rounded-full border px-3.5 py-1.5 font-mono-tech text-xs transition-colors',
                      isSelected
                        ? 'border-[#171412] bg-[#171412] text-[#f6f4f0]'
                        : 'border-[#171412]/20 bg-[#faf8f5] text-[#171412] hover:border-[#171412]'
                    )}
                  >
                    {vol.tabLabel}
                  </button>
                )
              })}
            </div>
          </div>

          <div className='mt-5 overflow-hidden rounded-3xl border border-[#171412]/15 bg-[#ece8e0] shadow-[0_22px_54px_-34px_rgba(23,20,18,0.28)]'>
            <FrostedFolderLookbook
              key={activeVolume.id}
              title={activeVolume.folderTitle}
              subtitle={activeVolume.subtitle}
              line={activeVolume.line}
              footer='Click spread sheet for details'
              wordmark='AMAN.DEV'
              sheets={folderSheets}
              openLabel='Open dossier'
              closeLabel='Close dossier'
              tint='#ff4829'
              paper='#faf8f5'
              background='#ece8e0'
              surface='editorial'
              defaultOpen={false}
              onSheetClick={(_sheet, idx) => {
                const target = volumeProjects[idx]
                if (target) setSelectedProject(target)
              }}
              height='clamp(430px, 64svh, 540px)'
              className='ea-paper-grain'
            />

            {/* Quick Action Strip for Active Dossier Projects */}
            <div className='grid grid-cols-1 divide-y divide-[#171412]/10 border-t border-[#171412]/12 bg-[#faf8f5] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4'>
              {volumeProjects.map(project => (
                <div key={project.id} className='flex flex-col justify-between gap-3 p-4 sm:p-5'>
                  <div>
                    <div className='flex items-center justify-between gap-2'>
                      <span className='font-mono-tech text-[11px] uppercase tracking-wider text-[#ff4829]'>
                        NO. {project.number}
                      </span>
                      {project.role && (
                        <span className='rounded-full border border-[#171412]/15 bg-[#f6f4f0] px-2 py-0.5 font-mono-tech text-[10px] text-[#171412]'>
                          {project.role}
                        </span>
                      )}
                    </div>
                    <h3 className='mt-1.5 font-display text-base font-bold text-[#171412]'>
                      {project.title}
                    </h3>
                    <p className='mt-1 line-clamp-2 text-xs leading-relaxed text-[#403732]'>
                      {project.description}
                    </p>
                  </div>

                  <div className='flex flex-wrap items-center gap-2 pt-1'>
                    <button
                      type='button'
                      onClick={() => setSelectedProject(project)}
                      className='inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#171412]/20 bg-[#f6f4f0] px-3 py-1 font-mono-tech text-[11px] text-[#171412] transition-colors hover:border-[#171412] hover:bg-[#171412] hover:text-[#f6f4f0]'
                    >
                      <Code2Icon className='h-3 w-3' />
                      <span>Inspect</span>
                    </button>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='inline-flex items-center gap-1 rounded-full bg-[#ff4829] px-3 py-1 font-mono-tech text-[11px] text-[#f6f4f0] transition-opacity hover:opacity-90'
                      >
                        <span>Live</span>
                        <ArrowUpRightIcon className='h-3 w-3' />
                      </a>
                    )}

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='inline-flex items-center gap-1 rounded-full border border-[#171412]/20 px-3 py-1 font-mono-tech text-[11px] text-[#171412] transition-colors hover:border-[#171412]'
                      >
                        <span>Repo</span>
                        <ArrowUpRightIcon className='h-3 w-3' />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </m.div>
      </div>

      {/* Project Architecture Modal */}
      <AnimatePresence>
        {selectedProject && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className='fixed inset-0 z-50 flex items-center justify-center bg-[#171412]/65 p-4 backdrop-blur-sm'
          >
            <m.div
              role='dialog'
              aria-modal='true'
              aria-labelledby='project-modal-title'
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              onClick={e => e.stopPropagation()}
              className='relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#171412]/20 bg-[#faf8f5] p-6 shadow-2xl sm:p-8'
            >
              <div className='flex items-start justify-between gap-4 border-b border-[#171412]/12 pb-4'>
                <div>
                  <span className='font-mono-tech text-xs uppercase tracking-wider text-[#ff4829]'>
                    PROJECT {selectedProject.number} // {selectedProject.category}
                  </span>
                  <h3
                    id='project-modal-title'
                    className='mt-1.5 font-display text-2xl font-black text-[#171412] sm:text-3xl'
                  >
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type='button'
                  aria-label='Close project details'
                  onClick={() => setSelectedProject(null)}
                  className='inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#171412]/20 text-[#171412] transition-colors hover:bg-[#171412] hover:text-[#f6f4f0]'
                >
                  <XIcon className='h-4 w-4' />
                </button>
              </div>

              <div className='mt-5 space-y-5'>
                <div className='overflow-hidden rounded-2xl border border-[#171412]/15'>
                  <div className='aspect-[16/9] w-full'>
                    <ProjectVisual type={selectedProject.visualType} />
                  </div>
                </div>

                <p className='text-base leading-relaxed text-[#403732]'>
                  {selectedProject.description}
                </p>

                <div>
                  <h4 className='font-mono-tech text-xs uppercase tracking-wider text-[#6e655e]'>
                    System Highlights
                  </h4>
                  <ul className='mt-2.5 space-y-2'>
                    {selectedProject.architectureHighlights.map(point => (
                      <li
                        key={point}
                        className='flex items-start gap-2.5 text-sm text-[#171412]'
                      >
                        <span className='mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff4829]' />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className='font-mono-tech text-xs uppercase tracking-wider text-[#6e655e]'>
                    Stack
                  </h4>
                  <div className='mt-2 flex flex-wrap gap-2'>
                    {selectedProject.technologies.map(tech => (
                      <span
                        key={tech}
                        className='rounded-md border border-[#171412]/15 bg-[#f6f4f0] px-2.5 py-1 font-mono-tech text-xs text-[#171412]'
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className='mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#171412]/12 pt-4'>
                <div className='flex flex-wrap gap-3'>
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='inline-flex items-center gap-1.5 rounded-full bg-[#ff4829] px-4 py-2 text-xs font-medium text-[#f6f4f0] transition-opacity hover:opacity-90'
                    >
                      <span>Open Live Site</span>
                      <ArrowUpRightIcon className='h-3.5 w-3.5' />
                    </a>
                  )}
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='inline-flex items-center gap-1.5 rounded-full border border-[#171412] px-4 py-2 text-xs font-medium text-[#171412]'
                    >
                      <span>GitHub Repo</span>
                      <ArrowUpRightIcon className='h-3.5 w-3.5' />
                    </a>
                  )}
                </div>

                <button
                  type='button'
                  onClick={() => setSelectedProject(null)}
                  className='cursor-pointer font-mono-tech text-xs text-[#6e655e] hover:text-[#171412]'
                >
                  Close [ESC]
                </button>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  )
}
