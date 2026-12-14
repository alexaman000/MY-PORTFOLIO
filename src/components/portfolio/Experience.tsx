'use client'

import { PORTFOLIO_CONFIG } from '@/config/portfolio'
import { TaxiingJetSteps } from '@/components/ui/taxiing-jet-steps'

export const Experience = () => {
  const { experience } = PORTFOLIO_CONFIG

  const steps = experience.items.map(item => ({
    id: item.id,
    title: item.title,
    context: item.context,
    type: item.type,
    description: item.summary,
  }))

  return (
    <TaxiingJetSteps
      id='experience'
      eyebrow={experience.eyebrow}
      titleLead='Experience &'
      titleAccent='achievements.'
      description={experience.description}
      steps={steps}
      runwayCode='27'
    />
  )
}
