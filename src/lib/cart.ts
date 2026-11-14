import { useEffect, useState } from 'react';

export interface Line {
  productId: number;
  quantity: number;
}

const KEY = 'cart';

function read(): Line[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Line[];
  } catch {
    return [];
  }
}

/** The cart lives in the browser; the server prices it again at checkout. */
export function useCart() {
  const [lines, setLines] = useState<Line[]>([]);
  useEffect(() => setLines(read()), []);
  const save = (next: Line[]) => {
    setLines(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Private browsing: the cart lasts the visit.
    }
  };
  return {
    lines,
    add: (productId: number) => {
      const found = lines.find((l) => l.productId === productId);
      save(
        found
          ? lines.map((l) => (l.productId === productId ? { ...l, quantity: Math.min(99, l.quantity + 1) } : l))
          : [...lines, { productId, quantity: 1 }],
      );
    },
    remove: (productId: number) => save(lines.filter((l) => l.productId !== productId)),
    clear: () => save([]),
  };
}
