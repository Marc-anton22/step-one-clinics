const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const result = await prisma.$executeRaw`UPDATE "User" SET role = 'ADMIN' WHERE email = 'dr.george@stepone.com'`
  console.log('Updated Dr. George to ADMIN, rows:', result)
  await prisma.$disconnect()
}

main().catch(console.error)