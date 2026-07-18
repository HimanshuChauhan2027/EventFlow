import { Navbar } from '@/components/landing/navbar'
import { Hero } from '@/components/landing/hero'
import { Features } from '@/components/landing/features'
import { HowItWorks } from '@/components/landing/how-it-works'
import { UpcomingEvents } from '@/components/landing/upcoming-events'
import { Faq } from '@/components/landing/faq'
import { Footer } from '@/components/landing/footer'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <UpcomingEvents />
      <Faq />
      <Footer />
    </main>
  )
}
