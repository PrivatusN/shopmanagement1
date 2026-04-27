export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-gray-200 bg-white/70 py-6 text-center text-sm text-gray-600 backdrop-blur-sm dark:bg-slate-950/40 dark:border-slate-800 dark:text-slate-300">
      <div className="mx-auto max-w-6xl px-4">
        <p>© {year} Shop Management. All rights reserved.</p>
      </div>
    </footer>
  )
}
