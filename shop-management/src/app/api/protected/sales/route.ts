import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser, requireRole, jsonResponse, badRequest } from '@/lib/server'

export async function GET(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user

  const url = new URL(req.url)
  const start = url.searchParams.get('start')
  const end = url.searchParams.get('end')
  const employeeId = url.searchParams.get('employeeId')

  const where: any = {}
  if (start || end) {
    where.date = {}
    if (start) where.date.gte = new Date(start)
    if (end) where.date.lte = new Date(end)
  }
  if (employeeId) where.employeeId = employeeId

  const sales = await prisma.sale.findMany({
    where,
    include: { saleItems: { include: { product: true } }, employee: true },
    orderBy: { date: 'desc' },
  })

  return jsonResponse(sales)
}

export async function POST(req: NextRequest) {
  console.log('=== SALES POST CALLED ===')
  const user = await requireUser(req)
  console.log('User:', user)
  if (!('id' in user)) return user

  const body = await req.json()
  console.log('Body:', JSON.stringify(body, null, 2))
  const { items, paymentMethod } = body
  if (!items || !Array.isArray(items) || items.length === 0) {
    console.log('Validation fail: items')
    return badRequest('Cart items required')
  }
  if (!paymentMethod) {
    console.log('Validation fail: paymentMethod')
    return badRequest('Payment method required')
  }

  try {

  const total = items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0)

  // Validate stock availability
  const stockChecks = await Promise.all(
    items.map(async (item: any) => {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      })
      if (!product || product.quantity < item.quantity) {
        throw new Error(`Insufficient stock for ${product?.name || item.productId}. Available: ${product?.quantity || 0}, Requested: ${item.quantity}`)
      }
      return product
    })
  )

  // Atomic transaction
  const sale = await prisma.$transaction(async (tx) => {
    const sale = await tx.sale.create({
      data: {
        employeeId: user.id,
        paymentMethod,
        total,
        saleItems: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: { saleItems: true },
    })

    await Promise.all(
      items.map(async (item: any) => {
        await tx.product.update({
          where: { id: item.productId },
          data: { quantity: { decrement: item.quantity } },
        })
        await tx.inventoryLog.create({
          data: {
            productId: item.productId,
            change: -item.quantity,
            action: 'SALE',
            reason: `Sale ${sale.id}`,
            employeeId: user.id,
          },
        })
      })
    )

    return sale
  })

  return jsonResponse(sale, 201)
  } catch (error: any) {
    console.error('Sale creation error:', error)
    return NextResponse.json({ error: error.message || 'Failed to complete sale order' }, { status: 400 })
  }
}
