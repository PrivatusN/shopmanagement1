'use client'

import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

type Product = {
  id: string
  name: string
  quantity: number
}

type Log = {
  id: string
  change: number
  action: string
  reason?: string | null
  date: string
  product: { id: string; name: string }
  employee: { id: string; username: string }
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [logs, setLogs] = useState<Log[]>([])
  const [selectedProduct, setSelectedProduct] = useState<string>('')
  const [change, setChange] = useState('')
  const [action, setAction] = useState('ADD')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadProducts()
    loadLogs()
  }, [])

  const loadProducts = async () => {
    const res = await fetch('/api/protected/products')
    const data = await res.json()
    setProducts(data)
  }

  const loadLogs = async () => {
    const res = await fetch('/api/protected/inventory')
    const data = await res.json()
    setLogs(data)
  }

  const submit = async () => {
    if (!selectedProduct || !change) {
      toast.error('Select a product and specify the quantity change')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/protected/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct,
          change: Number(change),
          action,
          reason,
        }),
      })
      if (!res.ok) {
        try {
          const err = await res.json()
          toast.error(err?.error || 'Failed')
        } catch {
          toast.error('Failed')
        }
        return
      }
      toast.success('Inventory updated')
      setChange('')
      setReason('')
      loadProducts()
      loadLogs()
    } finally {
      setLoading(false)
    }
  }

  const lowStock = useMemo(() => products.filter((p) => p.quantity <= 5), [products])

  return (
    <div>
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Inventory</h1>
          <p className="text-sm text-gray-600">Adjust stock levels and review inventory changes.</p>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded border bg-white p-4">
          <h2 className="text-lg font-semibold text-gray-900">Adjust stock</h2>
          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Product</label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="mt-1 w-full rounded border px-3 py-2"
              >
                <option value="">Select a product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} (stock: {product.quantity})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Change</label>
              <input
                value={change}
                onChange={(e) => setChange(e.target.value)}
                type="number"
                className="mt-1 w-full rounded border px-3 py-2"
                placeholder="e.g. 10 or -5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Action</label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="mt-1 w-full rounded border px-3 py-2"
              >
                <option value="ADD">Add stock</option>
                <option value="SUBTRACT">Subtract stock</option>
                <option value="SALE">Sale</option>
                <option value="REFUND">Refund</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Reason (optional)</label>
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </div>
            <button
              type="button"
              onClick={submit}
              disabled={loading}
              className="w-full rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {loading ? 'Updating…' : 'Update inventory'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="rounded border bg-white p-4">
            <h2 className="text-lg font-semibold text-gray-900">Low stock alerts</h2>
            {lowStock.length === 0 ? (
              <p className="mt-2 text-sm text-gray-500">No low-stock items.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm text-gray-700">
                {lowStock.map((product) => (
                  <li key={product.id}>
                    {product.name}: {product.quantity} left
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded border bg-white p-4">
            <h2 className="text-lg font-semibold text-gray-900">Inventory history</h2>
            {logs.length === 0 ? (
              <p className="mt-2 text-sm text-gray-500">No inventory logs yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {logs.slice(0, 10).map((log) => (
                  <div key={log.id} className="flex items-start justify-between rounded border p-2">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{log.product.name}</p>
                      <p className="text-xs text-gray-500">
                        {log.action} {log.change > 0 ? '+' : ''}{log.change} • {log.reason || 'No reason'}
                      </p>
                      <p className="text-xs text-gray-500">By {log.employee.username}</p>
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      {new Date(log.date).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
