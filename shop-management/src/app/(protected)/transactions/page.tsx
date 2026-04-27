'use client'

/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useMemo, useState } from 'react'

type SaleItem = {
  id: string
  product: { name: string }
  quantity: number
  price: number
}

type Sale = {
  id: string
  total: number
  paymentMethod: string
  date: string
  employee: { username: string }
  saleItems: SaleItem[]
}

export default function TransactionsPage() {
  const [sales, setSales] = useState<Sale[]>([])
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [employeeId, setEmployeeId] = useState('')

  const fetchSales = useCallback(
    async ({ start, end, employeeId }: { start?: string; end?: string; employeeId?: string }) => {
      const url = new URL('/api/protected/sales', window.location.origin)
      if (start) url.searchParams.set('start', start)
      if (end) url.searchParams.set('end', end)
      if (employeeId) url.searchParams.set('employeeId', employeeId)
      const res = await fetch(url.toString())
      const data = await res.json()
      setSales(data)
    },
    []
  )

  const load = useCallback(async () => {
    await fetchSales({ start, end, employeeId })
  }, [start, end, employeeId, fetchSales])

  useEffect(() => {
    void fetchSales({ start: '', end: '', employeeId: '' })
  }, [fetchSales])

  const totalSales = useMemo(() => sales.reduce((sum, s) => sum + s.total, 0), [sales])
  const formatNumber = (value: number) => new Intl.NumberFormat('en-US').format(Math.round(value))

  return (
    <div>
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Transaction history</h1>
          <p className="text-sm text-gray-600">Review completed sales and filter by date or employee.</p>
        </div>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded border bg-white p-4">
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Start date</label>
              <input
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">End date</label>
              <input
                type="date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Employee ID</label>
              <input
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </div>
            <button
              type="button"
              onClick={load}
              className="w-full rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Apply filters
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 rounded border bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Sales ({sales.length})</h2>
            <div className="text-sm font-medium text-gray-700">Total Tsh {formatNumber(totalSales)}</div>
          </div>

          {sales.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500">No transactions found.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {sales.map((sale) => (
                <details
                  key={sale.id}
                  className="rounded border p-3"
                >
                  <summary className="flex items-center justify-between cursor-pointer">
                    <div>
                      Tsh {formatNumber(sale.total)}
                      <p className="text-xs text-gray-500">
                        {new Date(sale.date).toLocaleString()} • {sale.paymentMethod}
                      </p>
                    </div>
                    <div className="text-xs text-gray-500">By {sale.employee.username}</div>
                  </summary>
                  <div className="mt-2 space-y-2">
                    {sale.saleItems.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>
                          {item.quantity}× {item.product.name}
                        </span>
                        <span className="font-medium">Tsh {formatNumber(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
