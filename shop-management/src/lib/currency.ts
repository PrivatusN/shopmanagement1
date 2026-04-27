import { prisma } from './prisma'

export async function getCurrency(): Promise<{ symbol: string }> {
  const setting = await prisma!.setting.findUnique({ where: { key: 'currency_symbol' } })
  return {
    symbol: setting?.value || 'TSH'
  }
}


export function formatCurrency(amount: number, symbol: string = 'TSH'): string {
  return `${symbol} ${amount.toLocaleString('en-US', { minimumFractionDigits: 0 })}`
}

