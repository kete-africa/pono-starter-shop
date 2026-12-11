import { useState, type FormEvent } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { price, shop } from '@/content';
import { adminOrders } from '@/features/admin/server';

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
  component: Admin,
});

type Orders = NonNullable<Awaited<ReturnType<typeof adminOrders>>>;

function Admin() {
  const [orders, setOrders] = useState<Orders | null>(null);
  const [refused, setRefused] = useState(false);
  const open = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get('password') ?? '');
    const answer = await adminOrders({ data: password });
    setRefused(answer === null);
    setOrders(answer);
  };
  return (
    <section>
      <h2>{shop.admin.title}</h2>
      {!orders ? (
        <form onSubmit={open}>
          <label>
            {shop.admin.password}
            <input name="password" type="password" required autoComplete="current-password" />
          </label>
          {refused && <p className="notice">{shop.admin.refused}</p>}
          <div>
            <button className="btn" type="submit">
              {shop.admin.open}
            </button>
          </div>
        </form>
      ) : orders.length === 0 ? (
        <p className="muted">{shop.admin.none}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{shop.admin.date}</th>
              <th>{shop.admin.customer}</th>
              <th>{shop.admin.total}</th>
              <th>{shop.admin.status}</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{new Date(o.created_at).toLocaleString('fr-FR')}</td>
                <td>{o.customer_name}</td>
                <td>{price(o.total, o.currency)}</td>
                <td>{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
