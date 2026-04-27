import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { requireUser, requireRole, jsonResponse, badRequest } from '@/lib/server'

export async function GET(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  try {
    requireRole(user, ['ADMIN', 'MANAGER'])
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return jsonResponse(users)
}

export async function POST(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  try {
    requireRole(user, ['ADMIN'])
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { username, password, role } = body
  if (!username || !password || !role) return badRequest('Missing required fields')

  const hashed = await bcrypt.hash(password, 10)
  const created = await prisma.user.create({
    data: {
      username,
      password: hashed,
      role,
    },
  })

  return jsonResponse(created, 201)
}

export async function PUT(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  try {
    requireRole(user, ['ADMIN'])
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { id, username, password, role, active } = body
  if (!id) return badRequest('User id required')

  const data: any = {}
  if (username) data.username = username
  if (password) data.password = await bcrypt.hash(password, 10)
  if (role) data.role = role
  if (active !== undefined) data.active = active

  const updated = await prisma.user.update({
    where: { id },
    data,
  })
  return jsonResponse(updated)
}

export async function DELETE(req: NextRequest) {
  const user = await requireUser(req)
  if (!('id' in user)) return user
  try {
    requireRole(user, ['ADMIN'])
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const url = new URL(req.url)
  const id = url.searchParams.get('id')
  if (!id) return badRequest('User id required')

  const updated = await prisma.user.update({
    where: { id },
    data: { active: false },
  })
  return jsonResponse(updated)
}
