import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

const keys = ['currency_symbol', 'shop_name', 'receipt_header', 'receipt_footer', 'tax_rate', 'receipt_logo', 'dark_mode']
  const settings = await prisma.setting.findMany({
    where: {
      key: {
        in: keys
      }
    }
  })

  const settingsMap = settings.reduce((acc, s) => {
    acc[s.key] = s.value
    return acc
  }, {} as Record<string, string>)

const result = {
    currency_symbol: settingsMap.currency_symbol || 'TSH',
    shop_name: settingsMap.shop_name || 'SHOP MANAGEMENT',
    receipt_header: settingsMap.receipt_header || '',
    receipt_footer: settingsMap.receipt_footer || 'Thank you for your business!',
    tax_rate: parseFloat(settingsMap.tax_rate || '0'),
    receipt_logo: settingsMap.receipt_logo || '/window.svg',
    dark_mode: settingsMap.dark_mode || 'false'
  }

  return NextResponse.json(result)
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const { currency_symbol, shop_name, receipt_header, receipt_footer, tax_rate, receipt_logo, darkMode } = body

    await prisma.$transaction([
      ...(currency_symbol !== undefined ? [prisma.setting.upsert({
        where: { key: 'currency_symbol' },
        update: { value: currency_symbol },
        create: { key: 'currency_symbol', value: currency_symbol }
      })] : []),
      ...(shop_name !== undefined ? [prisma.setting.upsert({
        where: { key: 'shop_name' },
        update: { value: shop_name },
        create: { key: 'shop_name', value: shop_name }
      })] : []),
      ...(receipt_header !== undefined ? [prisma.setting.upsert({
        where: { key: 'receipt_header' },
        update: { value: receipt_header },
        create: { key: 'receipt_header', value: receipt_header }
      })] : []),
      ...(receipt_footer !== undefined ? [prisma.setting.upsert({
        where: { key: 'receipt_footer' },
        update: { value: receipt_footer },
        create: { key: 'receipt_footer', value: receipt_footer }
      })] : []),
      ...(tax_rate !== undefined ? [prisma.setting.upsert({
        where: { key: 'tax_rate' },
        update: { value: tax_rate.toString() },
        create: { key: 'tax_rate', value: tax_rate.toString() }
      })] : []),
      ...(receipt_logo !== undefined ? [prisma.setting.upsert({
        where: { key: 'receipt_logo' },
        update: { value: receipt_logo },
        create: { key: 'receipt_logo', value: receipt_logo }
      })] : []),
      ...(darkMode !== undefined ? [prisma.setting.upsert({
        where: { key: 'dark_mode' },
        update: { value: darkMode.toString() },
        create: { key: 'dark_mode', value: darkMode.toString() }
      })] : [])
    ])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Settings PUT error:', error)
    return NextResponse.json({ error: 'Internal server error', details: (error as Error).message }, { status: 500 })
  }
}

