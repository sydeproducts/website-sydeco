import { PrismaClient } from '@prisma/client';
import { featuredProducts } from '../src/data/products';
import { commercePlans, getDefaultCheckoutPlan } from '../src/data/commerce-plans';

const prisma = new PrismaClient();

async function main() {
  if (commercePlans.length === 0) {
    throw new Error('commercePlans must not be empty');
  }

  await prisma.$transaction(
    async (tx) => {
      console.log('Seeding products...');

      for (const p of featuredProducts) {
        const priceIdr = getDefaultCheckoutPlan(p.slug)?.priceIdr ?? 0;
        const active = commercePlans.some((plan) => plan.productSlug === p.slug);

        await tx.product.upsert({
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

      const retiredProducts = await tx.product.updateMany({
        where: {
          active: true,
          slug: { notIn: featuredProducts.map((p) => p.slug) },
        },
        data: { active: false },
      });
      if (retiredProducts.count > 0) {
        console.log(`  – retired ${retiredProducts.count} product(s) no longer in the catalog`);
      }

      console.log('Seeding explicitly configured product plans...');
      for (const plan of commercePlans) {
        const product = await tx.product.findUnique({ where: { slug: plan.productSlug } });
        if (!product) {
          throw new Error(`Cannot seed plan ${plan.code}: product ${plan.productSlug} is missing`);
        }

        await tx.productPlan.upsert({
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
      const retired = await tx.productPlan.updateMany({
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
    },
    { timeout: 30_000 },
  );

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
