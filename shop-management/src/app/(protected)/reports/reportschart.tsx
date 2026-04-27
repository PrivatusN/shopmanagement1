"use client"

import { format } from 'date-fns'
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export type ReportChartData = { date: string; total: number }
export type TopProduct = { name: string; quantity: number }

export default function ReportsChart({
  chartData,
  topProducts,
}: {
  chartData: ReportChartData[]
  topProducts: TopProduct[]
}) {
  const formatNumber = (value: number) => new Intl.NumberFormat('en-US').format(Math.round(value))
  const formattedData = chartData.map((data) => ({
    ...data,
    label: format(new Date(data.date), 'MMM d'),
  }))

  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Sales (last 30 days)</h2>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={formattedData} margin={{ top: 16, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#6B7280' }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tickFormatter={(value) => `TSH ${formatNumber(value as number)}`}
                tick={{ fontSize: 11, fill: '#6B7280' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => {
                  const num = typeof value === 'number' ? value : Number(value ?? 0)
                  return [`TSH ${formatNumber(num)}`, 'Revenue']
                }}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Bar dataKey="total" fill="#6366F1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Best-selling products</h2>
        <ul className="mt-4 space-y-3">
          {topProducts.map((prod, index) => {
            const pct = Math.min(100, Math.max(5, Math.round((prod.quantity / (topProducts[0]?.quantity || 1)) * 100)))
            return (
              <li key={index} className="space-y-2 rounded-xl border border-gray-100 bg-gray-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{prod.name}</span>
                  <span className="text-sm text-gray-600">{prod.quantity} sold</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
