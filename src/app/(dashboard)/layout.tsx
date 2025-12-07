import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Toaster } from '@/components/ui/sonner'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    profile = data
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header user={profile} />
      <main className="max-w-7xl mx-auto px-6 py-8">
        {children}
      </main>
      <Toaster />
    </div>
  )
}
