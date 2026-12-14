import { LazyMotion, domAnimation } from 'motion/react'
import { EditorialCursor, InkFilters } from '@/components/ui/ink-primitives'
import { Navbar } from '@/components/portfolio/Navbar'
import { Hero } from '@/components/portfolio/Hero'
import { About } from '@/components/portfolio/About'
import { Skills } from '@/components/portfolio/Skills'
import { Projects } from '@/components/portfolio/Projects'
import { Experience } from '@/components/portfolio/Experience'
import { DevelopmentJourney } from '@/components/portfolio/DevelopmentJourney'
import { GitHubActivity } from '@/components/portfolio/GitHubActivity'
import { Contact } from '@/components/portfolio/Contact'
import { Footer } from '@/components/portfolio/Footer'

export function App() {
  return (
    <LazyMotion features={domAnimation}>
      <InkFilters />
      <EditorialCursor />

      <div className='min-h-screen bg-[#f6f4f0] text-[#171412]'>
        <Navbar />
        <main>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <DevelopmentJourney />
          <GitHubActivity />
          <Contact />
        </main>
        <Footer />
      </div>
    </LazyMotion>
  )
}

export default App
