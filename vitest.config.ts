import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    clearMocks: true,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: [
        'src/lib/auth-routing.ts',
        'src/lib/env-schema.ts',
        'src/lib/mailer.ts',
        'src/lib/order-events.ts',
        'src/lib/xendit.ts',
        'src/app/api/checkout/route.ts',
        'src/app/api/payments/webhook/route.ts',
      ],
      thresholds: { lines: 60, functions: 60, branches: 50 },
    },
  },
});
