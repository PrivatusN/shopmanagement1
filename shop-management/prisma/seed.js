const bcrypt = require('bcryptjs')
const { PrismaClient } = require('@prisma/client')

process.env.DATABASE_URL = process.env.DATABASE_URL ?? 'file:./dev.db'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('admin123', 10)
  const existing = await prisma.user.findUnique({ where: { username: 'admin' } })
  if (!existing) {
    await prisma.user.create({
      data: {
        username: 'admin',
        password,
        role: 'ADMIN',
      },
    })
    console.log('Seeded admin user (username: admin, password: admin123)')
  } else {
    console.log('Admin user already exists')
  }

  const category = await prisma.category.upsert({
    where: { name: 'General' },
    update: {},
    create: {
      name: 'General',
      description: 'Default category',
    },
  })

  const existingProduct = await prisma.product.findFirst({ where: { name: 'Sample Product' } })
  if (!existingProduct) {
    await prisma.product.create({
      data: {
        name: 'Sample Product',
        price: 9.99,
        quantity: 100,
        barcode: '1234567890123',
        categoryId: category.id,
      },
    })
    console.log('Seeded sample product')
  } else {
    console.log('Sample product already exists')
  }

  // Seed default settings
  const defaultSettings = [
    { key: 'currency_symbol', value: 'TSH' },
    { key: 'shop_name', value: 'SHOP MANAGEMENT' },
    { key: 'receipt_header', value: '' },
    { key: 'receipt_footer', value: 'Thank you for your business!' },
    { key: 'receipt_logo', value: '/window.svg' },
    { key: 'tax_rate', value: '0' }
  ]

  for (const setting of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting
    })
  }
  console.log('Seeded default receipt settings')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

