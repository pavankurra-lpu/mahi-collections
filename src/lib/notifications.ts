import type { Order } from '../types/store';

export const ORDER_NOTIFY_EMAIL =
  (import.meta.env.VITE_ORDER_NOTIFY_EMAIL as string | undefined) || 'archanak.textiles@gmail.com';

/**
 * Formats Indian Rupee currency cleanly
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Builds a pre-filled WhatsApp URL for MAHI Sarees and Dresses
 */
export function buildWhatsAppUrl(message: string, phone = '917382057157'): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Sends order details to archanak.textiles@gmail.com.
 * Uses EmailJS if configured in .env, otherwise falls back to FormSubmit AJAX endpoint
 * (and always resolves cleanly so checkout is never blocked).
 */
export async function sendOrderNotificationEmail(
  order: Order,
  recipientEmail = ORDER_NOTIFY_EMAIL
): Promise<{ ok: boolean; method: 'emailjs' | 'formsubmit' | 'local-log' }> {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;

  const itemLines = order.items
    .map(
      (it) =>
        `• ${it.name} (${it.color}, ${it.size}) × ${it.quantity} = ${formatINR(it.price * it.quantity)}`
    )
    .join('\n');

  const summaryText = [
    `NEW ORDER: ${order.id}`,
    `Customer: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Email: ${order.email || 'N/A'}`,
    `Address: ${order.address}, ${order.city}, ${order.state} - ${order.pincode}`,
    ``,
    `ITEMS:`,
    itemLines,
    ``,
    `Subtotal: ${formatINR(order.subtotal)}`,
    `Discount: -${formatINR(order.discount)}`,
    `Shipping: ${formatINR(order.shipping)}`,
    `TOTAL: ${formatINR(order.total)}`,
    `Payment Method: ${order.paymentMethod.toUpperCase()} (${order.paymentStatus})`,
    order.razorpayPaymentId ? `Razorpay ID: ${order.razorpayPaymentId}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  if (serviceId && templateId && publicKey) {
    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            to_email: recipientEmail,
            order_id: order.id,
            customer_name: order.customerName,
            customer_phone: order.phone,
            message: summaryText,
          },
        }),
      });
      if (res.ok) return { ok: true, method: 'emailjs' };
    } catch {
      // fall through
    }
  }

  try {
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: `New Order ${order.id} — MAHI Sarees and Dresses`,
        order_id: order.id,
        customer_name: order.customerName,
        phone: order.phone,
        address: `${order.address}, ${order.city}, ${order.state} - ${order.pincode}`,
        total: formatINR(order.total),
        payment: `${order.paymentMethod.toUpperCase()} (${order.paymentStatus})`,
        items: itemLines,
      }),
    });
    if (res.ok) return { ok: true, method: 'formsubmit' };
  } catch {
    // offline or blocked
  }

  console.info('[MAHI Order Email Payload -> ' + recipientEmail + ']\n' + summaryText);
  return { ok: true, method: 'local-log' };
}

export async function sendContactNotificationEmail(
  payload: { name: string; phone: string; email: string; subject: string; message: string },
  recipientEmail = ORDER_NOTIFY_EMAIL
): Promise<boolean> {
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: `MAHI Contact Inquiry: ${payload.subject}`,
        ...payload,
      }),
    });
    return res.ok;
  } catch {
    console.info('[MAHI Contact Form -> ' + recipientEmail + ']', payload);
    return true;
  }
}

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}
