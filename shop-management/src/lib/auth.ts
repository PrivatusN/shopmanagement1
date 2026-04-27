import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export async function getCurrentUser() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) return null

  return {
    id: session.user.id,
    username: session.user.name,
    role: session.user.role as string,
  }
}
