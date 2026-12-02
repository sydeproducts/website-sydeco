import { PrismaClient } from '@prisma/client';
import { featuredProducts } from '../src/data/products';
import { commercePlans } from '../src/data/commerce-plans';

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

  console.log('Seeding explicitly configured product plans...');
  for (const plan of commercePlans) {
    const product = await prisma.product.findUnique({ where: { slug: plan.productSlug } });
    if (!product) {
      throw new Error(`Cannot seed plan ${plan.code}: product ${plan.productSlug} is missing`);
    }

    await prisma.productPlan.upsert({
      where: { productId_code: { productId: product.id, code: plan.code } },
      update: {
        name: plan.name,
        purchaseType: plan.purchaseType,
        priceIdr: plan.priceIdr,
        intervalUnit: plan.intervalUnit ?? null,
        intervalCount: plan.intervalCount ?? null,
        accessDurationDays: plan.accessDurationDays ?? null,
        active: true,
      },
      create: {
        productId: product.id,
        code: plan.code,
        name: plan.name,
        purchaseType: plan.purchaseType,
        priceIdr: plan.priceIdr,
        intervalUnit: plan.intervalUnit ?? null,
        intervalCount: plan.intervalCount ?? null,
        accessDurationDays: plan.accessDurationDays ?? null,
        active: true,
      },
    });
    console.log(`  ✓ ${plan.productSlug}/${plan.code} (${plan.purchaseType}, Rp ${plan.priceIdr.toLocaleString('id-ID')})`);
  }

  // A plan that left the catalog must stop being purchasable, otherwise an old
  // price stays live in the database and checkout keeps accepting it.
  const retired = await prisma.productPlan.updateMany({
    where: {
      active: true,
      NOT: {
        OR: commercePlans.map((plan) => ({
          code: plan.code,
          product: { slug: plan.productSlug },
        })),
      },
    },
    data: { active: false },
  });
  console.log(`  – retired ${retired.count} plan(s) no longer in the catalog`);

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
