const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  try {
    const result = await prisma.\$executeRaw`UPDATE "User" SET role = 'ADMIN' WHERE email = 'dr.george@stepone.com'`
    console.log('Updated Dr. George to ADMIN, rows affected:', result)
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.\$disconnect()
  }
}

main()