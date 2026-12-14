import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

/**
 * Crisp inline SVG logos for every technology in the Engineering Toolkit.
 * Avoids external CDN failures while preserving recognizable silhouettes and accents.
 */
export const ToolLogo = ({ name, className = 'h-5 w-5' }: { name: string; className?: string }) => {
  const key = name.trim().toLowerCase()

  const svg = (props: IconProps, children: React.ReactNode) => (
    <svg viewBox='0 0 24 24' fill='none' aria-hidden='true' className={className} {...props}>
      {children}
    </svg>
  )

  switch (key) {
    case 'c':
      return svg(
        {},
        <>
          <polygon points='12,2 21,7 21,17 12,22 3,17 3,7' fill='#283593' />
          <path d='M15.4 9.2a4.6 4.6 0 1 0 0 5.6' stroke='#fff' strokeWidth='2.3' strokeLinecap='round' />
        </>
      )

    case 'c++':
      return svg(
        {},
        <>
          <polygon points='12,2 21,7 21,17 12,22 3,17 3,7' fill='#00599C' />
          <path d='M12.8 9.2a4.2 4.2 0 1 0 0 5.6' stroke='#fff' strokeWidth='2' strokeLinecap='round' />
          <path d='M15.2 12h2.4M16.4 10.8v2.4M18.6 12H21M19.8 10.8v2.4' stroke='#fff' strokeWidth='1.3' strokeLinecap='round' />
        </>
      )

    case 'python':
      return svg(
        {},
        <>
          <path d='M11.9 2C7.8 2 8.1 3.8 8.1 3.8v2.6h4v.8H6.3S3 6.8 3 11.4s2.9 4.4 2.9 4.4h1.7v-2.2s-.1-2.9 2.8-2.9h4.8s2.6.1 2.6-2.5V4.6S18.2 2 11.9 2Zm-2.1 1.6a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z' fill='#3776AB' />
          <path d='M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-2.6h-4v-.8h5.8s3.3.4 3.3-4.2-2.9-4.4-2.9-4.4h-1.7v2.2s.1 2.9-2.8 2.9H8.8s-2.6-.1-2.6 2.5v3.6S5.8 22 12.1 22Zm2.1-1.6a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z' fill='#FFD43B' />
        </>
      )

    case 'javascript':
      return svg(
        {},
        <>
          <rect x='2' y='2' width='20' height='20' rx='3.5' fill='#F7DF1E' />
          <path d='M10.8 11.2v5.4c0 1.4-.7 2-1.8 2-.8 0-1.4-.3-1.8-.9M14.2 16.9c.5.9 1.4 1.5 2.7 1.5 1.3 0 2.3-.7 2.3-1.8 0-1.2-.8-1.6-2.2-2.2l-.7-.3c-1.1-.4-1.6-.9-1.6-1.7 0-.9.8-1.5 1.9-1.5.9 0 1.6.3 2 1' stroke='#171412' strokeWidth='1.75' strokeLinecap='round' />
        </>
      )

    case 'typescript':
      return svg(
        {},
        <>
          <rect x='2' y='2' width='20' height='20' rx='3.5' fill='#3178C6' />
          <path d='M6 11.2h5.2M8.6 11.2v7M14.2 17c.5.7 1.2 1.1 2.3 1.1 1.2 0 2-.6 2-1.5 0-1-.7-1.4-2-1.9l-.6-.2c-1-.4-1.5-.8-1.5-1.6 0-.8.7-1.4 1.8-1.4.8 0 1.4.2 1.8.8' stroke='#fff' strokeWidth='1.7' strokeLinecap='round' />
        </>
      )

    case 'sql':
      return svg(
        {},
        <>
          <ellipse cx='12' cy='6' rx='7.5' ry='3' fill='#ff4829' fillOpacity='0.2' stroke='#ff4829' strokeWidth='1.8' />
          <path d='M4.5 6v12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6' stroke='#171412' strokeWidth='1.8' />
          <path d='M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3' stroke='#171412' strokeWidth='1.6' />
        </>
      )

    case 'react':
      return svg(
        {},
        <>
          <circle cx='12' cy='12' r='2.1' fill='#087EA4' />
          <ellipse cx='12' cy='12' rx='9.5' ry='3.8' stroke='#087EA4' strokeWidth='1.5' />
          <ellipse cx='12' cy='12' rx='9.5' ry='3.8' transform='rotate(60 12 12)' stroke='#087EA4' strokeWidth='1.5' />
          <ellipse cx='12' cy='12' rx='9.5' ry='3.8' transform='rotate(120 12 12)' stroke='#087EA4' strokeWidth='1.5' />
        </>
      )

    case 'next.js':
      return svg(
        {},
        <>
          <circle cx='12' cy='12' r='9.5' fill='#171412' />
          <path d='M8.5 16.5V8l8.8 11.4M15.5 8v4.5' stroke='#faf8f5' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' />
        </>
      )

    case 'tailwind css':
      return svg(
        {},
        <>
          <path d='M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.9 1.35.98.99 2.11 2.15 4.6 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.9-1.35C15.62 7.16 14.49 6 12 6ZM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.9 1.35.98.99 2.11 2.15 4.6 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.9-1.35C10.62 13.16 9.49 12 7 12Z' fill='#06B6D4' />
        </>
      )

    case 'node.js':
      return svg(
        {},
        <>
          <polygon points='12,2.2 20.5,7.1 20.5,16.9 12,21.8 3.5,16.9 3.5,7.1' fill='#5FA04E' />
          <path d='M9 14.5V9.5l6 5v-5' stroke='#fff' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' />
        </>
      )

    case 'express.js':
      return svg(
        {},
        <>
          <rect x='2.5' y='4.5' width='19' height='15' rx='3.5' fill='#171412' />
          <path d='M6.5 14.5h3.5m-3.5-2.5h3m-3-2.5h3.5M12.5 9.5l4.5 5m0-5l-4.5 5' stroke='#faf8f5' strokeWidth='1.6' strokeLinecap='round' />
        </>
      )

    case 'nestjs':
      return svg(
        {},
        <>
          <path d='M12 3C7.5 3 4 6.6 4 11.4c0 3.7 2.2 6.8 5.5 8.1l1.2-2.7c-2.1-.9-3.4-2.8-3.4-5.2 0-3 2.1-5.4 4.7-5.4s4.7 2.4 4.7 5.4c0 2.4-1.3 4.3-3.4 5.2l1.2 2.7c3.3-1.3 5.5-4.4 5.5-8.1C20 6.6 16.5 3 12 3Z' fill='#E0234E' />
          <circle cx='12' cy='12.5' r='2.5' fill='#E0234E' />
        </>
      )

    case 'rest apis':
      return svg(
        {},
        <>
          <rect x='2.5' y='4' width='19' height='16' rx='3.5' stroke='#171412' strokeWidth='1.8' fill='#ff4829' fillOpacity='0.12' />
          <path d='M8.5 9.5L5.5 12l3 2.5M15.5 9.5l3 2.5-3 2.5M13 8.5l-2 7' stroke='#ff4829' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' />
        </>
      )

    case 'postgresql':
      return svg(
        {},
        <>
          <path d='M12 3.5c-4.2 0-7 2.7-7 6.8 0 3.1 1.7 5.5 3.6 7.1.7.6 1.2 1.5 1.4 2.6.2.9 1.5.9 1.7 0 .3-1.4.3-2.5.3-3.5h1.5c1.6 0 2.5.8 2.5 2.2 0 1 1.5 1 1.7-.1.4-2 .4-4.7 1.3-6.7.5-1.2.6-2.4.4-3.7-.5-2.9-3.4-4.7-7.4-4.7Z' fill='#336791' />
          <circle cx='9.6' cy='9.6' r='1' fill='#fff' />
          <circle cx='14.4' cy='9.6' r='1' fill='#fff' />
        </>
      )

    case 'mongodb':
      return svg(
        {},
        <>
          <path d='M12 2.5s5.2 4.9 5.2 10.6c0 4.3-2.8 6.8-4.7 8.1v1.3h-1v-1.3c-1.9-1.3-4.7-3.8-4.7-8.1C6.8 7.4 12 2.5 12 2.5Z' fill='#47A248' />
          <path d='M12 5.5v14' stroke='#B8E9B8' strokeWidth='1.2' strokeLinecap='round' />
        </>
      )

    case 'redis':
      return svg(
        {},
        <>
          <polygon points='12,3 21,7.5 12,12 3,7.5' fill='#D82C20' />
          <path d='M3 12l9 4.5L21 12M3 16.5L12 21l9-4.5' stroke='#D82C20' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
        </>
      )

    case 'sqlite':
      return svg(
        {},
        <>
          <rect x='4' y='3' width='16' height='18' rx='3' fill='#0F80CC' />
          <path d='M8 8h8M8 12h8M8 16h5' stroke='#fff' strokeWidth='1.8' strokeLinecap='round' />
        </>
      )

    case 'n8n':
      return svg(
        {},
        <>
          <circle cx='5.5' cy='12' r='2.5' fill='#EA4B71' />
          <circle cx='12.5' cy='7' r='2.5' fill='#EA4B71' />
          <circle cx='12.5' cy='17' r='2.5' fill='#EA4B71' />
          <circle cx='19' cy='12' r='2.5' fill='#EA4B71' />
          <path d='M8 11l2.5-2.5M8 13l2.5 2.5M14.8 8.2L17 10.5M14.8 15.8L17 13.5' stroke='#EA4B71' strokeWidth='1.8' strokeLinecap='round' />
        </>
      )

    case 'rag':
      return svg(
        {},
        <>
          <rect x='3.5' y='4' width='7.5' height='9.5' rx='1.5' fill='#171412' />
          <path d='M5.5 7.5h3.5M5.5 10h2.5' stroke='#faf8f5' strokeWidth='1.4' strokeLinecap='round' />
          <circle cx='17' cy='15' r='4.2' stroke='#ff4829' strokeWidth='1.8' fill='#ff4829' fillOpacity='0.15' />
          <path d='M20 18l1.8 1.8M11.5 10.5l3 2.2' stroke='#ff4829' strokeWidth='1.8' strokeLinecap='round' />
        </>
      )

    case 'ai agents':
      return svg(
        {},
        <>
          <rect x='5' y='6.5' width='14' height='11' rx='3.5' fill='#171412' stroke='#ff4829' strokeWidth='1.5' />
          <path d='M12 3v3.5' stroke='#ff4829' strokeWidth='1.8' strokeLinecap='round' />
          <circle cx='12' cy='2.5' r='1.3' fill='#ff4829' />
          <circle cx='9.3' cy='11.8' r='1.3' fill='#ff4829' />
          <circle cx='14.7' cy='11.8' r='1.3' fill='#ff4829' />
          <path d='M9.5 14.8h5' stroke='#faf8f5' strokeWidth='1.4' strokeLinecap='round' />
        </>
      )

    case 'api integrations':
      return svg(
        {},
        <>
          <circle cx='6.5' cy='12' r='3' fill='#171412' />
          <circle cx='17.5' cy='7' r='2.8' fill='#ff4829' />
          <circle cx='17.5' cy='17' r='2.8' fill='#171412' />
          <path d='M9.2 10.8l5.8-2.8M9.2 13.2l5.8 2.8' stroke='#ff4829' strokeWidth='1.8' strokeLinecap='round' />
        </>
      )

    case 'workflow automation':
      return svg(
        {},
        <>
          <rect x='3' y='4' width='6.5' height='5' rx='1.5' fill='#171412' />
          <rect x='14.5' y='4' width='6.5' height='5' rx='1.5' fill='#ff4829' />
          <rect x='9' y='15' width='6.5' height='5' rx='1.5' fill='#171412' />
          <path d='M9.5 6.5h5M17.5 9v3.5a2 2 0 0 1-2 2h-1M6.2 9v3.5a2 2 0 0 0 2 2h.8' stroke='#171412' strokeWidth='1.6' strokeLinecap='round' />
        </>
      )

    case 'git':
      return svg(
        {},
        <>
          <rect x='4.2' y='4.2' width='15.6' height='15.6' rx='3' transform='rotate(45 12 12)' fill='#F05032' />
          <circle cx='12' cy='9' r='1.5' fill='#fff' />
          <circle cx='12' cy='15.5' r='1.5' fill='#fff' />
          <circle cx='15.5' cy='12' r='1.5' fill='#fff' />
          <path d='M12 10.5v3.5M12 9.5l2.5 2' stroke='#fff' strokeWidth='1.5' strokeLinecap='round' />
        </>
      )

    case 'github':
      return svg(
        {},
        <>
          <circle cx='12' cy='12' r='9.5' fill='#171412' />
          <path
            d='M12 6.5c-3 0-5.5 2.4-5.5 5.4 0 2.4 1.6 4.4 3.8 5.1.3.1.4-.1.4-.3v-1.1c-1.5.3-1.9-.7-1.9-.7-.2-.6-.6-.8-.6-.8-.5-.3 0-.3 0-.3.6 0 .9.6.9.6.5.9 1.4.6 1.7.5.1-.4.2-.6.4-.8-1.2-.1-2.5-.6-2.5-2.7 0-.6.2-1.1.6-1.5-.1-.1-.3-.7.1-1.5 0 0 .5-.2 1.5.6.4-.1.9-.2 1.4-.2s1 .1 1.4.2c1-.7 1.5-.6 1.5-.6.3.8.1 1.4.1 1.5.4.4.6.9.6 1.5 0 2.1-1.3 2.6-2.5 2.7.2.2.4.5.4 1.1v1.6c0 .2.1.4.4.3 2.2-.7 3.8-2.7 3.8-5.1 0-3-2.5-5.4-5.5-5.4Z'
            fill='#faf8f5'
          />
        </>
      )

    case 'docker':
      return svg(
        {},
        <>
          <path d='M3 13.2h15.5c1.8 0 2.7-1.3 2.7-2.6-.9-.6-2.2-.4-2.8.2-.4-.8-1.3-1.2-2-1.2-.3 1-.1 2 .5 2.6H3.8c-.4 3.4 2.1 6.3 6.7 6.3 5 0 8.5-2.6 9.8-6.4' fill='#2496ED' />
          <rect x='5' y='10' width='2.4' height='2.2' rx='0.4' fill='#2496ED' />
          <rect x='8' y='10' width='2.4' height='2.2' rx='0.4' fill='#2496ED' />
          <rect x='11' y='10' width='2.4' height='2.2' rx='0.4' fill='#2496ED' />
          <rect x='8' y='7.2' width='2.4' height='2.2' rx='0.4' fill='#2496ED' />
          <rect x='11' y='7.2' width='2.4' height='2.2' rx='0.4' fill='#2496ED' />
        </>
      )

    case 'postman':
      return svg(
        {},
        <>
          <circle cx='12' cy='12' r='9.5' fill='#FF6C37' />
          <path d='M13.5 7.5L16.5 10.5 10.5 16.5 7.5 13.5Z' fill='#fff' />
          <circle cx='13.2' cy='10.8' r='1.1' fill='#FF6C37' />
        </>
      )

    case 'aws ec2':
      return svg(
        {},
        <>
          <rect x='5' y='5' width='14' height='14' rx='2.5' fill='#FF9900' fillOpacity='0.18' stroke='#FF9900' strokeWidth='1.8' />
          <rect x='8.5' y='8.5' width='7' height='7' rx='1' fill='#171412' />
          <path d='M9 2.5V5M15 2.5V5M9 19v2.5M15 19v2.5M2.5 9H5M2.5 15H5M19 9h2.5M19 15h2.5' stroke='#FF9900' strokeWidth='1.6' strokeLinecap='round' />
        </>
      )

    case 'vercel':
      return svg(
        {},
        <>
          <circle cx='12' cy='12' r='9.5' fill='#171412' />
          <polygon points='12,6.5 17.8,16.5 6.2,16.5' fill='#faf8f5' />
        </>
      )

    case 'render':
      return svg(
        {},
        <>
          <rect x='3' y='3' width='18' height='18' rx='4.5' fill='#171412' />
          <path d='M8.5 16V8h4.2a2.6 2.6 0 0 1 0 5.2H8.5m4.2 0l3 2.8' stroke='#46E3B7' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
        </>
      )

    case 'supabase':
      return svg(
        {},
        <>
          <path d='M13.3 21.1c-.5.6-1.5.3-1.5-.5v-7.4h7.1c1 0 1.6 1.2.9 2l-6.5 5.9Z' fill='#3ECF8E' />
          <path d='M10.7 2.9c.5-.6 1.5-.3 1.5.5v7.4H5.1c-1 0-1.6-1.2-.9-2l6.5-5.9Z' fill='#3ECF8E' fillOpacity='0.75' />
        </>
      )

    case 'firebase':
      return svg(
        {},
        <>
          <path d='M5.5 18.2L8.2 4.3c.2-.9 1.4-1 1.8-.2l2.1 4.1 2.7-2.6c.6-.6 1.6-.3 1.8.5l2 12.1-6.5 3.6-6.6-3.6Z' fill='#FFA000' />
          <path d='M5.5 18.2l6.6-9.8 6.5 9.8-6.5 3.6-6.6-3.6Z' fill='#FFCA28' />
        </>
      )

    case 'flutter':
      return svg(
        {},
        <>
          <polygon points='13.5,3 4.5,12 7.5,15 19.5,3' fill='#54C5F8' />
          <polygon points='13.5,11.5 9,16 13.5,20.5 19.5,20.5 15,16 19.5,11.5' fill='#01579B' />
        </>
      )

    default:
      return svg(
        {},
        <>
          <rect x='3.5' y='3.5' width='17' height='17' rx='4' fill='#ff4829' fillOpacity='0.14' stroke='#ff4829' strokeWidth='1.7' />
          <circle cx='12' cy='12' r='3' fill='#171412' />
        </>
      )
  }
}
