import { createFileRoute } from '@tanstack/react-router';
import { handlePaymentEvent } from '@/features/orders/server';

/** Moneroo's webhook: declare `<site address>/api/moneroo` in the Moneroo dashboard. */
export const Route = createFileRoute('/api/moneroo')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.text();
        const status = await handlePaymentEvent(raw, request.headers.get('x-moneroo-signature'));
        return new Response(null, { status });
      },
    },
  },
});
