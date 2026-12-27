'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { Source, Category } from '@/lib/api'

interface Props {
  sources: Source[]
  categories: Category[]
  sourceId?: number
  category?: string
}

export default function FilterDropdown({ sources, categories, sourceId, category }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const grouped = new Map<string, Source[]>()
  for (const cat of categories) grouped.set(cat.key, [])
  for (const s of sources) {
    const key = s.category ?? '__other'
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key)!.push(s)
  }

  const activeLabel = sourceId
    ? (sources.find(s => s.id === sourceId)?.name ?? 'Source')
    : category
    ? (categories.find(c => c.key === category)?.label ?? 'Category')
    : 'All sources'

  const isFiltered = !!(sourceId || category)

  function handleSelect(url: string) {
    setOpen(false)
    router.push(url)
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
          isFiltered
            ? 'bg-indigo-600 text-white hover:bg-indigo-500'
            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
        }`}
      >
        {activeLabel}
        <svg
          className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute top-full mt-2 left-0 z-50 w-72 bg-gray-900 border border-gray-700/80 rounded-xl shadow-2xl shadow-black/40 overflow-hidden"
        >
          <div className="p-3 border-b border-gray-800">
            <button
              onClick={() => handleSelect('/')}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                !isFiltered
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              All sources
            </button>
          </div>

          <div className="p-3 max-h-80 overflow-y-auto space-y-4">
            {categories.map(cat => {
              const catSources = grouped.get(cat.key) ?? []
              if (catSources.length === 0) return null
              const isCatActive = category === cat.key && !sourceId
              return (
                <div key={cat.key}>
                  <button
                    onClick={() => handleSelect(`/?category=${cat.key}`)}
                    className={`block w-full text-left text-xs font-semibold uppercase tracking-wider mb-2 px-1 transition-colors ${
                      isCatActive ? 'text-indigo-400' : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                  <div className="flex flex-wrap gap-1.5">
                    {catSources.map(s => {
                      const isActive = sourceId === s.id
                      return (
                        <button
                          key={s.id}
                          onClick={() => handleSelect(`/?source=${s.id}`)}
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                          }`}
                        >
                          {s.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
