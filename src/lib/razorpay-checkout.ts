declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export type RazorpayCheckoutResult = {
  dummy: boolean;
  orderId: string;
  paymentId: string;
  signature?: string;
};

function loadScript(): Promise<void> {
  if (typeof window === 'undefined' || window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-razorpay]');
    if (existing) { existing.addEventListener('load', () => resolve()); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.razorpay = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Razorpay checkout failed to load.'));
    document.head.appendChild(script);
  });
}

export async function createFeeOrder(amountRupees: number) {
  const paise = Math.round(amountRupees * 100);
  const response = await fetch('/api/fees/order', {
    method: 'POST',
    credentials: 'include',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ amount: paise }),
  });
  const payload = await response.json().catch(() => null) as { dummy?: boolean; keyId?: string; orderId?: string; amount?: number; error?: string } | null;
  if (!response.ok || !payload?.orderId) throw new Error(payload?.error || 'Could not start payment.');
  return payload as { dummy: boolean; keyId: string; orderId: string; amount: number };
}

export async function openRazorpayCheckout(input: {
  keyId: string;
  orderId: string;
  amountPaise: number;
  name: string;
  email: string;
  description: string;
}): Promise<RazorpayCheckoutResult> {
  await loadScript();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error('Razorpay is not available.');
  return new Promise((resolve, reject) => {
    const checkout = new Razorpay({
      key: input.keyId,
      amount: input.amountPaise,
      currency: 'INR',
      name: 'EduClave Fees',
      description: input.description,
      order_id: input.orderId,
      prefill: { name: input.name, email: input.email },
      handler: (response: { razorpay_payment_id?: string; razorpay_order_id?: string; razorpay_signature?: string }) => {
        if (!response.razorpay_payment_id) { reject(new Error('Payment incomplete.')); return; }
        resolve({
          dummy: false,
          orderId: response.razorpay_order_id || input.orderId,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        });
      },
      modal: { ondismiss: () => reject(new Error('Payment cancelled.')) },
    });
    checkout.open();
  });
}
