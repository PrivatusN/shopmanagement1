'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

type Category = { id: string; name: string }

type Product = {
  id: string
  name: string
  price: number
  quantity: number
  barcode?: string | null
  active: boolean
  categoryId: string
  category: Category
}

type FormState = {
  id?: string
  name: string
  price: string
  quantity: string
  barcode: string
  categoryId: string
  active: boolean
}

const emptyForm: FormState = {
  name: '',
  price: '',
  quantity: '',
  barcode: '',
  categoryId: '',
  active: true,
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [loading, setLoading] = useState(false)

  const loadCategories = useCallback(async () => {
    const res = await fetch('/api/protected/categories')
    const data = await res.json()
    setCategories(data)
  }, [])

  const loadProducts = useCallback(async () => {
    const url = new URL('/api/protected/products', window.location.origin)
    url.searchParams.set('q', search)
    const res = await fetch(url.toString())
    const data = await res.json()
    setProducts(data)
  }, [search])

  useEffect(() => {
    loadCategories()
    loadProducts()
  }, [loadCategories, loadProducts])

  useEffect(() => {
    const timeout = setTimeout(() => loadProducts(), 350)
    return () => clearTimeout(timeout)
  }, [loadProducts])

  const openCreate = () => {
    setForm(emptyForm)
    setShowForm(true)
  }

  const openEdit = (product: Product) => {
    setForm({
      id: product.id,
      name: product.name,
      price: product.price.toString(),
      quantity: product.quantity.toString(),
      barcode: product.barcode || '',
      categoryId: product.categoryId,
      active: product.active,
    })
    setShowForm(true)
  }

  const save = async () => {
    if (!form.name || !form.categoryId) {
      toast.error('Name and category are required')
      return
    }
    setLoading(true)
    try {
      const endpoint = '/api/protected/products'
      const method = form.id ? 'PUT' : 'POST'
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          quantity: Number(form.quantity),
        }),
      })
      if (!res.ok) {
        try {
          const err = await res.json()
          toast.error(err?.error ?? 'Failed')
        } catch {
          toast.error('Failed')
        }
        return
      }
      toast.success('Saved')
      setShowForm(false)
      loadProducts()
    } finally {
      setLoading(false)
    }
  }

  const deactivate = async (id: string) => {
    const res = await fetch(`/api/protected/products?id=${id}`, { method: 'DELETE' })
    if (!res.ok) {
      try {
        const err = await res.json()
        toast.error(err?.error ?? 'Failed')
      } catch {
        toast.error('Failed')
      }
      return
    }
    toast.success('Product deactivated')
    loadProducts()
  }

  const activeProducts = products.filter((p) => p.active)
  const inactiveProducts = products.filter((p) => !p.active)

  return (
    <div>
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
          <p className="text-sm text-gray-600">Add and manage products in your inventory.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCreate}
            className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Add product
          </button>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="rounded border px-3 py-2 text-sm"
          />
        </div>
      </header>

      <div className="mt-6 space-y-6">
        <Section title="Active products" subtitle="Click a row to edit." items={activeProducts} onRowClick={openEdit} onDeactivate={deactivate} />
        {inactiveProducts.length > 0 && (
          <Section title="Inactive products" items={inactiveProducts} onRowClick={openEdit} onDeactivate={deactivate} />
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded bg-white p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-gray-900">
              {form.id ? 'Edit product' : 'New product'}
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded border px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Price</label>
                  <input
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    type="number"
                    step="0.01"
                    className="mt-1 w-full rounded border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <input
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    type="number"
                    className="mt-1 w-full rounded border px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Barcode</label>
                <input
                  value={form.barcode}
                  onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                  className="mt-1 w-full rounded border px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="mt-1 w-full rounded border px-3 py-2"
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              {form.id && (
                <div className="flex items-center gap-2">
                  <input
                    id="active"
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <label htmlFor="active" className="text-sm text-gray-700">
                    Active
                  </label>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                disabled={loading}
                className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {loading ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Section({
  title,
  subtitle,
  items,
  onRowClick,
  onDeactivate,
}: {
  title: string
  subtitle?: string
  items: Product[]
  onRowClick: (product: Product) => void
  onDeactivate: (id: string) => void
}) {
  return (
    <div className="rounded border bg-white p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        <div className="text-sm text-gray-500">{items.length} items</div>
      </div>

      <div className="mt-4">
        {items.length === 0 ? (
          <p className="text-sm text-gray-500">No products found.</p>
        ) : (
          <div className="space-y-2">
            {items.map((product) => (
              <div
                key={product.id}
                onClick={() => onRowClick(product)}
                className="flex cursor-pointer items-center justify-between rounded border p-3 hover:bg-gray-50"
              >
                <div>
                  <p className="font-medium text-gray-900">{product.name}</p>
                  <p className="text-sm text-gray-500">TSH {product.price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeactivate(product.id)
                  }}
                  className="rounded bg-red-500 px-3 py-1 text-sm font-semibold text-white hover:bg-red-600"
                >
                  Deactivate
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
