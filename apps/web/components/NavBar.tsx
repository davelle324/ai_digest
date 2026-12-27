'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function NavBar() {
  const pathname = usePathname()

  return (
    <nav className="print:hidden bg-gray-900 border-b border-gray-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link
            href="/"
            className="font-serif font-black text-white text-xl tracking-tight hover:text-indigo-400 transition-colors"
          >
            Today in AI
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/stats"
              className={`text-sm font-medium transition-colors ${
                pathname === '/stats' ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Stats
            </Link>
            <Link
              href="/subscribe"
              className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === '/subscribe'
                  ? 'bg-indigo-700 text-white'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500'
              }`}
            >
              Subscribe
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
