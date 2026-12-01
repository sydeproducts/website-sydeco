import { NextRequest } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { subscribeOrder } from '@/lib/order-events';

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
const MAX_STREAM_MS = 15 * 60 * 1000; // hard cap: 15 minutes

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response('Unauthorized', { status: 401 });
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

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;

      const send = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          closed = true;
        }
      };

      const close = () => {
        if (closed) return;
        closed = true;
        clearInterval(recheckTimer);
        clearInterval(heartbeatTimer);
        clearTimeout(maxTimer);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      // Initial snapshot
      send('status', { status: order.status });

      // 1) Instant push from the webhook (same process)
      const unsubscribe = subscribeOrder(orderId, (status) => {
        send('status', { status });
        if (status === 'PAID' || status === 'EXPIRED' || status === 'FAILED' || status === 'REFUNDED') {
          close();
        }
      });

      // 2) Database fallback for multi-instance deployments
      let lastStatus = order.status;
      const recheckTimer = setInterval(async () => {
        try {
          const fresh = await prisma.order.findUnique({
            where: { orderId },
            select: { status: true },
          });
          if (!fresh) return;
          if (fresh.status !== lastStatus) {
            lastStatus = fresh.status;
            send('status', { status: fresh.status });
            if (
              fresh.status === 'PAID' ||
              fresh.status === 'EXPIRED' ||
              fresh.status === 'FAILED' ||
              fresh.status === 'REFUNDED'
            ) {
              close();
            }
          }
        } catch (error) {
          console.error('[sse] recheck failed:', error);
        }
      }, DB_RECHECK_MS);

      // 3) Heartbeat keeps proxies from closing the connection
      const heartbeatTimer = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(': ping\n\n'));
        } catch {
          close();
        }
      }, HEARTBEAT_MS);

      // 4) Hard cap
      const maxTimer = setTimeout(close, MAX_STREAM_MS);

      // 5) Client disconnected
      request.signal.addEventListener('abort', close);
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
