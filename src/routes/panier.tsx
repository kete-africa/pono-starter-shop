import { useState, type FormEvent } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { price, shop } from '@/content';
import { useCart } from '@/features/cart';
import { listProducts } from '@/features/catalog/server';
import { checkout } from '@/features/orders/server';

export const Route = createFileRoute('/panier')({
  loader: () => listProducts(),
  head: () => ({ meta: [{ title: `${shop.cart.title} — ${shop.name}` }] }),
  component: Cart,
});

function Cart() {
  const products = Route.useLoaderData() ?? [];
  const cart = useCart();
  const [state, setState] = useState<'idle' | 'paying' | 'invalid' | 'noPayment' | 'failed'>('idle');
  const lines = cart.lines.flatMap((l) => {
    const p = products.find((x) => x.id === l.productId);
    return p ? [{ ...l, product: p }] : [];
  });
  const total = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  const currency = lines[0]?.product.currency ?? 'XOF';

  const pay = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setState('paying');
    const answer = await checkout({
      data: {
        lines: cart.lines,
        name: String(form.get('name') ?? ''),
        email: String(form.get('email') ?? ''),
        phone: String(form.get('phone') ?? ''),
      },
    });
    if (answer.ok) {
      cart.clear();
      window.location.href = answer.url;
    } else setState(answer.reason);
  };

  return (
    <section>
      <h2>{shop.cart.title}</h2>
      {lines.length === 0 ? (
        <p className="muted">{shop.cart.empty}</p>
      ) : (
        <>
          <table>
            <tbody>
              {lines.map((l) => (
                <tr key={l.productId}>
                  <td>{l.product.name}</td>
                  <td>× {l.quantity}</td>
                  <td>{price(l.product.price * l.quantity, l.product.currency)}</td>
                  <td>
                    <button type="button" className="btn ghost" onClick={() => cart.remove(l.productId)}>
                      {shop.cart.remove}
                    </button>
                  </td>
                </tr>
              ))}
              <tr>
                <th>{shop.cart.total}</th>
                <td />
                <th>{price(total, currency)}</th>
                <td />
              </tr>
            </tbody>
          </table>
          <form onSubmit={pay} style={{ marginTop: 24 }}>
            <label>
              {shop.cart.name}
              <input name="name" required maxLength={120} autoComplete="name" />
            </label>
            <label>
              {shop.cart.email}
              <input name="email" type="email" required maxLength={200} autoComplete="email" />
            </label>
            <label>
              {shop.cart.phone}
              <input name="phone" type="tel" maxLength={30} autoComplete="tel" />
            </label>
            {state !== 'idle' && state !== 'paying' && <p className="notice">{shop.cart[state]}</p>}
            <div>
              <button className="btn" type="submit" disabled={state === 'paying'}>
                {state === 'paying' ? shop.cart.paying : `${shop.cart.pay} ${price(total, currency)}`}
              </button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
