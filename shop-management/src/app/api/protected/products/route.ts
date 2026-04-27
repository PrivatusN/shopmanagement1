import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser, requireRole, jsonResponse, badRequest } from '@/lib/server'

export async function GET(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user

  const url = new URL(req.url)
  const search = url.searchParams.get('q') ?? ''
  const includeInactive = url.searchParams.get('includeInactive') === 'true'

  const products = await prisma.product.findMany({
    where: {
      AND: [
        {
          OR: [
            { name: { contains: search } },
            { barcode: { contains: search } },
          ],
        },
        includeInactive
          ? {}
          : {
              active: true,
            },
      ],
    },
    include: { category: true },
    orderBy: { updatedAt: 'desc' },
  })

  return jsonResponse(products)
}

export async function POST(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  requireRole(user, ['ADMIN', 'MANAGER'])

  const body = await req.json()
  const { name, categoryId, price, quantity, barcode, image } = body

  if (!name || !categoryId || price == null || quantity == null) {
    return badRequest('Missing required fields')
  }

  const product = await prisma.product.create({
    data: {
      name,
      categoryId,
      price: Number(price),
      quantity: Number(quantity),
      barcode: barcode || null,
      image: image || null,
    },
  })

  return jsonResponse(product, 201)
}

export async function PUT(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  requireRole(user, ['ADMIN', 'MANAGER'])

  const body = await req.json()
  const { id, name, categoryId, price, quantity, barcode, image, active } = body

  if (!id) {
    return badRequest('Missing product id')
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      name,
      categoryId,
      price: price != null ? Number(price) : undefined,
      quantity: quantity != null ? Number(quantity) : undefined,
      barcode: barcode ?? undefined,
      image: image ?? undefined,
      active: active ?? undefined,
    },
  })

  return jsonResponse(product)
}

export async function DELETE(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  requireRole(user, ['ADMIN'])

  const url = new URL(req.url)
  const id = url.searchParams.get('id')
  if (!id) {
    return badRequest('Missing product id')
  }

  const product = await prisma.product.update({
    where: { id },
    data: { active: false },
  })

  return jsonResponse(product)
}
