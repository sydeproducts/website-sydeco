import { PrismaClient } from '@prisma/client';
import { featuredProducts } from '../src/data/products';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding products...');

  for (const p of featuredProducts) {
    const priceIdr = p.priceIdr ?? 0;
    const active = priceIdr > 0;

    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        priceIdr,
        active,
      },
      create: {
        slug: p.slug,
        name: p.name,
        priceIdr,
        active,
      },
    });

    console.log(`  ${active ? '✓' : '–'} ${p.slug} (${active ? `Rp ${priceIdr.toLocaleString('id-ID')}` : 'not purchasable'})`);
  }

  console.log('Done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
