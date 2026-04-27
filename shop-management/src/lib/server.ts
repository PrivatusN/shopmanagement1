import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export type Role = 'ADMIN' | 'MANAGER' | 'CASHIER'

export async function requireUser(req: NextRequest) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return session.user as { id: string; role: Role; name?: string }
}

export function requireRole(user: { role: string }, allowed: Role[]) {
  if (!allowed.includes(user.role as Role)) {
    throw new Error('Forbidden')
  }
}

export function jsonResponse(data: unknown, status = 200) {
  return NextResponse.json(data, { status })
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 })
}
