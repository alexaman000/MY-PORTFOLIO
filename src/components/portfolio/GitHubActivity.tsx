'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { m, useReducedMotion } from 'motion/react'
import {
  ArrowUpRightIcon,
  CalendarIcon,
  FlameIcon,
  FolderGit2Icon,
  GitCommitHorizontalIcon,
  RefreshCwIcon,
  StarIcon,
} from 'lucide-react'
import { PORTFOLIO_CONFIG } from '@/config/portfolio'
import { EDITORIAL_EASE, InkButton } from '@/components/ui/ink-primitives'
import { cn } from '@/lib/utils'

interface ContributionDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

interface ContributionApiResponse {
  total: Record<string, number>
  contributions: ContributionDay[]
}

interface GitHubUser {
  login: string
  public_repos: number
  followers: number
  html_url: string
}

interface GitHubRepo {
  id: number
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  pushed_at: string
}

const LEVEL_CLASSES: Record<ContributionDay['level'], string> = {
  0: 'bg-[#ece8e0] border border-[#171412]/8',
  1: 'bg-[#ff4829]/25 border border-[#ff4829]/20',
  2: 'bg-[#ff4829]/50 border border-[#ff4829]/30',
  3: 'bg-[#ff4829]/78 border border-[#ff4829]/45',
  4: 'bg-[#ff4829] border border-[#171412]/15',
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatReadableDate(iso: string): string {
  const [y, mIdx, d] = iso.split('-').map(Number)
  if (!y || !mIdx || !d) return iso
  const dt = new Date(Date.UTC(y, mIdx - 1, d))
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export const GitHubActivity = () => {
  const reduceMotion = useReducedMotion()
  const { github } = PORTFOLIO_CONFIG
  const currentYear = new Date().getFullYear()

  const [contributions, setContributions] = useState<ContributionDay[]>([])
  const [totalForYear, setTotalForYear] = useState<number | null>(null)
  const [profile, setProfile] = useState<GitHubUser | null>(null)
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null)

  const loadGitHubData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true)
      setError(null)

      const contribUrl = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(github.username)}?y=${currentYear}`
      const userUrl = `https://api.github.com/users/${encodeURIComponent(github.username)}`
      const reposUrl = `https://api.github.com/users/${encodeURIComponent(github.username)}/repos?sort=pushed&per_page=4`

      const [contribResult, userResult, reposResult] = await Promise.allSettled([
        fetch(contribUrl, { signal }).then(async res => {
          if (!res.ok) throw new Error(`Contributions API returned ${res.status}`)
          return (await res.json()) as ContributionApiResponse
        }),
        fetch(userUrl, { signal }).then(async res => {
          if (!res.ok) throw new Error(`GitHub user API returned ${res.status}`)
          return (await res.json()) as GitHubUser
        }),
        fetch(reposUrl, { signal }).then(async res => {
          if (!res.ok) throw new Error(`GitHub repos API returned ${res.status}`)
          return (await res.json()) as GitHubRepo[]
        }),
      ])

      if (signal?.aborted) return

      if (contribResult.status === 'fulfilled') {
        const list = Array.isArray(contribResult.value.contributions) ? contribResult.value.contributions : []
        setContributions(list)
        const apiTotal = contribResult.value.total?.[String(currentYear)]
        const summed = list.reduce((sum, day) => sum + (day.count || 0), 0)
        setTotalForYear(typeof apiTotal === 'number' ? apiTotal : summed)
      } else {
        setContributions([])
        setTotalForYear(null)
        setError('Unable to fetch live GitHub contribution data right now.')
      }

      if (userResult.status === 'fulfilled') {
        setProfile(userResult.value)
      }

      if (reposResult.status === 'fulfilled' && Array.isArray(reposResult.value)) {
        setRepos(reposResult.value.filter(r => !r.name.startsWith('.')))
      }

      setLoading(false)
    },
    [currentYear, github.username]
  )

  useEffect(() => {
    const controller = new AbortController()
    loadGitHubData(controller.signal)
    return () => controller.abort()
  }, [loadGitHubData])

  // Compute weeks grid (Sunday -> Saturday columns) + month headers + streaks
  const { weeks, monthLabels, activeDays, longestStreak } = useMemo(() => {
    if (contributions.length === 0) {
      return {
        weeks: [] as Array<Array<ContributionDay | null>>,
        monthLabels: [] as Array<{ weekIndex: number; label: string }>,
        activeDays: 0,
        longestStreak: 0,
      }
    }

    const firstDateParts = contributions[0].date.split('-').map(Number)
    const firstUtc = new Date(Date.UTC(firstDateParts[0], firstDateParts[1] - 1, firstDateParts[2]))
    const leadingBlanks = firstUtc.getUTCDay()

    const padded: Array<ContributionDay | null> = [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...contributions,
    ]

    const weekColumns: Array<Array<ContributionDay | null>> = []
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7)
      while (slice.length < 7) slice.push(null)
      weekColumns.push(slice)
    }

    const labels: Array<{ weekIndex: number; label: string }> = []
    let lastMonth = -1
    weekColumns.forEach((col, weekIdx) => {
      const firstReal = col.find(Boolean)
      if (!firstReal) return
      const monthNum = Number(firstReal.date.split('-')[1]) - 1
      if (monthNum !== lastMonth) {
        labels.push({ weekIndex: weekIdx, label: MONTH_NAMES[monthNum] ?? '' })
        lastMonth = monthNum
      }
    })

    let active = 0
    let streak = 0
    let maxStreak = 0
    for (const day of contributions) {
      if (day.count > 0) {
        active += 1
        streak += 1
        if (streak > maxStreak) maxStreak = streak
      } else {
        streak = 0
      }
    }

    return {
      weeks: weekColumns,
      monthLabels: labels,
      activeDays: active,
      longestStreak: maxStreak,
    }
  }, [contributions])

  const displayedTotal =
    totalForYear !== null
      ? Math.max(github.verifiedTotalContributions, totalForYear)
      : github.verifiedTotalContributions

  return (
    <section
      id='github'
      className='relative border-b border-[#171412]/12 bg-[#ece8e0]/45 py-14 sm:py-22'
    >
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-10'>
        {/* Header */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className='flex flex-col justify-between gap-6 lg:flex-row lg:items-end'
        >
          <div className='max-w-2xl'>
            <p className='font-mono-tech text-xs uppercase tracking-widest text-[#ff4829]'>
              {github.eyebrow}
            </p>
            <h2 className='mt-3 font-display text-4xl font-black tracking-tight text-[#171412] sm:text-5xl lg:text-6xl'>
              {github.heading}
            </h2>
            <p className='mt-3 text-base leading-relaxed text-[#403732] sm:text-lg'>
              {github.description}
            </p>
          </div>

          <div className='flex flex-wrap items-center gap-3'>
            <button
              type='button'
              onClick={() => loadGitHubData()}
              disabled={loading}
              className='inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#171412]/20 bg-[#faf8f5] px-4 py-2 font-mono-tech text-xs font-medium text-[#171412] transition-colors hover:border-[#171412] disabled:opacity-50'
            >
              <RefreshCwIcon className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
              <span>{loading ? 'Syncing...' : 'Refresh Live'}</span>
            </button>

            <InkButton
              label={`@${github.username}`}
              icon='up-right'
              href={github.profileUrl}
              target='_blank'
              rel='noopener noreferrer'
              variant='primary'
            />
          </div>
        </m.div>

        {/* Live Metrics Strip */}
        <div className='mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4'>
          <div className='rounded-2xl border border-[#171412]/15 bg-[#faf8f5] p-5'>
            <div className='flex items-center justify-between text-[#6e655e]'>
              <span className='font-mono-tech text-[11px] uppercase tracking-wider'>
                {currentYear} Contributions
              </span>
              <GitCommitHorizontalIcon className='h-4 w-4 text-[#ff4829]' />
            </div>
            <p className='mt-3 font-display text-3xl font-black tracking-tight text-[#171412] sm:text-4xl'>
              {loading ? '...' : displayedTotal.toLocaleString()}
            </p>
            {!loading && totalForYear !== null && displayedTotal > totalForYear && (
              <p className='mt-1 font-mono-tech text-[10px] text-[#6e655e]'>
                {totalForYear.toLocaleString()} public + {displayedTotal - totalForYear} private
              </p>
            )}
          </div>

          <div className='rounded-2xl border border-[#171412]/15 bg-[#faf8f5] p-5'>
            <div className='flex items-center justify-between text-[#6e655e]'>
              <span className='font-mono-tech text-[11px] uppercase tracking-wider'>
                Active Days
              </span>
              <CalendarIcon className='h-4 w-4 text-[#ff4829]' />
            </div>
            <p className='mt-3 font-display text-3xl font-black tracking-tight text-[#171412] sm:text-4xl'>
              {loading ? '...' : contributions.length > 0 ? activeDays : '—'}
            </p>
          </div>

          <div className='rounded-2xl border border-[#171412]/15 bg-[#faf8f5] p-5'>
            <div className='flex items-center justify-between text-[#6e655e]'>
              <span className='font-mono-tech text-[11px] uppercase tracking-wider'>
                Longest Streak
              </span>
              <FlameIcon className='h-4 w-4 text-[#ff4829]' />
            </div>
            <p className='mt-3 font-display text-3xl font-black tracking-tight text-[#171412] sm:text-4xl'>
              {loading ? '...' : contributions.length > 0 ? `${longestStreak}d` : '—'}
            </p>
          </div>

          <div className='rounded-2xl border border-[#171412]/15 bg-[#faf8f5] p-5'>
            <div className='flex items-center justify-between text-[#6e655e]'>
              <span className='font-mono-tech text-[11px] uppercase tracking-wider'>
                Public Repos
              </span>
              <FolderGit2Icon className='h-4 w-4 text-[#ff4829]' />
            </div>
            <p className='mt-3 font-display text-3xl font-black tracking-tight text-[#171412] sm:text-4xl'>
              {loading ? '...' : profile ? profile.public_repos : '—'}
            </p>
          </div>
        </div>

        {/* Contribution Graph Card */}
        <m.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className='mt-6 rounded-3xl border border-[#171412]/15 bg-[#faf8f5] p-6 sm:p-8'
        >
          <div className='flex flex-wrap items-center justify-between gap-3 border-b border-[#171412]/10 pb-4'>
            <div className='flex items-center gap-2.5'>
              <span className='h-2 w-2 rounded-full bg-[#ff4829]' />
              <span className='font-mono-tech text-xs uppercase tracking-wider text-[#171412]'>
                Contribution Heatmap // {currentYear}
              </span>
            </div>

            <div className='font-mono-tech text-xs text-[#6e655e]' aria-live='polite'>
              {hoveredDay
                ? `${hoveredDay.count} contribution${hoveredDay.count === 1 ? '' : 's'} on ${formatReadableDate(hoveredDay.date)}`
                : 'Hover any square to inspect daily commit activity'}
            </div>
          </div>

          {loading ? (
            <div className='mt-6 flex h-36 items-center justify-center rounded-2xl border border-dashed border-[#171412]/15 bg-[#f6f4f0]'>
              <span className='font-mono-tech text-xs uppercase tracking-wider text-[#6e655e]'>
                Fetching {currentYear} GitHub contributions for @{github.username}...
              </span>
            </div>
          ) : error ? (
            <div className='mt-6 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#171412]/20 bg-[#f6f4f0] p-6 text-center'>
              <p className='text-sm text-[#403732]'>{error}</p>
              <div className='flex flex-wrap items-center gap-3'>
                <button
                  type='button'
                  onClick={() => loadGitHubData()}
                  className='cursor-pointer rounded-full bg-[#171412] px-4 py-1.5 font-mono-tech text-xs text-[#f6f4f0]'
                >
                  Retry Fetch
                </button>
                <a
                  href={github.profileUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-1 font-mono-tech text-xs text-[#ff4829] underline underline-offset-4'
                >
                  <span>View on GitHub</span>
                  <ArrowUpRightIcon className='h-3.5 w-3.5' />
                </a>
              </div>
            </div>
          ) : (
            <div className='mt-5 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch]'>
              <div className='inline-block min-w-full'>
                {/* Month Row */}
                <div className='relative mb-2 ml-8 h-4'>
                  {monthLabels.map(mLabel => (
                    <span
                      key={`${mLabel.label}-${mLabel.weekIndex}`}
                      style={{ left: `${mLabel.weekIndex * 16}px` }}
                      className='absolute top-0 font-mono-tech text-[10px] uppercase tracking-wider text-[#6e655e]'
                    >
                      {mLabel.label}
                    </span>
                  ))}
                </div>

                <div className='flex items-start gap-2'>
                  {/* Day of Week Labels */}
                  <div className='grid grid-rows-7 gap-[4px] pt-[1px] font-mono-tech text-[10px] leading-[12px] text-[#6e655e]'>
                    <span className='h-[12px] opacity-0'>Sun</span>
                    <span className='h-[12px]'>Mon</span>
                    <span className='h-[12px] opacity-0'>Tue</span>
                    <span className='h-[12px]'>Wed</span>
                    <span className='h-[12px] opacity-0'>Thu</span>
                    <span className='h-[12px]'>Fri</span>
                    <span className='h-[12px] opacity-0'>Sat</span>
                  </div>

                  {/* Weekly Columns */}
                  <div className='flex gap-[4px]' role='grid' aria-label={`${currentYear} GitHub contribution calendar`}>
                    {weeks.map((week, wIdx) => (
                      <div key={wIdx} className='grid grid-rows-7 gap-[4px]'>
                        {week.map((day, dIdx) =>
                          day ? (
                            <button
                              key={day.date}
                              type='button'
                              aria-label={`${day.count} contributions on ${formatReadableDate(day.date)}`}
                              onMouseEnter={() => setHoveredDay(day)}
                              onFocus={() => setHoveredDay(day)}
                              onMouseLeave={() => setHoveredDay(prev => (prev?.date === day.date ? null : prev))}
                              className={cn(
                                'h-[12px] w-[12px] rounded-[3px] transition-transform duration-150 hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#171412]',
                                LEVEL_CLASSES[day.level]
                              )}
                            />
                          ) : (
                            <span key={`empty-${wIdx}-${dIdx}`} className='h-[12px] w-[12px]' aria-hidden='true' />
                          )
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className='mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#171412]/10 pt-4'>
            <span className='font-mono-tech text-[11px] text-[#6e655e]'>
              <span className='sm:hidden'>Swipe heatmap · </span>
              Live data synced from @{github.username}
            </span>
            <div className='flex items-center gap-1.5 font-mono-tech text-[10px] text-[#6e655e]'>
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map(lvl => (
                <span key={lvl} className={cn('inline-block h-[11px] w-[11px] rounded-[3px]', LEVEL_CLASSES[lvl])} />
              ))}
              <span>More</span>
            </div>
          </div>
        </m.div>

        {/* Recently Active Public Repositories */}
        {repos.length > 0 && (
          <div className='mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
            {repos.map(repo => (
              <a
                key={repo.id}
                href={repo.html_url}
                target='_blank'
                rel='noopener noreferrer'
                className='group flex flex-col justify-between rounded-2xl border border-[#171412]/15 bg-[#faf8f5] p-5 transition-colors hover:border-[#171412]'
              >
                <div>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='font-mono-tech text-[11px] uppercase tracking-wider text-[#ff4829]'>
                      {repo.language ?? 'Repo'}
                    </span>
                    <ArrowUpRightIcon className='h-3.5 w-3.5 text-[#6e655e] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#171412]' />
                  </div>
                  <h3 className='mt-2.5 truncate font-display text-lg font-bold text-[#171412]'>
                    {repo.name}
                  </h3>
                  <p className='mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#403732]'>
                    {repo.description || 'Public repository on GitHub.'}
                  </p>
                </div>

                <div className='mt-4 flex items-center justify-between border-t border-[#171412]/10 pt-3 font-mono-tech text-[11px] text-[#6e655e]'>
                  <span className='inline-flex items-center gap-1'>
                    <StarIcon className='h-3 w-3 text-[#ff4829]' />
                    {repo.stargazers_count}
                  </span>
                  <span>Updated {repo.pushed_at.slice(0, 10)}</span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
