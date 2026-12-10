import type { ReactNode } from 'react';
import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router';
import { shop } from '@/content';
import css from '@/design/styles.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: `${shop.name} — ${shop.tagline}` },
      { name: 'description', content: shop.description },
    ],
    links: [{ rel: 'stylesheet', href: css }],
  }),
  component: () => (
    <Document>
      <Outlet />
    </Document>
  ),
});

function Document({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        <header className="top">
          <div className="wrap">
            <Link to="/" className="brand">
              {shop.name}
            </Link>
            <nav>
              <Link to="/">{shop.nav.catalogue}</Link>
              <Link to="/panier">{shop.nav.cart}</Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="bottom">
          <div className="wrap">{shop.footer}</div>
        </footer>
        <Scripts />
      </body>
    </html>
  );
}
