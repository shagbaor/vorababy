import Footer from '@/components/footer'
import Header from '@/components/header'

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="min-h-screen bg-white">
        {children}
      </main>
      <Footer />
    </>
  )
}
