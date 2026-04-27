"use client"

import { useSession } from "next-auth/react"
import { useState, useEffect } from "react"
import { ReceiptSettings, getReceiptSettings } from "@/lib/receiptSettings"
import { useTheme } from 'next-themes'

export default function SettingsPage() {
  const { data: session } = useSession()
  const [settings, setSettings] = useState<ReceiptSettings>({
    currency_symbol: "TSH",
    shop_name: "SHOP MANAGEMENT",
    receipt_header: "",
    receipt_footer: "Thank you for your business!",
    tax_rate: 0,
    receipt_logo: "/window.svg",
    darkMode: false
  })
  const { theme, setTheme } = useTheme()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (session?.user?.role !== "ADMIN") return

    const fetchSettings = async () => {
      try {
        setLoading(true)
        const data = await getReceiptSettings()
        setSettings(data)
      } catch (err) {
        setError("Failed to load settings")
      } finally {
        setLoading(false)
      }
    }

    fetchSettings()
  }, [session?.user?.role])

  if (session?.user?.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 text-center bg-gray-50">
        <div className="max-w-md text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Admin Access Required</h1>
          <p className="text-gray-600">Settings are only available to administrators.</p>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const res = await fetch("/api/protected/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      })

      if (!res.ok) {
        throw new Error("Failed to save settings")
      }

      // Clear cache and refetch
      ;(window as any).cachedSettings = null
      const updated = await getReceiptSettings()
      setSettings(updated)
      if (updated.darkMode !== settings.darkMode) {
        setTheme(updated.darkMode ? 'dark' : 'light')
      }
      alert("Settings saved successfully!")
    } catch (err) {
      setError("Failed to save settings. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
        <div className="text-lg text-gray-600">Loading settings...</div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Store Settings</h1>
        <p className="text-xl text-gray-600">Configure your shop details and receipt preferences</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">Shop Name</label>
          <input
            type="text"
            value={settings.shop_name}
            onChange={(e) => setSettings({ ...settings, shop_name: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">Currency Symbol</label>
            <input
              type="text"
              value={settings.currency_symbol}
              onChange={(e) => setSettings({ ...settings, currency_symbol: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g. TSH, $"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">Tax Rate (%)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={settings.tax_rate}
              onChange={(e) => setSettings({ ...settings, tax_rate: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">Receipt Header</label>
          <textarea
            rows={3}
            value={settings.receipt_header}
            onChange={(e) => setSettings({ ...settings, receipt_header: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-vertical"
            placeholder="e.g. Welcome to our store!"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">Receipt Footer</label>
          <textarea
            rows={3}
            value={settings.receipt_footer}
            onChange={(e) => setSettings({ ...settings, receipt_footer: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-vertical"
            placeholder="Thank you for your business!"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">Receipt Logo URL</label>
          <input
            type="url"
            value={settings.receipt_logo}
            onChange={(e) => setSettings({ ...settings, receipt_logo: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="e.g. /logo.png or https://example.com/logo.png"
          />
        </div>

        <div>
          <label className="flex items-center gap-3 text-sm font-semibold text-gray-900 mb-2">
            <input
              type="checkbox"
              checked={settings.darkMode}
              onChange={(e) => setSettings({ ...settings, darkMode: e.target.checked })}
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
            Dark Mode (App Theme)
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-indigo-600 text-white py-4 px-6 rounded-xl text-lg font-semibold hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>

      <div className="mt-8 p-6 bg-indigo-50 rounded-xl border border-indigo-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Preview</h3>
        <div className="text-sm text-gray-700 bg-white p-4 rounded-lg border max-w-sm mx-auto">
          <div className="font-bold text-lg mb-1">{settings.shop_name}</div>
          {settings.receipt_header && <div className="mb-4 text-sm">{settings.receipt_header}</div>}
          <div className="space-y-1 mb-4">
            <div>Item ×2 <span className="float-right">{settings.currency_symbol} 10,000</span></div>
            <div className="pt-2 border-t border-gray-200">
              <div>Tax ({settings.tax_rate.toFixed(1)}%): <span className="float-right">{settings.currency_symbol} 1,000</span></div>
              <div className="font-bold text-lg pt-1">Total: <span className="float-right">{settings.currency_symbol} 11,000</span></div>
            </div>
          </div>
          {settings.receipt_footer && <div className="text-xs text-gray-500 mb-2">{settings.receipt_footer}</div>}
        </div>
      </div>
    </div>
  )
}

