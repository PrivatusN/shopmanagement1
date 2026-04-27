import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser, requireRole, jsonResponse, badRequest } from '@/lib/server'

export async function GET(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user

  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })
  return jsonResponse(categories)
}

export async function POST(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  requireRole(user, ['ADMIN', 'MANAGER'])

  const body = await req.json()
  const { name, description } = body
  if (!name) return badRequest('Name is required')

  const category = await prisma.category.create({
    data: { name, description: description || null },
  })
  return jsonResponse(category, 201)
}

export async function PUT(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  requireRole(user, ['ADMIN', 'MANAGER'])

  const body = await req.json()
  const { id, name, description } = body
  if (!id) return badRequest('Category id required')

  const category = await prisma.category.update({
    where: { id },
    data: { name, description: description ?? undefined },
  })
  return jsonResponse(category)
}

export async function DELETE(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  requireRole(user, ['ADMIN'])

  const url = new URL(req.url)
  const id = url.searchParams.get('id')
  if (!id) return badRequest('Category id required')

  // Soft delete: remove all products? For now just delete.
  await prisma.category.delete({ where: { id } })
  return jsonResponse({ success: true })
}
