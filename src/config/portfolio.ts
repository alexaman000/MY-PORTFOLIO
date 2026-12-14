export interface NavItem {
  label: string
  href: string
}

export interface SkillCategory {
  id: string
  index: string
  title: string
  subtitle: string
  skills: string[]
}

export interface ProjectItem {
  id: string
  number: string
  title: string
  category: string
  role?: string
  description: string
  technologies: string[]
  visualType:
    | 'eko'
    | 'maadhav'
    | 'webbybuilder'
    | 'roomate'
    | 'dukaanpilot'
    | 'voice-agent'
    | 'iet'
    | 'expirysensor'
    | 'drowsiness'
    | 'codesky'
  architectureHighlights: string[]
  /** Set a GitHub repository URL when ready to publish; leave empty if private or pending */
  githubUrl: string
  /** Set a live demo or product URL when available */
  liveUrl: string
}

export interface ExperienceAchievement {
  id: string
  index: string
  type: 'Experience' | 'Achievement' | 'Startup & Funding'
  title: string
  context: string
  summary: string
}

export interface BuildingCard {
  id: string
  code: string
  label: string
  title: string
  coverLines: string[]
  topics: string[]
  art: 'backend' | 'automation' | 'apis' | 'verification' | 'products'
  colors: {
    cover: string
    type: string
    spine: string
    accent: string
  }
  sheetEyebrow: string
  sheetTitle: string
  description: string
  focusPoints: string[]
}

export interface ContactLink {
  id: 'email' | 'linkedin' | 'github'
  label: string
  displayValue: string
  href: string
  isPlaceholder: boolean
}

export const PORTFOLIO_CONFIG = {
  brand: {
    wordmark: 'AMAN RAJ',
    shortMonogram: 'AR',
    status: 'Open to Internship Opportunities',
  },

  nav: [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Projects', href: '#projects' },
    { label: 'Experience', href: '#experience' },
    { label: 'GitHub', href: '#github' },
    { label: 'Contact', href: '#contact' },
  ] satisfies NavItem[],

  /**
   * Drop your resume PDF into `public/resume/Aman-Raj-Resume.pdf`
   * or update this single path to point to your preferred PDF.
   */
  resume: {
    label: 'Resume',
    href: '/resume/Aman-Raj-Resume.jpg',
    fileName: 'Aman-Raj-Resume.jpg',
  },

  /**
   * Single configurable portrait path.
   * To use your real cut-out photograph:
   * 1. Place your transparent/cropped portrait in `public/images/aman-portrait.png`
   * 2. Set `src` below to `'/images/aman-portrait.png'`
   * When `src` is empty (`''`), a clean editorial architectural placeholder is rendered
   * without generating a fake face or triggering broken-image network errors.
   */
  portrait: {
    src: '/images/aman-portrait.jpg',
    alt: 'Aman Raj — Software Developer & AI Automation Engineer',
    width: 495,
    height: 760,
  },

  hero: {
    firstName: 'AMAN',
    lastName: 'RAJ',
    roles: [
      'Software Developer',
      'Backend Engineer',
      'AI Automation Engineer',
      'Full-Stack Developer',
    ],
    headline: 'Building intelligent systems. Engineering ideas into reality.',
    description:
      "I'm Aman Raj, a developer at BIT Mesra passionate about backend engineering, AI automation, APIs, and building products that solve real-world problems.",
    primaryCta: {
      label: 'Explore My Work',
      href: '#projects',
    },
    secondaryCta: {
      label: "Let's Connect",
      href: '#contact',
    },
  },

  about: {
    eyebrow: '01 / About',
    heading: 'Beyond The Code.',
    university: 'Birla Institute of Technology, Mesra (BIT Mesra)',
    course: 'Integrated Mathematics and Computing (IMSC)',
    academicYear: '2nd Year',
    cgpa: '8.1',
    identities: [
      'Software Developer',
      'Backend Developer',
      'AI Automation Engineer',
      'Full-Stack Developer',
      'Founder of WebbyBuilder',
    ],
    introParagraphs: [
      'I am a 2nd-year Integrated Mathematics and Computing (IMSC) student at Birla Institute of Technology, Mesra (BIT Mesra) with an overall CGPA of 8.1, focused on building practical software products, scalable backend systems, API integrations, and AI-powered automation solutions.',
      'I enjoy transforming ideas into functional products—moving comfortably from system architecture and REST APIs to full-stack interfaces and hackathon prototypes that solve real-world operational problems.',
    ],
    interests: [
      'Backend Engineering',
      'System Design and Architecture',
      'API Development and Integrations',
      'AI Agents and Automation',
      'Full-Stack Development',
      'Building Scalable Products',
    ],
    highlights: [
      {
        title: 'Backend & Architecture',
        detail: 'Designing clean data models, resilient REST services, and verification pipelines.',
      },
      {
        title: 'AI Automation & Agents',
        detail: 'Connecting LLMs, voice APIs, and workflow orchestration into practical tools.',
      },
      {
        title: 'Full-Stack Execution',
        detail: 'Shipping responsive web products and client websites through WebbyBuilder.',
      },
      {
        title: 'Hackathons & Startups',
        detail: 'Turning early concepts into working prototypes in hackathons and B-Plan pitches.',
      },
    ],
  },

  skills: {
    eyebrow: '02 / Technical Stack',
    heading: 'Engineering Toolkit.',
    description:
      'Technologies and systems I work with across backend services, databases, AI workflows, and full-stack product delivery.',
    categories: [
      {
        id: 'languages',
        index: '01',
        title: 'Programming Languages',
        subtitle: 'Core systems, algorithmic problem solving & typed application code',
        skills: ['C', 'C++', 'Python', 'JavaScript', 'TypeScript', 'SQL'],
      },
      {
        id: 'frontend',
        index: '02',
        title: 'Frontend & Mobile',
        subtitle: 'Component architecture, modern responsive web & cross-platform UI',
        skills: ['React', 'Next.js', 'Tailwind CSS', 'Flutter'],
      },
      {
        id: 'backend',
        index: '03',
        title: 'Backend Development',
        subtitle: 'Service layers, API contracts & server-side logic',
        skills: ['Node.js', 'Express.js', 'NestJS', 'REST APIs'],
      },
      {
        id: 'databases',
        index: '04',
        title: 'Databases',
        subtitle: 'Relational schemas, document stores & low-latency caching',
        skills: ['PostgreSQL', 'MongoDB', 'Redis', 'SQLite'],
      },
      {
        id: 'ai-automation',
        index: '05',
        title: 'AI & Automation',
        subtitle: 'Agentic pipelines, retrieval workflows & external integrations',
        skills: ['n8n', 'RAG', 'AI Agents', 'API Integrations', 'Workflow Automation'],
      },
      {
        id: 'tools',
        index: '06',
        title: 'Tools & Infrastructure',
        subtitle: 'Version control, containers, API testing & cloud deployment',
        skills: [
          'Git',
          'GitHub',
          'Docker',
          'Postman',
          'AWS EC2',
          'Vercel',
          'Render',
          'Supabase',
          'Firebase',
        ],
      },
    ] satisfies SkillCategory[],
  },

  projects: {
    eyebrow: '03 / Selected Work',
    heading: 'Featured Projects.',
    description:
      'Production-minded backend services, AI companions, automation workflows, and open-source builds fetched from GitHub.',
    items: [
      {
        id: 'eko-document-verification',
        number: '01',
        title: 'Eko Document Verification',
        category: 'Backend Engineering / FinTech / Automation',
        description:
          'An automated document verification service designed to streamline merchant onboarding by extracting document information, performing verification checks, identifying inconsistencies, and communicating verification results to the onboarding platform.',
        technologies: [
          'Node.js',
          'TypeScript',
          'SQLite',
          'REST APIs',
          'Document Verification',
          'Backend Architecture',
        ],
        visualType: 'eko',
        architectureHighlights: [
          'Structured extraction and field-level consistency checks',
          'Deterministic verification status reporting to onboarding platform',
          'Persistent audit trail stored in SQLite via typed REST endpoints',
        ],
        githubUrl: '',
        liveUrl: '',
      },
      {
        id: 'maadhav-ai',
        number: '02',
        title: 'Maadhav.AI',
        category: 'AI Companion / Backend Architecture',
        role: 'Creator',
        description:
          'An AI intellectual Shree Krishna companion inspired by the teachings of the Bhagavad Gita—engineered with a NestJS TypeScript backend, Google GenAI, semantic scripture embeddings, and OTP-authenticated APIs.',
        technologies: [
          'NestJS',
          'TypeScript',
          'Google GenAI',
          'Embeddings',
          'REST APIs',
          'OTP Auth',
        ],
        visualType: 'maadhav',
        architectureHighlights: [
          'NestJS modular backend with crypto OTP authentication endpoints',
          'Scripture import and vector embedding validation/coverage pipelines',
          'Context-grounded AI guidance aligned with Bhagavad Gita teachings',
        ],
        githubUrl: 'https://github.com/alexaman000/madhavai',
        liveUrl: '',
      },
      {
        id: 'webbybuilder',
        number: '03',
        title: 'WebbyBuilder',
        category: 'Startup / Full-Stack Development',
        role: 'Founder',
        description:
          'A website development initiative focused on helping businesses establish their digital presence through affordable, practical, and professionally designed websites.',
        technologies: [
          'Full-Stack Web',
          'React',
          'Next.js',
          'Responsive UI',
          'Deployment',
          'Product Delivery',
        ],
        visualType: 'webbybuilder',
        architectureHighlights: [
          'Founder-led end-to-end delivery from scoping to live deployment',
          'Practical, conversion-focused layouts tailored for growing businesses',
          'B-Plan winning initiative with active web presence',
        ],
        githubUrl: 'https://github.com/alexaman000/webbybuilder',
        liveUrl: 'https://webbybuilder.online',
      },
      {
        id: 'roomsplits',
        number: '04',
        title: 'RoomSplits',
        category: 'Full-Stack Web / Utility Product',
        role: 'Builder',
        description:
          'A modern roommate coordination and expense-splitting web application built with Next.js, React, TypeScript, Tailwind CSS, and Framer Motion.',
        technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
        visualType: 'roomate',
        architectureHighlights: [
          'Next.js App Router and TypeScript frontend architecture',
          'Fluid motion transitions powered by Framer Motion',
          'Responsive roommate utility workflows deployed on Vercel',
        ],
        githubUrl: 'https://github.com/alexaman000/roomate',
        liveUrl: 'https://roomate-brown.vercel.app',
      },
      {
        id: 'dukaanpilot-ai',
        number: '05',
        title: 'DukaanPilot AI',
        category: 'AI Automation',
        description:
          'An AI-powered prototype designed to assist digital commerce operations through conversational interactions and automated workflows.',
        technologies: ['Python', 'Streamlit', 'Groq API', 'AI Agents', 'Automation'],
        visualType: 'dukaanpilot',
        architectureHighlights: [
          'Low-latency LLM inference powered by Groq API',
          'Conversational interface built for rapid commerce workflow execution',
          'Interactive prototype delivered in Python and Streamlit',
        ],
        githubUrl: 'https://github.com/alexaman000/dukanpilot',
        liveUrl: '',
      },
      {
        id: 'ai-voice-calling-agent',
        number: '06',
        title: 'AI Voice Calling Agent',
        category: 'AI / Voice Automation',
        description:
          'An AI-powered voice calling solution designed to automate provider outreach, collect information, and classify responses through conversational AI.',
        technologies: [
          'Exotel',
          'Sarvam AI',
          'Voice APIs',
          'LLM Integration',
          'Automation',
        ],
        visualType: 'voice-agent',
        architectureHighlights: [
          'Automated outbound voice orchestration via Exotel telephony APIs',
          'Speech and language processing integrated with Sarvam AI',
          'Structured response capture and LLM-driven intent classification',
        ],
        githubUrl: '',
        liveUrl: '',
      },
      {
        id: 'iet-bit-mesra',
        number: '07',
        title: 'IET On-Campus BIT Mesra',
        category: 'Frontend Engineering / Campus Tech',
        description:
          'Web platform engineered for IET On-Campus at BIT Mesra, presenting technical chapter initiatives, events, and student community resources.',
        technologies: ['JavaScript', 'CSS', 'Responsive Web', 'Vercel'],
        visualType: 'iet',
        architectureHighlights: [
          'Clean chapter showcase built for IET BIT Mesra technical community',
          'Responsive layout with fast static asset delivery on Vercel',
          'Structured event and initiative discovery for campus members',
        ],
        githubUrl: 'https://github.com/alexaman000/ietbitmesra',
        liveUrl: 'https://ietbitmesra-pink.vercel.app',
      },
      {
        id: 'expirysensor',
        number: '08',
        title: 'ExpirySensor',
        category: 'Mobile App / Flutter & Dart',
        description:
          'An intelligent expiry-date tracking and waste-prevention mobile application built with Flutter and Dart to help users scan items, monitor upcoming expirations, and reduce household or shop waste.',
        technologies: ['Flutter', 'Dart', 'Firebase', 'Mobile UI', 'Barcode Workflow'],
        visualType: 'expirysensor',
        architectureHighlights: [
          'Cross-platform Flutter mobile application with Android APK builds',
          'Streamlined barcode scan and expiry tracking workflow',
          'Dashboard analytics to monitor food freshness and reduce waste',
        ],
        githubUrl: 'https://github.com/alexaman000/ExpirySensor',
        liveUrl: '',
      },
      {
        id: 'drowsiness-detection-system',
        number: '09',
        title: 'Drowsiness Detection System',
        category: 'Computer Vision / Safety AI',
        description:
          'Real-time driver drowsiness detection system using Python and OpenCV to monitor facial landmarks and eye state for early fatigue alerts.',
        technologies: ['Python', 'OpenCV', 'Computer Vision', 'Real-Time Detection'],
        visualType: 'drowsiness',
        architectureHighlights: [
          'Live webcam frame capture and eye-aspect tracking in OpenCV',
          'Low-latency Python detection loop for fatigue alerting',
          'Lightweight computer vision pipeline without heavy GPU dependencies',
        ],
        githubUrl: 'https://github.com/alexaman000/DROWSINESS-DETECTION-SYSTEM',
        liveUrl: '',
      },
      {
        id: 'codesky',
        number: '10',
        title: 'CodeSky',
        category: 'Developer Education / Web Platform',
        description:
          'A coding resource hub designed to simplify programming and Data Structures & Algorithms with organized study materials, notes, and beginner-friendly project examples.',
        technologies: ['Web Platform', 'DSA Resources', 'Documentation', 'Open Source'],
        visualType: 'codesky',
        architectureHighlights: [
          'Curated programming and DSA study tracks for students',
          'Beginner-friendly project templates and reference examples',
          'Structured navigation built for quick developer revision',
        ],
        githubUrl: 'https://github.com/alexaman000/Codesky',
        liveUrl: '',
      },
    ] satisfies ProjectItem[],
  },

  experience: {
    eyebrow: '04 / Milestones',
    heading: 'Experience & Achievements.',
    description:
      'Hands-on AI automation, startup building, campus leadership, hackathon wins, and venture pitching milestones.',
    items: [
      {
        id: 'eko-ai-automation-intern',
        index: '01',
        type: 'Experience',
        title: 'AI Automation Intern — Eko Bharat Venture Pvt. Ltd.',
        context: 'FinTech & AI Automation Engineering',
        summary:
          'AI Automation Intern at Eko Bharat Venture Pvt. Ltd., engineering automated merchant onboarding document verification and AI workflow systems.',
      },
      {
        id: 'webbybuilder-founder',
        index: '02',
        type: 'Experience',
        title: 'Founder @ WebbyBuilder',
        context: 'Startup / Web Development Initiative',
        summary:
          'Founded WebbyBuilder to help businesses establish their digital presence through practical, affordable, and professionally engineered websites.',
      },
      {
        id: 'maadhav-ai-roomsplits',
        index: '03',
        type: 'Startup & Funding',
        title: 'Building @ Maadhav.AI & RoomSplits',
        context: 'Active Product Builds',
        summary:
          'Actively building Maadhav.AI and RoomSplits—shipping applied AI workflows and collaborative everyday utility software.',
      },
      {
        id: 'five-x-hackathon-winner',
        index: '04',
        type: 'Achievement',
        title: '5x Hackathon Winner',
        context: 'Competitive Engineering & Prototyping',
        summary:
          '5x Hackathon Winner recognized for designing, engineering, and pitching working technical solutions under competitive problem statements.',
      },
      {
        id: 'edc-iit-delhi-intern',
        index: '05',
        type: 'Experience',
        title: 'Campus Ambassador Intern — EDC IIT Delhi',
        context: 'Entrepreneurship Development Cell, IIT Delhi',
        summary:
          'Served as Campus Ambassador Intern with EDC IIT Delhi, driving student outreach, founder community initiatives, and startup engagement.',
      },
      {
        id: 'iet-bit-mesra-intern',
        index: '06',
        type: 'Experience',
        title: 'Technical Intern — IET (In-Campus, BIT Mesra)',
        context: 'IET On-Campus, BIT Mesra',
        summary:
          'Completed an in-campus technical internship with IET at BIT Mesra, contributing to applied software engineering and technical delivery.',
      },
      {
        id: 'bplan-winner-2026',
        index: '07',
        type: 'Startup & Funding',
        title: 'B-Plan Winner 2026',
        context: 'Entrepreneurship & Venture Pitching',
        summary:
          'Winner of the 2026 B-Plan competition, pitching product strategy, execution roadmap, and market traction for WebbyBuilder.',
      },
    ] satisfies ExperienceAchievement[],
  },

  journey: {
    eyebrow: '05 / Focus Areas',
    heading: 'Currently Building.',
    subtitle:
      'An interactive look at the engineering domains and systems I am actively exploring and shipping.',
    cards: [
      {
        id: 'backend-systems',
        code: 'MOD—01',
        label: 'Architecture',
        title: 'Backend Systems',
        coverLines: ['Backend', 'Systems'],
        topics: ['Node.js', 'NestJS', 'PostgreSQL', 'Redis'],
        art: 'backend',
        colors: {
          cover: '#e2daf0',
          type: '#171412',
          spine: '#b4a6d8',
          accent: '#6f5aa8',
        },
        sheetEyebrow: 'Focus 01',
        sheetTitle: 'Resilient Service Architecture',
        description:
          'Designing modular APIs, relational data schemas, caching layers, and cleanly separated service boundaries built to handle real workloads.',
        focusPoints: ['Typed TypeScript services', 'PostgreSQL & Redis caching', 'Clean error & status contracts'],
      },
      {
        id: 'ai-automation',
        code: 'MOD—02',
        label: 'Intelligence',
        title: 'AI Automation',
        coverLines: ['AI', 'Automation'],
        topics: ['AI Agents', 'RAG', 'n8n', 'LLMs'],
        art: 'automation',
        colors: {
          cover: '#f8dccb',
          type: '#171412',
          spine: '#eab295',
          accent: '#ff4829',
        },
        sheetEyebrow: 'Focus 02',
        sheetTitle: 'Agentic Workflows & Voice AI',
        description:
          'Turning LLM capabilities into dependable pipelines—combining retrieval, structured tool calls, voice telephony, and automated decision routing.',
        focusPoints: ['Conversational commerce bots', 'Automated voice outreach', 'n8n & LLM orchestration'],
      },
      {
        id: 'api-integrations',
        code: 'MOD—03',
        label: 'Connectivity',
        title: 'API Integrations',
        coverLines: ['API', 'Integrations'],
        topics: ['REST APIs', 'Webhooks', 'Exotel', 'Groq'],
        art: 'apis',
        colors: {
          cover: '#d3e6f1',
          type: '#171412',
          spine: '#a3c8de',
          accent: '#2c6f91',
        },
        sheetEyebrow: 'Focus 03',
        sheetTitle: 'Connecting External Platforms',
        description:
          'Bridging third-party inference providers, telephony platforms, storage layers, and internal services with predictable contracts.',
        focusPoints: ['Webhook & callback pipelines', 'Telephony & speech APIs', 'Idempotent request handling'],
      },
      {
        id: 'document-verification',
        code: 'MOD—04',
        label: 'FinTech Ops',
        title: 'Document Verification',
        coverLines: ['Document', 'Verification'],
        topics: ['Extraction', 'Validation', 'SQLite', 'Onboarding'],
        art: 'verification',
        colors: {
          cover: '#d3e3d2',
          type: '#171412',
          spine: '#8fb59a',
          accent: '#2f6b47',
        },
        sheetEyebrow: 'Focus 04',
        sheetTitle: 'Automated Onboarding Checks',
        description:
          'Extracting key fields from onboarding documents, running cross-field consistency validations, and reporting clear verification outcomes.',
        focusPoints: ['Field extraction pipelines', 'Inconsistency detection', 'Onboarding platform callbacks'],
      },
      {
        id: 'scalable-products',
        code: 'MOD—05',
        label: 'Execution',
        title: 'Scalable Software Products',
        coverLines: ['Scalable', 'Products'],
        topics: ['React', 'Next.js', 'Docker', 'AWS EC2'],
        art: 'products',
        colors: {
          cover: '#ece4d8',
          type: '#171412',
          spine: '#c7b8a3',
          accent: '#ff4829',
        },
        sheetEyebrow: 'Focus 05',
        sheetTitle: 'From Idea to Production',
        description:
          'Shipping complete web products—from landing experiences at WebbyBuilder to containerized deployments on Vercel, Render, and AWS EC2.',
        focusPoints: ['End-to-end full-stack delivery', 'Dockerized service deployment', 'Practical product iteration'],
      },
    ] satisfies BuildingCard[],
  },

  github: {
    eyebrow: '06 / Open Source',
    heading: 'GitHub Contributions.',
    description:
      'Live contribution activity and public repositories fetched directly from GitHub for the current year.',
    username: 'alexaman000',
    profileUrl: 'https://github.com/alexaman000',
    verifiedTotalContributions: 626,
  },

  contact: {
    eyebrow: '07 / Contact',
    heading: "Have an idea? Let's build something.",
    description:
      "I'm always interested in connecting with developers, founders, and teams working on interesting technology.",
    links: [
      {
        id: 'email',
        label: 'Email',
        displayValue: 'alexaman000r@gmail.com',
        href: 'mailto:alexaman000r@gmail.com',
        isPlaceholder: false,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        displayValue: 'linkedin.com/in/aman-raj-51468b383',
        href: 'https://www.linkedin.com/in/aman-raj-51468b383/',
        isPlaceholder: false,
      },
      {
        id: 'github',
        label: 'GitHub',
        displayValue: 'github.com/alexaman000 (26 public repos)',
        href: 'https://github.com/alexaman000',
        isPlaceholder: false,
      },
    ] satisfies ContactLink[],
  },

  footer: {
    name: 'Aman Raj',
    tagline: 'Designed with curiosity. Built with code.',
    year: '2026',
  },
} as const
