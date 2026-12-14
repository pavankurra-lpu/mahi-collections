import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatINR,
  loadRazorpayScript,
  sendOrderNotificationEmail,
} from '../lib/notifications';
import type { Order, PaymentMethod } from '../types/store';
import { SmartImage } from '../components/SmartImage';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Telangana',
  'Karnataka',
  'Tamil Nadu',
  'Kerala',
  'Maharashtra',
  'Delhi',
  'Gujarat',
  'West Bengal',
  'Other',
];

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    clearCart,
    coupons,
    settings,
    addOrder,
    user,
    showToast,
  } = useStore();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState(user?.addresses[0]?.address || '');
  const [city, setCity] = useState(user?.addresses[0]?.city || 'Guntur');
  const [state, setState] = useState(user?.addresses[0]?.state || 'Andhra Pradesh');
  const [pincode, setPincode] = useState(user?.addresses[0]?.pincode || '');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.upiEnabled ? 'upi' : settings.codEnabled ? 'cod' : 'card'
  );
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const activeCoupon = coupons.find(
    (c) => c.code.toUpperCase() === appliedCoupon?.toUpperCase() && c.active
  );
  const discount =
    activeCoupon && cartSubtotal >= activeCoupon.minOrder
      ? Math.round((cartSubtotal * activeCoupon.discountPercent) / 100)
      : 0;
  const shipping =
    cartSubtotal === 0 || cartSubtotal >= settings.freeShippingThreshold
      ? 0
      : settings.flatShippingCharge;
  const total = Math.max(0, cartSubtotal - discount + shipping);

  const handleApplyCoupon = () => {
    const found = coupons.find(
      (c) => c.code.toUpperCase() === couponInput.trim().toUpperCase() && c.active
    );
    if (!found) {
      showToast('Invalid or expired coupon code');
      return;
    }
    if (cartSubtotal < found.minOrder) {
      showToast(`Minimum order ${formatINR(found.minOrder)} required for ${found.code}`);
      return;
    }
    setAppliedCoupon(found.code);
    showToast(`Coupon ${found.code} applied (${found.discountPercent}% OFF)`);
  };

  const finalizeOrder = async (razorpayId?: string) => {
    const orderId = `MAHI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      city: city.trim(),
      state,
      pincode: pincode.trim(),
      items: cart.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity,
        color: i.selectedColor,
        size: i.selectedSize,
        image: i.product.images[0],
      })),
      subtotal: cartSubtotal,
      discount,
      shipping,
      total,
      couponCode: appliedCoupon || undefined,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending_cod' : 'paid',
      razorpayPaymentId: razorpayId,
      status: 'pending',
      emailDispatched: false,
    };

    const emailRes = await sendOrderNotificationEmail(newOrder, settings.email);
    newOrder.emailDispatched = emailRes.ok;

    addOrder(newOrder);
    clearCart();
    setConfirmedOrder(newOrder);
    setPlacing(false);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number (+91).');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    if (!name.trim() || !address.trim() || !city.trim()) {
      setError('Please fill in all delivery address fields.');
      return;
    }

    setPlacing(true);
    const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined;

    if (paymentMethod !== 'cod' && rzpKey) {
      const loaded = await loadRazorpayScript();
      const Rzp = (window as unknown as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
      if (loaded && Rzp) {
        const rzp = new Rzp({
          key: rzpKey,
          amount: total * 100,
          currency: 'INR',
          name: settings.brandName,
          description: 'Boutique Order Payment',
          prefill: { name, email, contact: `+91${cleanPhone}` },
          theme: { color: '#3E0A16' },
          handler: (response: { razorpay_payment_id: string }) => {
            finalizeOrder(response.razorpay_payment_id);
          },
          modal: {
            ondismiss: () => setPlacing(false),
          },
        });
        rzp.open();
        return;
      }
    }

    // COD or Demo Razorpay Mode (when VITE_RAZORPAY_KEY_ID is not yet set)
    await finalizeOrder(paymentMethod === 'cod' ? undefined : `pay_demo_${Date.now()}`);
  };

  if (confirmedOrder) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-14 text-center">
        <div className="rounded-3xl border border-[#D4AF37]/50 bg-white p-8 shadow-xl">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <h1 className="mt-4 font-display text-3xl font-bold text-[#3E0A16]">
            Order Confirmed!
          </h1>
          <p className="mt-2 text-sm text-[#4B3636]">
            Thank you, <strong>{confirmedOrder.customerName}</strong>! Your order has been received
            and details have been sent to <strong>{settings.email}</strong>.
          </p>
          <div className="mt-5 rounded-2xl bg-[#FBF6EE] p-4 text-left text-xs space-y-1.5">
            <p><strong>Order ID:</strong> {confirmedOrder.id}</p>
            <p><strong>Total Paid:</strong> {formatINR(confirmedOrder.total)}</p>
            <p><strong>Payment:</strong> {confirmedOrder.paymentMethod.toUpperCase()} ({confirmedOrder.paymentStatus})</p>
            <p><strong>Delivery Address:</strong> {confirmedOrder.address}, {confirmedOrder.city}, {confirmedOrder.state} - {confirmedOrder.pincode}</p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/account"
              className="rounded-full bg-[#3E0A16] px-6 py-2.5 text-xs font-semibold text-[#F2C94C]"
            >
              Track in My Account
            </Link>
            <Link
              to="/"
              className="rounded-full border border-[#3E0A16] px-6 py-2.5 text-xs font-semibold text-[#3E0A16]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#3E0A16]">Your Bag is Empty</h1>
        <Link
          to="/collections/sarees"
          className="mt-5 inline-block rounded-full bg-[#3E0A16] px-6 py-3 text-xs font-semibold text-[#F2C94C]"
        >
          Shop Sarees &amp; Dresses
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#3E0A16]">Checkout</h1>
      <form onSubmit={handlePlaceOrder} className="mt-6 grid gap-8 lg:grid-cols-3">
        {/* Address & Payment */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-[#E6D8C3] bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#3E0A16]">
              1. Delivery Details (India)
            </h2>
            {error && (
              <p className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name *"
                className="rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs"
              />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile Number (+91 10 digits) *"
                className="rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email (for order updates)"
                className="rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs sm:col-span-2"
              />
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House No, Street, Landmark *"
                className="rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs sm:col-span-2"
              />
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City / Town *"
                className="rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs"
              />
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="PIN Code (6 digits, e.g. 522002) *"
                className="rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs"
              />
            </div>
          </div>

          {/* Payment Options */}
          <div className="rounded-2xl border border-[#E6D8C3] bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#3E0A16]">
              2. Payment Method
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)', enabled: settings.upiEnabled },
                { id: 'card', label: 'Credit / Debit Cards (Razorpay)', enabled: settings.cardEnabled },
                { id: 'netbanking', label: 'Net Banking', enabled: settings.netbankingEnabled },
                { id: 'cod', label: 'Cash on Delivery (COD)', enabled: settings.codEnabled },
              ]
                .filter((m) => m.enabled)
                .map((m) => (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-xs font-semibold transition ${
                      paymentMethod === m.id
                        ? 'border-[#3E0A16] bg-[#FBF6EE] text-[#3E0A16]'
                        : 'border-[#E6D8C3] text-[#4B3636]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id as PaymentMethod)}
                      className="accent-[#3E0A16]"
                    />
                    <CreditCard className="h-4 w-4 text-[#D4AF37]" />
                    <span>{m.label}</span>
                  </label>
                ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <aside className="h-fit rounded-2xl border border-[#E6D8C3] bg-white p-6">
          <h2 className="font-display text-xl font-bold text-[#3E0A16]">Order Summary</h2>
          <ul className="mt-4 space-y-3 border-b border-[#E6D8C3] pb-4">
            {cart.map((item) => (
              <li
                key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`}
                className="flex items-center gap-3 text-xs"
              >
                <SmartImage src={item.product.images[0]} alt={item.product.name} className="h-14 w-11 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#3E0A16]">{item.product.name}</p>
                  <p className="text-[11px] text-[#6B5454]">
                    Qty {item.quantity} • {item.selectedColor}
                  </p>
                </div>
                <span className="font-semibold">{formatINR(item.product.price * item.quantity)}</span>
              </li>
            ))}
          </ul>

          {/* Coupon */}
          <div className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Tag className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#8C7575]" />
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon (try MAHI10)"
                className="w-full rounded-xl border border-[#D8C7B0] py-2 pl-8 pr-3 text-xs uppercase"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="rounded-xl bg-[#5A0F22] px-4 text-xs font-semibold text-[#F2C94C]"
            >
              Apply
            </button>
          </div>

          <div className="mt-4 space-y-2 border-t border-[#E6D8C3] pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6B5454]">Subtotal</span>
              <span>{formatINR(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({appliedCoupon})</span>
                <span>-{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#6B5454]">Shipping</span>
              <span>{shipping === 0 ? 'FREE' : formatINR(shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E6D8C3] pt-2 text-base font-bold text-[#3E0A16]">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={placing}
            className="btn-shine mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3E0A16] py-3.5 text-sm font-semibold text-[#F2C94C] shadow-lg hover:bg-[#5A0F22] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {placing ? 'Processing...' : `Place Order • ${formatINR(total)}`}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#6B5454]">
            <ShieldCheck className="h-4 w-4 text-[#D4AF37]" /> 100% Authentic &amp; Secure Checkout
          </p>
        </aside>
      </form>
    </main>
  );
};
