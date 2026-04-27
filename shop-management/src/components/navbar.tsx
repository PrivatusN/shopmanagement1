'use client'

import Link from 'next/link'
import { signOut, useSession } from 'next-auth/react'
import { useTheme } from 'next-themes'
import { Sun, Moon } from 'lucide-react'

export function Navbar() {
  const { data: session } = useSession()
  const { theme, setTheme } = useTheme()

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 supports-[backdrop-filter:blur()]:bg-white/60 supports-[backdrop-filter:blur()]:dark:bg-gray-900/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/dashboard" className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">
          Shop POS
        </Link>
        <nav className="hidden md:flex gap-3">
          <Link href="/dashboard" className="text-sm font-medium hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400">
            Dashboard
          </Link>
          <Link href="/pos" className="text-sm font-medium hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400">
            POS
          </Link>
          <Link href="/products" className="text-sm font-medium hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400">
            Products
          </Link>
          <Link href="/inventory" className="text-sm font-medium hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400">
            Inventory
          </Link>
          <Link href="/transactions" className="text-sm font-medium hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400">
            Transactions
          </Link>
          <Link href="/reports" className="text-sm font-medium hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400">
            Reports
          </Link>
          <Link href="/employees" className="text-sm font-medium hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400">
            Employees
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            title="Toggle dark mode"
            className="p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          {session?.user?.role === 'ADMIN' && (
            <Link href="/settings" className="text-sm font-medium hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400">
              Settings
            </Link>
          )}
          {session?.user && (
            <span className="text-sm text-gray-600 dark:text-gray-300">{session.user.username}</span>
          )}
          <button
            type="button"
            onClick={async () => {
              await signOut({ redirect: false })
              window.location.href = '/login'
            }}
            className="rounded bg-indigo-600 px-3 py-1 text-sm font-semibold text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  )
}
