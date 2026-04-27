import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'
import ReportsChart from './ReportsChart'

export default async function ReportsPage() {
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const sales = await prisma.sale.findMany({
    where: { date: { gte: thirtyDaysAgo } },
    orderBy: { date: 'asc' },
  })

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0)
  const transactionCount = sales.length
  const averageSale = transactionCount ? totalRevenue / transactionCount : 0

  const formatNumber = (value: number) => new Intl.NumberFormat('en-US').format(Math.round(value))
  const totalRevenueFormatted = formatNumber(totalRevenue)
  const transactionCountFormatted = formatNumber(transactionCount)
  const averageSaleFormatted = formatNumber(averageSale)

  const daily = new Map<string, number>()
  for (const sale of sales) {
    const day = format(sale.date, 'yyyy-MM-dd')
    daily.set(day, (daily.get(day) ?? 0) + sale.total)
  }

  const chartData = Array.from(daily.entries()).map(([date, total]) => ({ date, total }))

  const topItems = await prisma.saleItem.groupBy({
    by: ['productId'],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: 5,
  })

  const productIds = topItems.map((item) => item.productId)
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  })

  const productById = Object.fromEntries(products.map((p) => [p.id, p]))

  const topProductsFormatted = topItems.map((item) => ({
    name: productById[item.productId]?.name ?? 'Unknown',
    quantity: item._sum!.quantity ?? 0,
  }))

  const startDate = format(thirtyDaysAgo, 'MMM d, yyyy')
  const endDate = format(new Date(), 'MMM d, yyyy')

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10">
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Reports</h1>
          <p className="text-sm text-gray-600">
            Sales and product performance at a glance.
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Showing data from <span className="font-medium text-gray-700">{startDate}</span> to{' '}
            <span className="font-medium text-gray-700">{endDate}</span>.
          </p>
        </div>
      </header>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total revenue</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">TSH {totalRevenueFormatted}</p>
          <p className="mt-1 text-sm text-gray-500">
            Across <span className="font-medium text-gray-700">{transactionCountFormatted}</span> transactions
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Transactions</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{transactionCountFormatted}</p>
          <p className="mt-1 text-sm text-gray-500">
            {transactionCount === 1 ? '1 transaction' : 'Transactions processed'}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Average sale</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">
            TSH {averageSaleFormatted}
          </p>
          <p className="mt-1 text-sm text-gray-500">Average sale amount over the last 30 days</p>
        </div>
      </section>

      <ReportsChart chartData={chartData} topProducts={topProductsFormatted} />
    </div>
  )
}

