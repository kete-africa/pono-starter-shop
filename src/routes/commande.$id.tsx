import { useEffect } from 'react';
import { createFileRoute, useRouter } from '@tanstack/react-router';
import { price, shop } from '@/content';
import { orderStatus } from '@/features/orders/server';

export const Route = createFileRoute('/commande/$id')({
  loader: ({ params }) => orderStatus({ data: params.id }),
  component: Order,
});

function Order() {
  const order = Route.useLoaderData();
  const router = useRouter();
  // Until the webhook confirms the payment, read again every few seconds.
  useEffect(() => {
    if (order?.status !== 'pending') return;
    const timer = setInterval(() => void router.invalidate(), 4000);
    return () => clearInterval(timer);
  }, [order?.status, router]);
  if (!order) return <p className="notice">{shop.order.unknown}</p>;
  const say = shop.order[order.status as 'pending' | 'paid' | 'shipped' | 'cancelled'] ?? order.status;
  return (
    <section>
      <h2>{shop.order.title}</h2>
      <p className="notice">{say}</p>
      <p>
        {shop.cart.total} : <strong>{price(order.total, order.currency)}</strong>
      </p>
    </section>
  );
}
