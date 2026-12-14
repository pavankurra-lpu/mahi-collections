import React, { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, sendContactNotificationEmail } from '../lib/notifications';
import { OrnamentDivider } from '../components/OrnamentDivider';

export const ContactPage: React.FC = () => {
  const { settings, homepage, showToast } = useStore();
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    await sendContactNotificationEmail(form, settings.email);
    setSending(false);
    setForm({ name: '', phone: '', email: '', subject: '', message: '' });
    showToast(`Message sent to ${settings.email}! We will reply shortly.`);
  };

  const telDigits = settings.phone.replace(/\s+/g, '');

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="text-center">
        <h1 className="font-display text-4xl font-bold text-[#3E0A16]">Contact Us</h1>
        <p className="mt-1 text-xs text-[#6B5454]">
          We’d love to assist you with bridal styling, custom orders, or enquiries.
        </p>
        <OrnamentDivider />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-5 rounded-3xl border border-[#E6D8C3] bg-white p-7">
          <h2 className="font-display text-2xl font-bold text-[#3E0A16]">
            MAHI Boutique — Guntur
          </h2>
          <div className="space-y-3 text-sm text-[#3B2626]">
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-5 w-5 text-[#B4235E]" />
              <span>{homepage.storeAddress}</span>
            </p>
            <a href={`tel:+91${telDigits}`} className="flex items-center gap-2.5 hover:text-[#B4235E]">
              <Phone className="h-5 w-5 text-[#B4235E]" /> +91 {settings.phone}
            </a>
            <a
              href={buildWhatsAppUrl('Namaste MAHI Sarees and Dresses!', settings.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 text-[#128C7E] font-medium"
            >
              <MessageCircle className="h-5 w-5" /> WhatsApp: +91 {settings.phone}
            </a>
            <a href={`mailto:${settings.email}`} className="flex items-center gap-2.5 hover:text-[#B4235E]">
              <Mail className="h-5 w-5 text-[#B4235E]" /> {settings.email}
            </a>
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#E6D8C3]">
            <iframe
              title="MAHI Boutique Map"
              src={homepage.storeMapEmbedUrl}
              className="h-64 w-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-[#E6D8C3] bg-white p-7"
        >
          <h2 className="font-display text-2xl font-bold text-[#3E0A16]">Send a Message</h2>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your Name *"
            className="w-full rounded-xl border border-[#D8C7B0] px-4 py-2.5 text-xs"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone / WhatsApp *"
              className="rounded-xl border border-[#D8C7B0] px-4 py-2.5 text-xs"
            />
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email"
              className="rounded-xl border border-[#D8C7B0] px-4 py-2.5 text-xs"
            />
          </div>
          <input
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Subject (e.g. Bridal Saree Enquiry) *"
            className="w-full rounded-xl border border-[#D8C7B0] px-4 py-2.5 text-xs"
          />
          <textarea
            required
            rows={4}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Your Message *"
            className="w-full rounded-xl border border-[#D8C7B0] px-4 py-2.5 text-xs"
          />
          <button
            type="submit"
            disabled={sending}
            className="btn-shine flex w-full items-center justify-center gap-2 rounded-xl bg-[#3E0A16] py-3 text-xs font-semibold text-[#F2C94C]"
          >
            <Send className="h-4 w-4" /> {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </main>
  );
};
