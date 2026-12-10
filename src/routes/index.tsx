import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { price, shop } from '@/content';
import { useCart } from '@/features/cart';
import { listProducts } from '@/features/catalog/server';

export const Route = createFileRoute('/')({
  loader: () => listProducts(),
  component: Catalogue,
});

function Catalogue() {
  const products = Route.useLoaderData();
  const cart = useCart();
  const [added, setAdded] = useState<number | null>(null);
  return (
    <section className="hero" style={{ paddingTop: 48 }}>
      <h1>{shop.tagline}</h1>
      <p>{shop.description}</p>
      <h2>{shop.catalogueTitle}</h2>
      {products === null ? (
        <p className="notice">{shop.noDatabase}</p>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <article className="card" key={p.id}>
              {p.image && <img src={p.image} alt={p.name} style={{ width: '100%', borderRadius: 10 }} />}
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <div className="row" style={{ justifyContent: 'space-between', marginTop: 14 }}>
                <strong>{price(p.price, p.currency)}</strong>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    cart.add(p.id);
                    setAdded(p.id);
                  }}
                >
                  {added === p.id ? shop.added : shop.add}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
