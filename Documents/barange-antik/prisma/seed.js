// prisma/seed.js
const prisma = require('../lib/prisma');

async function main() {
  await prisma.category.createMany({
    data: [
      { name: 'Mebel' },
      { name: 'Keramik' },
      { name: 'Lukisan' },
      { name: 'Logam' },
    ],
    skipDuplicates: true,
  });
  console.log('✅ Kategori berhasil di-seed');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());