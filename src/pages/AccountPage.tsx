import React, { useState } from 'react';
import { LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/notifications';

export const AccountPage: React.FC = () => {
  const { user, loginUser, logoutUser, orders, saveUserAddress, deleteUserAddress, showToast } =
    useStore();
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');

  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    address: '',
    city: 'Guntur',
    state: 'Andhra Pradesh',
    pincode: '',
  });

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[6-9][0-9]{9}$/.test(phone.replace(/\D/g, '').slice(-10))) {
      showToast('Enter a valid 10-digit Indian mobile number');
      return;
    }
    setOtpSent(true);
    showToast('Demo OTP sent: 1234');
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== '1234') {
      showToast('Invalid OTP (use 1234 for demo)');
      return;
    }
    loginUser({
      id: `cust-${phone}`,
      name: name || 'Valued Patron',
      phone,
      email,
      addresses: [],
    });
    showToast('Welcome to MAHI Sarees and Dresses!');
  };

  const myOrders = orders.filter(
    (o) => !user || o.phone.includes(user.phone) || (user.email && o.email === user.email)
  );

  if (!user) {
    return (
      <main className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-3xl border border-[#D4AF37]/40 bg-white p-7 shadow-xl">
          <div className="flex items-center gap-2.5 text-[#3E0A16]">
            <User className="h-6 w-6 text-[#D4AF37]" />
            <h1 className="font-display text-2xl font-bold">Customer Login</h1>
          </div>
          <p className="mt-1 text-xs text-[#6B5454]">
            Sign in with your phone number to view order tracking &amp; saved addresses.
          </p>

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs"
              />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit Mobile Number (+91)"
                className="w-full rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email (optional)"
                className="w-full rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs"
              />
              <button
                type="submit"
                className="btn-shine w-full rounded-xl bg-[#3E0A16] py-3 text-xs font-semibold text-[#F2C94C]"
              >
                Send OTP
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="mt-5 space-y-3">
              <p className="rounded-lg bg-[#FBF6EE] p-2.5 text-xs text-[#3E0A16]">
                Demo OTP for +91 {phone}: <strong>1234</strong>
              </p>
              <input
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 4-digit OTP"
                className="w-full rounded-xl border border-[#D8C7B0] px-3.5 py-2.5 text-xs"
              />
              <button
                type="submit"
                className="btn-shine w-full rounded-xl bg-[#3E0A16] py-3 text-xs font-semibold text-[#F2C94C]"
              >
                Verify &amp; Login
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between border-b border-[#E6D8C3] pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#3E0A16]">Namaste, {user.name}</h1>
          <p className="text-xs text-[#6B5454]">+91 {user.phone}</p>
        </div>
        <button
          onClick={logoutUser}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#3E0A16] px-4 py-2 text-xs font-semibold text-[#3E0A16]"
        >
          <LogOut className="h-3.5 w-3.5" /> Logout
        </button>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {/* Order History */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[#3E0A16]">
            <Package className="h-5 w-5 text-[#D4AF37]" /> Order History
          </h2>
          {myOrders.length === 0 ? (
            <p className="rounded-2xl border border-[#E6D8C3] bg-white p-6 text-xs text-[#6B5454]">
              No orders placed yet.
            </p>
          ) : (
            myOrders.map((o) => (
              <div key={o.id} className="rounded-2xl border border-[#E6D8C3] bg-white p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#3E0A16]">{o.id}</span>
                  <span className="rounded-full bg-[#3E0A16] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#F2C94C]">
                    {o.status}
                  </span>
                </div>
                <p className="mt-1 text-[#6B5454]">
                  {new Date(o.createdAt).toLocaleDateString('en-IN')} • {o.items.length} item(s) •{' '}
                  <strong>{formatINR(o.total)}</strong>
                </p>
              </div>
            ))
          )}
        </section>

        {/* Saved Addresses */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[#3E0A16]">
            <MapPin className="h-5 w-5 text-[#D4AF37]" /> Saved Addresses
          </h2>
          {user.addresses.map((a) => (
            <div
              key={a.id}
              className="flex items-start justify-between rounded-2xl border border-[#E6D8C3] bg-white p-4 text-xs"
            >
              <div>
                <p className="font-bold text-[#3E0A16]">{a.label}</p>
                <p className="text-[#4B3636]">
                  {a.address}, {a.city}, {a.state} - {a.pincode}
                </p>
              </div>
              <button onClick={() => deleteUserAddress(a.id)} className="text-[#B4235E]">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveUserAddress({
                id: `addr-${Date.now()}`,
                name: user.name,
                phone: user.phone,
                ...newAddr,
              });
              setNewAddr({ ...newAddr, address: '', pincode: '' });
              showToast('Address saved');
            }}
            className="space-y-2.5 rounded-2xl border border-[#E6D8C3] bg-white p-4 text-xs"
          >
            <p className="font-semibold text-[#3E0A16]">Add New Address</p>
            <input
              required
              value={newAddr.address}
              onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })}
              placeholder="Street / House No"
              className="w-full rounded-lg border border-[#D8C7B0] px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                placeholder="City"
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              />
              <input
                required
                maxLength={6}
                value={newAddr.pincode}
                onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                placeholder="PIN Code"
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#3E0A16] px-4 py-2 font-semibold text-[#F2C94C]"
            >
              <Plus className="h-3.5 w-3.5" /> Save Address
            </button>
          </form>
        </section>
      </div>
    </main>
  );
};
