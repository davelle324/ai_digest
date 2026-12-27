import Link from 'next/link'
import NavBar from '@/components/NavBar'
import SubscribeForm from '@/components/SubscribeForm'

export const metadata = {
  title: 'Subscribe — AI Digest',
  description: 'Get the latest AI/ML news delivered to your inbox.',
}

export default function SubscribePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white mb-2">Never miss a breakthrough</h1>
            <p className="text-gray-400">
              Get curated AI/ML news delivered to your inbox — daily or weekly.
            </p>
          </div>
          <SubscribeForm />
          <p className="mt-6 text-center text-sm text-gray-500">
            Already subscribed?{' '}
            <Link href="/unsubscribe" className="text-gray-400 hover:text-gray-200 underline transition-colors">
              Unsubscribe
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
