import { z } from 'zod';
import { currentUser } from '@/lib/server/auth';
import { endpoint, sameOrigin, jsonBody, assert } from '@/lib/server/http';

export async function POST(request: Request) {
  return endpoint(async () => {
    sameOrigin(request);
    const user = await currentUser();
    assert(user.role === 'student' || user.role === 'parent' || user.role === 'admin' || user.role === 'accountant', 403, 'Payment access denied');
    const { amount } = await jsonBody(request, z.object({ amount: z.number().int().positive().max(500000000) }).strict());
    const keyId = process.env.RAZORPAY_KEY_ID || '';
    const secret = process.env.RAZORPAY_KEY_SECRET || '';
    if (!keyId || !secret) {
      return {
        dummy: true,
        keyId: 'rzp_test_dummy',
        orderId: `order_dummy_${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`,
        amount,
        currency: 'INR',
      };
    }
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ amount, currency: 'INR', receipt: `fee_${Date.now()}` }),
    });
    const payload = await response.json().catch(() => null) as { id?: string; error?: { description?: string } } | null;
    assert(response.ok && payload?.id, 502, payload?.error?.description || 'Razorpay order failed');
    return { dummy: false, keyId, orderId: payload.id, amount, currency: 'INR' };
  });
}
