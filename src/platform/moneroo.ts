import { createHmac, timingSafeEqual } from 'node:crypto';

/** Moneroo, the payment provider: its API calls and its signature, nothing about orders. */
const API = 'https://api.moneroo.io/v1';

/** `X-Moneroo-Signature`: HMAC-SHA256 of the raw body with the webhook secret, in hex. */
export function signed(raw: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const expected = Buffer.from(createHmac('sha256', secret).update(raw).digest('hex'));
  const given = Buffer.from(header.trim().toLowerCase());
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export interface VerifiedPayment {
  id: string;
  status: string;
  amount: number;
  currency: string;
  order: string | null;
}

/** The payment read again at Moneroo: a webhook is never trusted on its own word. */
export async function verifyPayment(key: string, id: string): Promise<VerifiedPayment | null> {
  const res = await fetch(`${API}/payments/${encodeURIComponent(id)}/verify`, {
    headers: { authorization: `Bearer ${key}`, accept: 'application/json' },
  });
  if (!res.ok) return null;
  const p = ((await res.json()) as {
    data: { id: string; status: string; amount: number; currency: string | { code: string }; metadata?: { order?: string } };
  }).data;
  return {
    id: p.id,
    status: p.status,
    amount: p.amount,
    currency: typeof p.currency === 'string' ? p.currency : p.currency.code,
    order: p.metadata?.order ?? null,
  };
}

/** Opens Moneroo's hosted checkout; answers its address, or null when Moneroo refuses. */
export async function startCheckout(
  key: string,
  input: {
    amount: number;
    currency: string;
    description: string;
    returnUrl: string;
    customer: { email: string; first_name: string; last_name: string; phone?: string };
    order: string;
  },
): Promise<string | null> {
  const res = await fetch(`${API}/payments/initialize`, {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      amount: input.amount,
      currency: input.currency,
      description: input.description,
      return_url: input.returnUrl,
      customer: input.customer,
      metadata: { order: input.order },
    }),
  });
  if (!res.ok) return null;
  return ((await res.json()) as { data?: { checkout_url?: string } }).data?.checkout_url ?? null;
}
