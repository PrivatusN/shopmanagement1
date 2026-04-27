import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser, requireRole, jsonResponse, badRequest } from '@/lib/server'

export async function GET(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user

  const url = new URL(req.url)
  const productId = url.searchParams.get('productId')

  const where: any = {}
  if (productId) where.productId = productId

  const logs = await prisma.inventoryLog.findMany({
    where,
    orderBy: { date: 'desc' },
    include: { product: true, employee: true },
  })

  return jsonResponse(logs)
}

export async function POST(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  requireRole(user, ['ADMIN', 'MANAGER'])

  const body = await req.json()
  const { productId, change, action, reason } = body
  if (!productId || change == null || !action) return badRequest('Missing fields')

  const delta = Number(change)
  const product = await prisma.product.update({
    where: { id: productId },
    data: { quantity: { increment: delta } },
  })

  const log = await prisma.inventoryLog.create({
    data: {
      productId,
      change: delta,
      action,
      reason: reason || null,
      employeeId: user.id,
    },
  })

  return jsonResponse({ product, log }, 201)
}
