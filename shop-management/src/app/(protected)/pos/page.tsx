'use client'

import Image from "next/image"
import { useEffect, useMemo, useState, useRef } from "react"
import { useDebouncedCallback } from "use-debounce"
import BarcodeScannerComponent from "react-qr-barcode-scanner"
import toast from "react-hot-toast"
import type { ReceiptSettings } from "@/lib/receiptSettings"
import { getReceiptSettings, formatReceiptCurrency } from "@/lib/receiptSettings"

type Product = {
  id: string
  name: string
  barcode?: string | null
  price: number
  quantity: number
}

type CartItem = {
  product: Product
  quantity: number
}

export default function POSPage() {
  const [search, setSearch] = useState("")
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [scanning, setScanning] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("CASH")
  const [loading, setLoading] = useState(false)
  const [currentSale, setCurrentSale] = useState<{
    id: string
    date: string
    items: CartItem[]
    total: number
    paymentMethod: string
  } | null>(null)
  const receiptRef = useRef<HTMLDivElement>(null)

  const [receiptSettings, setReceiptSettings] = useState<ReceiptSettings>({
    currency_symbol: 'TSH',
    shop_name: 'SHOP MANAGEMENT',
    receipt_header: '',
    receipt_footer: 'Thank you for your business!',
    tax_rate: 0,
    receipt_logo: '',
    darkMode: false
  })

  const formatCurrency = (amount: number) => formatReceiptCurrency(amount, receiptSettings)

  useEffect(() => {
    getReceiptSettings()
      .then(setReceiptSettings)
      .catch(() => {
        // keep defaults
      })
  }, [])

  const fetchProducts = async (query: string) => {
    const url = new URL("/api/protected/products", window.location.origin)
    url.searchParams.set("q", query)
    const res = await fetch(url.toString())
    const data = await res.json()
    setProducts(data)
  }

  const debouncedSearch = useDebouncedCallback((value: string) => {
    fetchProducts(value)
  }, 300)

  useEffect(() => {
    debouncedSearch(search)
  }, [search, debouncedSearch])

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id)
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(i.quantity + 1, product.quantity) }
            : i
        )
      }
      return [...prev, { product, quantity: 1 }]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId))
  }

  const updateQuantity = (productId: string, qty: number) => {
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity: Math.max(1, qty) } : i
      )
    )
  }

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  )

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error("Cart is empty")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/protected/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            price: item.product.price,
          })),
          paymentMethod,
        }),
      })

      if (!res.ok) {
        try {
          const error = await res.json()
          toast.error(error?.error || "Failed to create sale")
        } catch {
          toast.error("Failed to create sale")
        }
        return
      }

      const sale = await res.json()
      toast.success("Sale recorded. Ready to print!")
      setCurrentSale({
        id: sale.id,
        date: new Date().toLocaleString(),
        items: [...cart],
        total,
        paymentMethod,
      })
      setCart([])
    } finally {
      setLoading(false)
    }
  }

  const handleScan = (result: any) => {
    if (!result) return
    const code = result.text
    setSearch(code)
    setScanning(false)
  }

  const printReceipt = () => {
    window.print()
  }

  return (
    <div>
      <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Point of Sale</h1>
          <p className="text-sm text-gray-600">Scan barcodes or search products to build a cart.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setScanning((prev) => !prev)}
            className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            {scanning ? "Stop scanning" : "Scan barcode"}
          </button>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="rounded border p-2 text-sm"
            aria-label="Payment method"
          >
            <option value="CASH">Cash</option>
            <option value="MOBILE">Mobile Money</option>
            <option value="CARD">Card</option>
          </select>
        </div>
      </header>

      {scanning && (
        <div className="mt-4 border rounded bg-white p-4">
          <p className="mb-2 text-sm text-gray-600">Point your camera at a barcode.</p>
          <BarcodeScannerComponent
            onUpdate={(err, result) => {
              if (result) handleScan(result)
              if (err) console.error(err)
            }}
            facingMode="environment"
          />
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <div className="flex items-center gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name or barcode..."
              className="w-full rounded border px-3 py-2"
            />
          </div>

          <div className="mt-4 space-y-2">
            {products.length === 0 ? (
              <p className="text-sm text-gray-500">No products found.</p>
            ) : (
              products.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between rounded border bg-white p-3"
                >
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-500">
                      {formatCurrency(product.price)} • {product.quantity} in stock
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    className="rounded bg-indigo-600 px-3 py-1 text-sm font-semibold text-white hover:bg-indigo-500"
                    disabled={product.quantity === 0}
                  >
                    {product.quantity === 0 ? "Out of stock" : "Add"}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded border bg-white p-4">
            <h2 className="text-lg font-semibold text-gray-900">Cart</h2>
            {cart.length === 0 ? (
              <p className="mt-2 text-sm text-gray-500">Cart is empty.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="font-medium text-gray-900">{item.product.name}</p>
                      <p className="text-sm text-gray-500">
                          {formatCurrency(item.product.price)} × {item.quantity} = {formatCurrency(item.product.price * item.quantity)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max={item.product.quantity.toString()}
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.product.id, Number(e.target.value))}
                        className="w-16 rounded border px-2 py-1 text-sm"
                        aria-label={`Quantity for ${item.product.name}`}
                      />
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-sm text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}

                <div className="mt-4 flex items-center justify-between border-t pt-3">
                  <p className="font-semibold text-gray-900">Total</p>
                  <span className="text-2xl font-bold text-indigo-600">{formatCurrency(total)}</span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={loading}
                  className="mt-3 w-full rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 shadow-lg"
                >
                  {loading ? "Processing..." : "Complete Sale"}
                </button>
              </div>
            )}
          </div>

          {currentSale && (
            <div className="rounded border bg-green-50 p-4 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Receipt Ready - Sale #{currentSale.id}</h3>
              <div ref={receiptRef} className="receipt bg-white p-6 rounded-lg shadow print:absolute print:left-0 print:top-0 print:w-full print:shadow-none">
                <div className="text-center mb-6">
                  {receiptSettings.receipt_logo && (
                    <div className="mx-auto mb-4 h-16 w-16 opacity-80">
                      <Image
                        src={receiptSettings.receipt_logo}
                        alt="Receipt Logo"
                        width={64}
                        height={64}
                        className="object-contain"
                        unoptimized
                      />
                    </div>
                  )}
                  <h2 className="text-3xl font-bold mb-2 tracking-wide">
                    {receiptSettings.shop_name || 'SHOP MANAGEMENT'}
                  </h2>
                  {receiptSettings.receipt_header ? (
                    <p className="text-sm text-gray-600 mb-2 whitespace-pre-wrap">
                      {receiptSettings.receipt_header}
                    </p>
                  ) : null}
                  <p className="text-sm text-gray-600 mb-1 uppercase tracking-wide">Receipt</p>
                  <p className="text-sm font-mono mb-1">Sale ID: {currentSale.id}</p>
                  <p className="text-sm">Date: {currentSale.date}</p>
                </div>
                <table className="w-full mb-6 border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-300">
                      <th className="text-left py-3 font-semibold text-sm uppercase tracking-wide">Item</th>
                      <th className="text-right py-3 font-semibold text-sm uppercase tracking-wide">Qty</th>
                      <th className="text-right py-3 font-semibold text-sm uppercase tracking-wide">Price</th>
                      <th className="text-right py-3 font-semibold text-sm uppercase tracking-wide">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentSale.items.map((item) => (
                      <tr key={item.product.id} className="border-b">
                        <td className="py-3 text-sm">{item.product.name}</td>
                        <td className="text-right py-3 text-sm font-medium">{item.quantity}</td>
                        <td className="text-right py-3 text-sm">{formatCurrency(item.product.price)}</td>
                        <td className="text-right py-3 text-sm font-semibold">{formatCurrency(item.product.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between py-2 border-t">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-2xl font-bold text-indigo-600">{formatCurrency(currentSale.total)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="font-semibold">Payment Method:</span>
                    <span className="font-semibold uppercase">{currentSale.paymentMethod}</span>
                  </div>
                </div>

                <div className="text-center border-t pt-6 pb-4">
                  {receiptSettings.receipt_footer ? (
                    <p className="text-sm text-gray-600 mb-4 italic">
                      {receiptSettings.receipt_footer}
                    </p>
                  ) : null}
                  <p className="text-xs mb-4 tracking-wide">Powered by Shop Management POS</p>
                </div>
              </div>
              <style jsx global>{`
                @media print {
                  body * { visibility: hidden !important; }
                  .receipt, .receipt * { visibility: visible !important; }
                  .receipt {
                    position: absolute !important;
                    left: 0 !important;
                    top: 0 !important;
                    width: 100% !important;
                    margin: 0 !important;
                    box-shadow: none !important;
                    page-break-inside: avoid;
                  }
                }
              `}</style>
              <div className="mt-6 flex gap-2 print:hidden">
                <button
                  onClick={printReceipt}
                  className="flex-1 rounded-lg bg-green-600 px-6 py-3 text-lg font-semibold text-white hover:bg-green-500 shadow-lg transition-all"
                >
                  🖨️ Print Receipt (PDF)
                </button>
                <button
                  onClick={() => setCurrentSale(null)}
                  className="px-6 py-3 rounded-lg bg-gray-300 text-gray-900 font-semibold hover:bg-gray-400 transition-all shadow"
                >
                  New Sale
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

