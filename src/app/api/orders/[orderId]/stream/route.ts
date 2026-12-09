import { NextRequest } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { subscribeOrder } from '@/lib/order-events';
import { checkRateLimitDistributed } from '@/lib/security';

/**
 * Server-Sent Events stream for a single order.
 *
 * The browser opens one long-lived connection instead of polling every 3s.
 * Events are pushed the moment the Xendit webhook marks the order as paid.
 *
 * Two safety nets:
 * 1. In-process event bus (instant, same instance).
 * 2. Database re-check every 10s (covers multi-instance / serverless).
 */
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const DB_RECHECK_MS = 10_000;
const HEARTBEAT_MS = 20_000;
const MAX_STREAM_MS = process.env.NETLIFY === 'true' ? 20_000 : 15 * 60 * 1000;
const STREAM_RATE_LIMIT = { windowMs: 60_000, maxRequests: 30 };
const TERMINAL_STATUSES = new Set(['PAID', 'EXPIRED', 'FAILED', 'REFUNDED']);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response('Unauthorized', { status: 401 });
  }

  const rateLimit = await checkRateLimitDistributed(
    `stream:user:${session.user.id}`,
    STREAM_RATE_LIMIT
  );
  if (!rateLimit.success) {
    return new Response('Too many requests', {
      status: 429,
      headers: {
        'Retry-After': String(Math.max(1, Math.ceil((rateLimit.resetTime - Date.now()) / 1000))),
        'Cache-Control': 'no-store',
      },
    });
  }

  const { orderId } = await params;

  const order = await prisma.order.findUnique({
    where: { orderId },
    select: { orderId: true, userId: true, status: true },
  });

  if (!order || order.userId !== session.user.id) {
    return new Response('Not found', { status: 404 });
  }

  const encoder = new TextEncoder();
  let cleanup: (() => void) | undefined;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      const timers: {
        unsubscribe?: () => void;
        recheck?: ReturnType<typeof setInterval>;
        heartbeat?: ReturnType<typeof setInterval>;
        max?: ReturnType<typeof setTimeout>;
      } = {};

      const close = () => {
        if (closed) return;
        closed = true;
        if (timers.recheck) clearInterval(timers.recheck);
        if (timers.heartbeat) clearInterval(timers.heartbeat);
        if (timers.max) clearTimeout(timers.max);
        timers.unsubscribe?.();
        request.signal.removeEventListener('abort', close);
        try {
          controller.close();
        } catch {
          // already closed
        }
      };
      cleanup = close;

      const send = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          close();
        }
      };

      // Initial snapshot
      send('status', { status: order.status });
      if (TERMINAL_STATUSES.has(order.status)) {
        close();
        return;
      }

      // 1) Instant push from the webhook (same process)
      timers.unsubscribe = subscribeOrder(orderId, (status) => {
        send('status', { status });
        if (TERMINAL_STATUSES.has(status)) {
          close();
        }
      });

      // 2) Database fallback for multi-instance deployments
      let lastStatus = order.status;
      let checking = false;
      timers.recheck = setInterval(async () => {
        if (closed || checking) return;
        checking = true;
        try {
          const fresh = await prisma.order.findUnique({
            where: { orderId },
            select: { status: true },
          });
          if (!fresh || closed) return;
          if (fresh.status !== lastStatus) {
            lastStatus = fresh.status;
            send('status', { status: fresh.status });
            if (TERMINAL_STATUSES.has(fresh.status)) {
              close();
            }
          }
        } catch (error) {
          console.error('[sse] recheck failed:', error);
        } finally {
          checking = false;
        }
      }, DB_RECHECK_MS);

      // 3) Heartbeat keeps proxies from closing the connection
      timers.heartbeat = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(': ping\n\n'));
        } catch {
          close();
        }
      }, HEARTBEAT_MS);

      // 4) Hard cap
      timers.max = setTimeout(close, MAX_STREAM_MS);

      // 5) Client disconnected
      if (request.signal.aborted) {
        close();
      } else {
        request.signal.addEventListener('abort', close);
      }
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no', // disable nginx buffering
    },
  });
}
