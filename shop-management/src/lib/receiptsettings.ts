export interface ReceiptSettings {
  currency_symbol: string
  shop_name: string
  receipt_header: string
  receipt_footer: string
  tax_rate: number
  receipt_logo: string
  darkMode: boolean
}

let cachedSettings: ReceiptSettings | null = null

export async function getReceiptSettings(): Promise<ReceiptSettings> {
  if (cachedSettings) return cachedSettings as ReceiptSettings

  const res = await fetch('/api/protected/settings')
  if (!res.ok) {
    console.error('Failed to fetch receipt settings')
    return {
      currency_symbol: 'TSH',
      shop_name: 'SHOP MANAGEMENT',
      receipt_header: '',
      receipt_footer: 'Thank you for your business!',
      tax_rate: 0,
      receipt_logo: '/window.svg',
      darkMode: false
    }
  }

  const data = await res.json()
  const settings: ReceiptSettings = {
    ...data,
    darkMode: data.dark_mode === 'true'
  }
  cachedSettings = settings
  return settings
}

export function formatReceiptCurrency(amount: number, settings: ReceiptSettings): string {
  return `${settings.currency_symbol} ${Math.round(amount).toLocaleString()}`
}

export function calculateReceiptTotal(items: any[], tax_rate: number): number {
  const subtotal = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0)
  const tax = subtotal * (tax_rate / 100)
  return subtotal + tax
}

