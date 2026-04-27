import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import Link from 'next/link'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  // Fetch all data in parallel for better performance
  const [productCount, userCount, salesTotalResult, salesToday] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.user.count(),
    prisma.sale.aggregate({
      _sum: { total: true }
    }),
    prisma.sale.count({
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0))
        }
      }
    })
  ])

  const salesTotal = salesTotalResult._sum.total || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header Section */}
        <header className="text-center">
          <div className="mb-4">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome back, {session?.user?.name ?? 'Team'}!</h1>
            <p className="text-lg text-gray-600">Here's what's happening with your shop today</p>
          </div>
          <div className="flex justify-center">
            <div className="h-1 w-24 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
          </div>
        </header>

        {/* Stats Grid Section */}
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Active Products', value: productCount, iconColor: 'blue', iconPath: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4', bgGradient: 'from-blue-500 to-blue-600' },
            { label: 'Total Sales', value: `Tsh ${salesTotal.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, iconColor: 'emerald', iconPath: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', bgGradient: 'from-emerald-500 to-emerald-600' },
            { label: 'Sales Today', value: salesToday, iconColor: 'orange', iconPath: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', bgGradient: 'from-orange-500 to-orange-600' },
            { label: 'Team Members', value: userCount, iconColor: 'purple', iconPath: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', bgGradient: 'from-purple-500 to-purple-600' }
          ].map((stat, index) => (
            <div
              key={stat.label}
              className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white to-gray-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className={`rounded-xl bg-gradient-to-br ${stat.bgGradient} p-3 shadow-lg`}>
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.iconPath} />
                    </svg>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{stat.label}</p>
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="h-1 w-full bg-gray-200 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${stat.bgGradient} rounded-full transition-all duration-1000`} style={{ width: '100%' }}></div>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Quick Actions Section */}
        <section className="grid gap-6 md:grid-cols-3">
          {[
            { href: '/pos', label: 'Point of Sale', desc: 'Process sales quickly and efficiently', iconColor: 'indigo', iconPath: 'M3 7h2l.4 2M7 13h10l3-8H5.4M7 13l-1.5 7h13l-1.5-7M7 13h10m-8 4a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2z', bgGradient: 'from-indigo-500 to-indigo-600' },
            { href: '/products', label: 'Product Management', desc: 'Manage your inventory and products', iconColor: 'emerald', iconPath: 'M20 7l-3-4-2.7 4a2 2 0 0 0-1.8 1.5H9.5a2 2 0 0 0-1.8-1.5L5 7l-3 4a2 2 0 0 0 1.5 3h13a2 2 0 0 0 1.5-3z', bgGradient: 'from-emerald-500 to-emerald-600' },
            { href: '/reports', label: 'Analytics & Reports', desc: 'View detailed sales analytics', iconColor: 'orange', iconPath: 'M9 19v-6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2zm0 0V9a2 2 0 0 0 2-2h2a2 2 0 0 1 2 2v10m-6 0a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2m0 0V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z', bgGradient: 'from-orange-500 to-orange-600' }
          ].map((action, index) => (
            <Link
              key={action.label}
              href={action.href}
              className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white to-gray-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-transparent to-white/20 rounded-full -translate-y-16 translate-x-16 group-hover:scale-150 transition-transform duration-700"></div>
              <div className="relative z-10">
                <div className="flex items-start gap-4">
                  <div className={`rounded-xl bg-gradient-to-br ${action.bgGradient} p-3 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={action.iconPath} />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-lg mb-1 group-hover:text-gray-700 transition-colors">{action.label}</h3>
                    <p className="text-sm text-gray-600 group-hover:text-gray-500 transition-colors">{action.desc}</p>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <div className="text-xs text-gray-400 group-hover:text-gray-600 transition-colors font-medium">
                    Click to access →
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </section>

        {/* Recent Activity Placeholder */}
        <section className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">System initialized successfully</p>
                <p className="text-xs text-gray-500">Just now</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Dashboard loaded</p>
                <p className="text-xs text-gray-500">Just now</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
