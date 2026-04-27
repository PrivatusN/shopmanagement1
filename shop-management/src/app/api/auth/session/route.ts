import { getServerSession } from 'next-auth'
import { authOptions } from '../[...nextauth]/route'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  return NextResponse.json(session)
}

