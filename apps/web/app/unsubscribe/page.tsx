'use client'

import NavBar from '@/components/NavBar'
import { useState } from 'react'
import { requestUnsubscribe } from '@/lib/api'

export default function UnsubscribePage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    try {
      const result = await requestUnsubscribe(email)
      setStatus('success')
      setMessage(result.message)
    } catch {
      setStatus('error')
      setMessage('Something went wrong. Please try again.')
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white mb-2">Unsubscribe</h1>
            <p className="text-gray-400">
              Enter your email and we'll send you an unsubscribe link.
            </p>
          </div>

          {status === 'success' ? (
            <p className="text-gray-300 text-sm text-center">{message}</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2 rounded-md bg-gray-800 border border-gray-700
                             text-white placeholder-gray-500 focus:outline-none focus:ring-2
                             focus:ring-indigo-500 focus:border-transparent transition"
                />
              </div>
              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full py-2.5 px-4 bg-gray-700 hover:bg-gray-600 disabled:opacity-60
                           text-white font-semibold rounded-md transition-colors focus:outline-none
                           focus:ring-2 focus:ring-gray-500"
              >
                {status === 'loading' ? 'Sending…' : 'Send unsubscribe link'}
              </button>
              {status === 'error' && (
                <p className="text-red-400 text-sm text-center">{message}</p>
              )}
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
